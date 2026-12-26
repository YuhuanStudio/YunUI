import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { AgentScreen } from "../ai/agent-screen";

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("AgentScreen", () => {
    beforeAll(async () => { await import("../ai/agent-screen-viewer"); });

    it("says it is connecting, and keeps the host's element built", () => {
        render(<AgentScreen status="connecting" title="Research browser"><canvas data-testid="live" /></AgentScreen>);
        expect(screen.getAllByText("Connecting to the screen…").length).toBeGreaterThan(0);
        expect(screen.getByTestId("live")).toBeTruthy();
    });

    it("moves one and the same element into the viewer and back", async () => {
        render(<AgentScreen status="live" title="Research browser" address="https://example.com"><canvas data-testid="live" /></AgentScreen>);
        const canvas = screen.getByTestId("live");
        fireEvent.click(screen.getByRole("button", { name: "Open screen: Research browser" }));
        const dialog = await screen.findByRole("dialog");
        expect(dialog.contains(canvas)).toBe(true);
        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByRole("dialog")).toBeNull();
        expect(screen.getByTestId("live")).toBe(canvas);
        expect(canvas.isConnected).toBe(true);
    });

    it("offers retry when the connection fails", () => {
        const onRetry = vi.fn();
        render(<AgentScreen status="failed" title="Desktop" message="The runner is offline" onRetry={onRetry} />);
        expect(screen.getByText("The runner is offline")).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Retry" }));
        expect(onRetry).toHaveBeenCalled();
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("takes over, hands back and records, with the host's own words", async () => {
        const onTakeOver = vi.fn();
        const onHandBack = vi.fn();
        const onRecordingChange = vi.fn();
        const view = (controlledBy: "agent" | "user") => (
            <AgentScreen status="live" title="Desktop" open controlledBy={controlledBy} onTakeOver={onTakeOver} onHandBack={onHandBack} onRecordingChange={onRecordingChange} labels={{ takeOver: "Mine now" }} />
        );
        const { rerender } = render(view("agent"));
        fireEvent.click(await screen.findByRole("button", { name: "Mine now" }));
        fireEvent.click(screen.getByRole("button", { name: "Record" }));
        expect(onTakeOver).toHaveBeenCalled();
        expect(onRecordingChange).toHaveBeenCalledWith(true);
        rerender(view("user"));
        fireEvent.click(screen.getByRole("button", { name: "Hand back" }));
        expect(onHandBack).toHaveBeenCalled();
    });

    it("keeps the recording time running while the viewer is closed", async () => {
        vi.useFakeTimers();
        vi.setSystemTime(0);
        const view = (open: boolean) => <AgentScreen status="live" title="Desktop" recording open={open} />;
        const { rerender } = render(view(true));
        act(() => { vi.advanceTimersByTime(5000); });
        rerender(view(false));
        act(() => { vi.advanceTimersByTime(65000); });
        rerender(view(true));
        await act(async () => {});
        expect(screen.getByRole("dialog").textContent).toContain("Rec");
        expect(screen.getByRole("dialog").textContent).toContain("01:10");
    });

    it("stops the clock when the session fails or ends, says so and tells the host once", () => {
        vi.useFakeTimers();
        vi.setSystemTime(0);
        const onRecordingChange = vi.fn();
        const view = (status: "live" | "failed" | "ended", recording = true) => <AgentScreen status={status} title="Desktop" recording={recording} onRecordingChange={onRecordingChange} />;
        const { rerender } = render(view("live"));
        act(() => { vi.advanceTimersByTime(3000); });
        rerender(view("failed"));
        act(() => { vi.advanceTimersByTime(9000); });
        rerender(view("ended"));
        expect(onRecordingChange).toHaveBeenCalledTimes(1);
        expect(onRecordingChange).toHaveBeenCalledWith(false);
        expect(screen.getByRole("status").textContent).toContain("Rec stopped00:03");
        rerender(view("ended", false));
        expect(screen.getByRole("status").textContent).toContain("Rec stopped00:03");
        rerender(view("live", false));
        expect(screen.getByRole("status").textContent).not.toContain("Rec");
    });

    it("places the pointer by fractions of the screen and only while live", () => {
        const view = (status: "live" | "ended") => <AgentScreen status={status} title="Desktop" src="/shot.png" pointer={{ x: 0.5, y: 0.25 }} />;
        const { rerender } = render(view("live"));
        expect(document.querySelector("[data-pointer]")?.parentElement?.style.transform).toBe("translate(50%, 25%)");
        rerender(view("ended"));
        expect(document.querySelector("[data-pointer]")).toBeNull();
    });

    it("shows a video for a video address", () => {
        render(<AgentScreen status="live" title="Desktop" src="/run.mp4" />);
        expect(document.querySelector("video")).toBeTruthy();
    });
});
