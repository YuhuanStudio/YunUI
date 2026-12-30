import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SectionCard } from "../patterns/section-card";
import { RecordList, RecordRow } from "../patterns/record-list";
import { LogViewer, type LogLine } from "../patterns/log-viewer";
import { TraceInspector } from "../patterns/trace-inspector";

describe("SectionCard", () => {
    it("is a region named by its title, at the heading level asked for", () => {
        render(<SectionCard title="Keys" description="Who may call" headingLevel={3}>body</SectionCard>);
        expect(screen.getByRole("region", { name: "Keys" })).toHaveTextContent("body");
        expect(screen.getByRole("heading", { level: 3, name: "Keys" })).toBeInTheDocument();
    });

    it("folds from its head, and the action is not inside the toggle", () => {
        const change = vi.fn();
        const act = vi.fn();
        render(
            <SectionCard title="Keys" collapsible defaultOpen={false} onOpenChange={change} action={<button type="button" onClick={act}>Refresh</button>}>
                body
            </SectionCard>,
        );
        const toggle = screen.getByRole("button", { name: "Keys" });
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(screen.queryByText("body")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
        expect(act).toHaveBeenCalled();
        expect(change).not.toHaveBeenCalled();
        expect(toggle.querySelector("button")).toBeNull();
        fireEvent.click(toggle);
        expect(change).toHaveBeenCalledWith(true);
        expect(screen.getByText("body")).toBeInTheDocument();
    });

    it("stays as the host holds it", () => {
        const { rerender } = render(<SectionCard title="Keys" collapsible open={false}>body</SectionCard>);
        fireEvent.click(screen.getByRole("button", { name: "Keys" }));
        expect(screen.queryByText("body")).toBeNull();
        rerender(<SectionCard title="Keys" collapsible open>body</SectionCard>);
        expect(screen.getByText("body")).toBeInTheDocument();
    });
});

describe("RecordList", () => {
    it("is a list whose rows hold buttons beside what is pressed", () => {
        const select = vi.fn();
        const remove = vi.fn();
        const { container } = render(
            <RecordList aria-label="Keys">
                <RecordRow title="ci" onSelect={select} selected detail="more" actions={<button type="button" onClick={remove}>Delete</button>} />
                <RecordRow title="docs" href="/docs" />
            </RecordList>,
        );
        expect(within(screen.getByRole("list", { name: "Keys" })).getAllByRole("listitem")).toHaveLength(2);
        expect(container.querySelector("button button, a button, button a")).toBeNull();
        const title = screen.getByRole("button", { name: "ci" });
        expect(title).toHaveAttribute("aria-current", "true");
        fireEvent.click(title);
        fireEvent.click(screen.getByRole("button", { name: "Delete" }));
        expect(select).toHaveBeenCalledTimes(1);
        expect(remove).toHaveBeenCalledTimes(1);
        expect(screen.getByRole("link", { name: "docs" })).toHaveAttribute("href", "/docs");
        expect(screen.queryByText("more")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Show details" }));
        expect(screen.getByText("more")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Hide details" })).toHaveAttribute("aria-expanded", "true");
        expect(select).toHaveBeenCalledTimes(1);
    });

    it("opens from its title when there is nothing else to press", () => {
        const change = vi.fn();
        render(<RecordList><RecordRow title="job" detail="log" running labels={{ running: "Working" }} onOpenChange={change} /></RecordList>);
        const title = screen.getByRole("button", { name: "job" });
        fireEvent.click(title);
        expect(change).toHaveBeenCalledWith(true);
        expect(title).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByText("Working")).toBeInTheDocument();
    });

    it("cannot be pressed when disabled", () => {
        const select = vi.fn();
        render(<RecordList><RecordRow title="old" onSelect={select} disabled /></RecordList>);
        fireEvent.click(screen.getByRole("button", { name: "old" }));
        expect(select).not.toHaveBeenCalled();
    });
});

const line = (id: number, over: Partial<LogLine> = {}): LogLine => ({ id, level: "info", text: `line ${id}`, ...over });

describe("LogViewer", () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    beforeEach(() => {
        Object.assign(navigator, { clipboard: { writeText } });
        writeText.mockClear();
    });
    afterEach(() => vi.unstubAllGlobals());

    const lines = [line(1), line(2, { level: "error", text: "\x1b[31mboom\x1b[0m here", data: { code: 7 } }), line(3, { level: "warn", source: "net" })];

    it("filters by level and copies what is shown, without colour codes", async () => {
        const told = vi.fn();
        render(<LogViewer lines={lines} onLevelFilterChange={told} />);
        const chips = screen.getByRole("group", { name: "Levels" });
        expect(within(chips).getByRole("button", { name: /error\s*1/ })).toHaveAttribute("aria-pressed", "false");
        fireEvent.click(within(chips).getByRole("button", { name: /error/ }));
        expect(told).toHaveBeenCalledWith(["error"]);
        expect(screen.queryByText("line 1")).toBeNull();
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copy shown lines" })); });
        expect(writeText).toHaveBeenCalledWith("error boom here");
    });

    it("marks matches and steps through them", () => {
        const { container } = render(<LogViewer lines={lines} />);
        fireEvent.change(screen.getByRole("searchbox"), { target: { value: "line" } });
        expect(container.querySelectorAll("mark")).toHaveLength(2);
        fireEvent.click(screen.getByRole("button", { name: "Previous match" }));
        expect(screen.getByText("2 of 2")).toBeInTheDocument();
        expect(container.querySelector("[data-current][data-line]")).toHaveAttribute("data-line", "3");
        fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Enter", shiftKey: true });
        expect(screen.getByText("1 of 2")).toBeInTheDocument();
        fireEvent.change(screen.getByRole("searchbox"), { target: { value: "nothing" } });
        expect(screen.getByText("No matches")).toBeInTheDocument();
    });

    it("keeps receiving while paused and says how many wait", () => {
        const { rerender } = render(<LogViewer lines={lines} />);
        fireEvent.click(screen.getByRole("button", { name: "Pause" }));
        rerender(<LogViewer lines={[...lines.slice(1), line(4), line(5)]} />);
        expect(screen.getByText("2 waiting")).toBeInTheDocument();
        expect(screen.queryByText("line 4")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Resume" }));
        expect(screen.getByText("line 4")).toBeInTheDocument();
    });

    it("lets go when the reader scrolls up, and offers the way back with the count", () => {
        const told = vi.fn();
        const { rerender } = render(<LogViewer lines={lines} onFollowingChange={told} />);
        const region = screen.getByRole("region", { name: "Log" });
        Object.defineProperties(region, { scrollHeight: { get: () => 1000 }, clientHeight: { get: () => 100 } });
        region.scrollTop = 900;
        fireEvent.scroll(region);
        region.scrollTop = 300;
        fireEvent.scroll(region);
        expect(told).toHaveBeenLastCalledWith(false);
        rerender(<LogViewer lines={[...lines, line(4)]} onFollowingChange={told} />);
        fireEvent.click(screen.getByRole("button", { name: "Jump to latest, 1 new line" }));
        expect(told).toHaveBeenLastCalledWith(true);
        expect(region.scrollTop).toBe(1000);
    });

    it("opens a line's data", () => {
        render(<LogViewer lines={lines} />);
        fireEvent.click(screen.getByRole("button", { name: "Show data" }));
        expect(screen.getByText(/"code": 7/)).toBeInTheDocument();
    });

    it("draws only the end of a long log, and a match far above when stepped to", () => {
        vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
        const many = Array.from({ length: 50_000 }, (_, i) => line(i, i === 10 ? { text: "needle" } : {}));
        const { container } = render(<LogViewer lines={many} />);
        expect(container.querySelectorAll("[data-line]").length).toBeLessThan(300);
        expect(screen.getByText("line 49999")).toBeInTheDocument();
        fireEvent.change(screen.getByRole("searchbox"), { target: { value: "needle" } });
        fireEvent.click(screen.getByRole("button", { name: "Next match" }));
        expect(container.querySelector('[data-line="10"]')).not.toBeNull();
    });

    it("says it is loading or empty, in the host's words", () => {
        const { rerender } = render(<LogViewer lines={[]} loading labels={{ loading: "Fetching" }} />);
        expect(screen.getByText("Fetching")).toBeInTheDocument();
        rerender(<LogViewer lines={[]} labels={{ empty: "Quiet" }} />);
        expect(screen.getByText("Quiet")).toBeInTheDocument();
    });
});

describe("TraceInspector", () => {
    it("shows the request and opens its sections", () => {
        render(
            <TraceInspector
                status={{ label: "Completed", tone: "success" }}
                title="Chat"
                id="req_1"
                summary="Most of the time was decoding."
                figures={[{ label: "Total", value: "1.2", unit: "s" }]}
                spans={[{ id: "a", track: "GPU", start: 0, end: 10, label: "decode" }]}
                sections={[{ key: "in", title: "Input", content: "hello" }, { key: "out", title: "Output", content: "world", defaultOpen: true }]}
            />,
        );
        expect(screen.getByRole("article", { name: "Chat" })).toHaveTextContent("Most of the time was decoding.");
        expect(screen.getByRole("group", { name: "Timeline" })).toBeInTheDocument();
        expect(screen.getByText("world")).toBeInTheDocument();
        expect(screen.queryByText("hello")).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Input" }));
        expect(screen.getByText("hello")).toBeInTheDocument();
    });

    it("steps between requests, and keeps the head while loading or failed", () => {
        const next = vi.fn();
        const retry = vi.fn();
        const { rerender } = render(<TraceInspector title="Chat" onNext={next} loading summary="hidden" />);
        expect(screen.getByRole("button", { name: "Previous request" })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "Next request" }));
        expect(next).toHaveBeenCalled();
        expect(screen.queryByText("hidden")).toBeNull();
        rerender(<TraceInspector title="Chat" error="Could not load" onRetry={retry} />);
        expect(screen.getByRole("alert")).toHaveTextContent("Could not load");
        fireEvent.click(screen.getByRole("button", { name: "Retry" }));
        expect(retry).toHaveBeenCalled();
    });
});
