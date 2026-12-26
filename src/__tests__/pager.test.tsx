import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InsightCards } from "../patterns/insight-cards";
import { Pager } from "../primitives/pager";

afterEach(() => { cleanup(); vi.useRealTimers(); });

const pages = (n: number) => Array.from({ length: n }, (_, i) => <p key={i}>page {i + 1}</p>);

describe("Pager", () => {
    it("turns with the buttons and stops at the ends", () => {
        const onPageChange = vi.fn();
        render(<Pager title="Insights" onPageChange={onPageChange}>{pages(3)}</Pager>);
        const previous = screen.getByRole("button", { name: "Previous" });
        expect(previous.getAttribute("aria-disabled")).toBe("true");
        fireEvent.click(previous);
        expect(onPageChange).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(onPageChange).toHaveBeenLastCalledWith(1);
        expect(screen.getByRole("region", { name: "Insights" }).textContent).toContain("2 of 3");
    });

    it("answers arrows, Home and End, mirrored from right to left, and leaves a field its keys", () => {
        const onPageChange = vi.fn();
        render(<div dir="rtl"><Pager loop title="x" style={{ direction: "rtl" }} onPageChange={onPageChange}>{[<input key="a" aria-label="field" />, <p key="b">b</p>, <p key="c">c</p>]}</Pager></div>);
        const region = screen.getByRole("region");
        fireEvent.keyDown(screen.getByLabelText("field"), { key: "ArrowLeft" });
        expect(onPageChange).not.toHaveBeenCalled();
        fireEvent.keyDown(region, { key: "ArrowLeft" });
        expect(onPageChange).toHaveBeenLastCalledWith(1);
        fireEvent.keyDown(region, { key: "End" });
        expect(onPageChange).toHaveBeenLastCalledWith(2);
        fireEvent.keyDown(region, { key: "ArrowLeft" });
        expect(onPageChange).toHaveBeenLastCalledWith(0);
    });

    it("builds only the pages next to the one shown, and keeps them", () => {
        render(<Pager>{pages(100)}</Pager>);
        expect(document.querySelectorAll("p")).toHaveLength(2);
        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(document.querySelectorAll("p")).toHaveLength(3);
    });

    it("does not rotate unless asked; asked, it waits under the pointer and on focus", () => {
        vi.useFakeTimers();
        const still = vi.fn();
        render(<Pager onPageChange={still}>{pages(3)}</Pager>);
        act(() => { vi.advanceTimersByTime(20000); });
        expect(still).not.toHaveBeenCalled();
        cleanup();

        const turned = vi.fn();
        render(<Pager autoPlay={1000} title="t" onPageChange={turned}>{pages(3)}</Pager>);
        const region = screen.getByRole("region");
        act(() => { vi.advanceTimersByTime(1000); });
        expect(turned).toHaveBeenCalledTimes(1);
        fireEvent.pointerEnter(region, { pointerType: "mouse" });
        act(() => { vi.advanceTimersByTime(5000); });
        expect(turned).toHaveBeenCalledTimes(1);
        fireEvent.pointerLeave(region);
        fireEvent.focus(screen.getByRole("button", { name: "Next" }));
        act(() => { vi.advanceTimersByTime(5000); });
        expect(turned).toHaveBeenCalledTimes(1);
        fireEvent.blur(screen.getByRole("button", { name: "Next" }));
        fireEvent.click(screen.getByRole("button", { name: "Stop rotating" }));
        act(() => { vi.advanceTimersByTime(5000); });
        expect(turned).toHaveBeenCalledTimes(1);
    });

    it("does not rotate under reduced motion", () => {
        vi.useFakeTimers();
        const match = window.matchMedia;
        window.matchMedia = ((query: string) => ({ matches: query.includes("reduced-motion"), addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
        const turned = vi.fn();
        render(<Pager autoPlay={1000} onPageChange={turned}>{pages(3)}</Pager>);
        act(() => { vi.advanceTimersByTime(5000); });
        expect(turned).not.toHaveBeenCalled();
        window.matchMedia = match;
    });
});

describe("InsightCards", () => {
    it("shows a sentence and its visual, one at a time", () => {
        render(<InsightCards insights={[{ id: "a", text: "Spend rose", visual: <span>chart a</span> }, { id: "b", text: "Usage fell" }]} />);
        expect(screen.getByRole("region", { name: "Insights" }).textContent).toContain("1 of 2");
        expect(screen.getByText("chart a")).toBeTruthy();
    });

    it("has an empty, a loading and an error state", () => {
        const onRetry = vi.fn();
        const { rerender } = render(<InsightCards insights={[]} />);
        expect(screen.getByText("No insights yet")).toBeTruthy();
        rerender(<InsightCards insights={[]} status="loading" />);
        expect(screen.getByText("Looking for insights…")).toBeTruthy();
        rerender(<InsightCards insights={[]} status="error" onRetry={onRetry} />);
        fireEvent.click(screen.getByRole("button", { name: "Retry" }));
        expect(onRetry).toHaveBeenCalled();
    });
});
