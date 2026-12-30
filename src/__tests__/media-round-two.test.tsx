import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { VideoPlayer, type VideoPlayerHandle } from "../patterns/video-player";
import { Waveform } from "../patterns/waveform";
import { ChoiceCard } from "../primitives/choice-card";
import { Button } from "../primitives/button";
import { IconButton } from "../primitives/icon-button";
import { CallControls } from "../voice/call-controls";
import { ToolCall, ToolCallGroup } from "../ai/tool-call";
import * as React from "react";

/** jsdom plays nothing: the element is given a length, a paused flag and working play and pause. */
function movie(container: HTMLElement, seconds = 100) {
    const el = container.querySelector("video")!;
    let paused = true;
    Object.defineProperty(el, "paused", { configurable: true, get: () => paused });
    Object.defineProperty(el, "duration", { configurable: true, get: () => seconds });
    el.play = vi.fn(async () => { paused = false; fireEvent.play(el); });
    el.pause = vi.fn(() => { paused = true; fireEvent.pause(el); });
    el.load = vi.fn();
    fireEvent.loadedMetadata(el);
    return el;
}
const player = () => screen.getByRole("group", { name: "Video player" });
const bar = () => player().getAttribute("data-bar");

describe("VideoPlayer", () => {
    it("has its own controls, not the browser's", () => {
        const { container } = render(<VideoPlayer src="a.mp4" downloadName="a.mp4" poster="p.png" />);
        const el = movie(container);
        expect(el.hasAttribute("controls")).toBe(false);
        expect(el.getAttribute("poster")).toBe("p.png");
        expect(screen.getByRole("link", { name: "Download video" }).getAttribute("download")).toBe("a.mp4");
        fireEvent.click(screen.getByRole("button", { name: "Play" }));
        expect(screen.getByRole("button", { name: "Pause" })).toBeTruthy();
    });

    it("answers its keys while it has the focus", () => {
        const { container } = render(<VideoPlayer src="a.mp4" />);
        const el = movie(container);
        const root = player();
        const press = (key: string, on: Element = root) => fireEvent.keyDown(on, { key });
        press(" ");
        expect(el.paused).toBe(false);
        press("k");
        expect(el.paused).toBe(true);
        press("5");
        expect(el.currentTime).toBe(50);
        press("ArrowRight");
        expect(el.currentTime).toBe(55);
        press("j");
        expect(el.currentTime).toBe(45);
        press("l");
        press("ArrowLeft");
        expect(el.currentTime).toBe(50);
        press("ArrowDown");
        expect(el.volume).toBeCloseTo(0.9);
        press("m");
        expect(el.muted).toBe(true);
        // the seek thumb takes the same five seconds, and a button keeps its own Space
        press("ArrowRight", screen.getByRole("slider", { name: "Seek" }));
        expect(el.currentTime).toBe(55);
        press(" ", screen.getByRole("button", { name: "Play" }));
        expect(el.paused).toBe(true);
    });

    it("leaves keys with a modifier to the browser", () => {
        const { container } = render(<VideoPlayer src="a.mp4" />);
        const el = movie(container);
        expect(fireEvent.keyDown(player(), { key: "f", metaKey: true })).toBe(true);
        expect(el.currentTime).toBe(0);
    });

    it("puts the bar away after 2.5 s of playing, not while paused or with a menu open", () => {
        vi.useFakeTimers();
        try {
            const { container } = render(<VideoPlayer src="a.mp4" />);
            movie(container);
            act(() => { vi.advanceTimersByTime(5000); });
            expect(bar()).toBe("shown");
            fireEvent.click(screen.getByRole("button", { name: "Play" }));
            act(() => { vi.advanceTimersByTime(2600); });
            expect(bar()).toBe("hidden");
            fireEvent.pointerMove(player());
            expect(bar()).toBe("shown");
            fireEvent.click(screen.getByRole("button", { name: "Playback speed" }));
            act(() => { vi.advanceTimersByTime(5000); });
            expect(bar()).toBe("shown");
        } finally {
            vi.useRealTimers();
        }
    });

    it("plays on a press of the picture, and a finger's first tap only brings the bar", () => {
        vi.useFakeTimers();
        try {
            const { container } = render(<VideoPlayer src="a.mp4" />);
            const el = movie(container);
            fireEvent.click(el);
            expect(el.paused).toBe(false);
            act(() => { vi.advanceTimersByTime(2600); });
            const down = () => {
                const event = new MouseEvent("pointerdown", { bubbles: true });
                Object.defineProperty(event, "pointerType", { value: "touch" });
                fireEvent(el, event);
                fireEvent.click(el);
            };
            down();
            expect(el.paused).toBe(false);
            expect(bar()).toBe("shown");
            down();
            expect(el.paused).toBe(true);
        } finally {
            vi.useRealTimers();
        }
    });

    it("offers speeds and caption tracks in its own menus, under the host's words", () => {
        const { container } = render(<VideoPlayer src="a.mp4" labels={{ speed: "速度", captions: "字幕", captionsOff: "关" }} tracks={[{ src: "en.vtt", srcLang: "en", label: "English" }, { src: "zh.vtt", srcLang: "zh", label: "中文", default: true }]} />);
        const el = movie(container);
        expect(el.querySelectorAll("track")).toHaveLength(2);
        fireEvent.click(screen.getByRole("button", { name: "字幕" }));
        expect(screen.getByRole("menuitemradio", { name: "中文" }).getAttribute("aria-checked")).toBe("true");
        fireEvent.click(screen.getByRole("menuitemradio", { name: "关" }));
        fireEvent.click(screen.getByRole("button", { name: "字幕" }));
        expect(screen.getByRole("menuitemradio", { name: "关" }).getAttribute("aria-checked")).toBe("true");
        fireEvent.click(screen.getByRole("button", { name: "速度" }));
        fireEvent.click(screen.getByRole("menuitemradio", { name: "1.5×" }));
        expect(el.playbackRate).toBe(1.5);
    });

    it("says when the video cannot be loaded and tries again", () => {
        const { container } = render(<VideoPlayer src="a.mp4" labels={{ error: "Broken", retry: "Again" }} />);
        const el = movie(container);
        fireEvent.loadStart(el);
        expect(screen.getByText("Loading")).toBeTruthy();
        fireEvent.error(el);
        expect(screen.getByRole("alert").textContent).toBe("Broken");
        fireEvent.click(screen.getByRole("button", { name: "Again" }));
        expect(el.load).toHaveBeenCalled();
        expect(screen.queryByRole("alert")).toBeNull();
    });

    it("asks the video itself for full screen where nothing else can have it, as on iPhone", () => {
        const enter = vi.fn();
        Object.assign(HTMLVideoElement.prototype, { webkitEnterFullscreen: enter });
        try {
            render(<VideoPlayer src="a.mp4" />);
            fireEvent.click(screen.getByRole("button", { name: "Full screen" }));
            expect(enter).toHaveBeenCalled();
        } finally {
            delete (HTMLVideoElement.prototype as { webkitEnterFullscreen?: unknown }).webkitEnterFullscreen;
        }
    });

    it("holds the asked for shape and seeks through a ref", () => {
        const ref = React.createRef<VideoPlayerHandle>();
        const { container } = render(<VideoPlayer ref={ref} src="a.mp4" aspectRatio="4 / 3" />);
        const el = movie(container, 10);
        expect((player() as HTMLElement).style.aspectRatio).toBe("4 / 3");
        act(() => ref.current!.seek(99));
        expect(el.currentTime).toBe(10);
    });
});

describe("Waveform height", () => {
    it("is 32 px unless asked for", () => {
        const { container, rerender } = render(<Waveform peaks={[1]} />);
        const box = container.querySelector<HTMLElement>('[data-yunui="waveform"]')!;
        expect(box.getAttribute("style")).toBeNull();
        rerender(<Waveform peaks={[1]} height={64} />);
        expect(box.style.height).toBe("64px");
        expect(container.querySelector("svg")!.style.height).toBe("64px");
    });
});

describe("ChoiceCard action and disabledReason", () => {
    it("keeps the action outside the choosing button, next in order", () => {
        const pick = vi.fn(), get = vi.fn();
        render(<ChoiceCard title="Flux" onClick={pick} action={<button type="button" onClick={get}>Download it</button>} />);
        const [card, action] = screen.getAllByRole("button");
        expect(card.contains(action)).toBe(false);
        fireEvent.click(action);
        expect(get).toHaveBeenCalled();
        expect(pick).not.toHaveBeenCalled();
    });

    it("cannot be chosen, stays focusable and says why; the action still works", () => {
        const pick = vi.fn(), get = vi.fn();
        render(<ChoiceCard title="Flux" onClick={pick} disabledReason="Not downloaded" action={<button type="button" onClick={get}>Download it</button>} />);
        const card = screen.getByRole("button", { name: "Flux" });
        expect(card.getAttribute("aria-disabled")).toBe("true");
        expect(card.hasAttribute("disabled")).toBe(false);
        expect(document.getElementById(card.getAttribute("aria-describedby")!)!.textContent).toBe("Not downloaded");
        fireEvent.click(card);
        expect(pick).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: "Download it" }));
        expect(get).toHaveBeenCalled();
    });

    it("is the single button it was without them", () => {
        const { container } = render(<ChoiceCard title="Dawn" className="w-10" />);
        expect(container.firstElementChild!.tagName).toBe("BUTTON");
        expect(container.firstElementChild!.className).toContain("w-10");
    });
});

describe("ToolCall waiting for approval", () => {
    const long = Array.from({ length: 30 }, (_, i) => `line ${i}`).join("\n");

    it("shows all of what is asked, and cannot be folded", () => {
        const { container, rerender } = render(<ToolCall title="Run a command" status="approval" input={long} open={false} />);
        const panel = container.querySelector(".yunui-disclosure")!;
        expect(panel.getAttribute("data-open")).toBe("true");
        expect(panel.textContent).toContain("line 29");
        expect(screen.queryByRole("button", { name: /Run a command/ })).toBeNull();
        expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
        // what is asked comes before the answers
        expect(panel.compareDocumentPosition(screen.getByRole("button", { name: "Allow" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        rerender(<ToolCall title="Run a command" status="running" input={long} open={false} />);
        expect(container.querySelector(".yunui-disclosure")!.getAttribute("data-open")).toBe("false");
    });

    it.each([
        ["in a fragment", (call: React.ReactNode) => <>{call}</>],
        ["in a wrapper of the host's own", (call: React.ReactNode) => <Wrapper>{call}</Wrapper>],
    ])("is not folded away by a group when it stands %s", (_name, wrap) => {
        const view = (status: "approval" | "success") => (
            <ToolCallGroup defaultOpen={false}>{wrap(<ToolCall title="Delete files" status={status} input="rm -rf build" />)}</ToolCallGroup>
        );
        const { container, rerender } = render(view("success"));
        const list = () => container.querySelector('[data-yunui="tool-call-group"] > .yunui-disclosure')!;
        expect(list().getAttribute("data-open")).toBe("false");
        rerender(view("approval"));
        expect(list().getAttribute("data-open")).toBe("true");
        expect(screen.getByText("Waiting for you")).toBeTruthy();
        rerender(view("success"));
        expect(list().getAttribute("data-open")).toBe("false");
    });
});

function Wrapper({ children }: { children: React.ReactNode }) {
    return <div>{children}</div>;
}

describe("solid red", () => {
    it("is a Button variant and an IconButton tone, and ends a call", () => {
        render(<><Button variant="destructive-solid">Delete</Button><IconButton tone="destructive-solid" label="Stop" icon={<b />} /><CallControls onHangUp={() => {}} /></>);
        expect(screen.getByRole("button", { name: "Delete" }).className).toContain("btn-destructive-solid");
        for (const name of ["Stop", "End the call"]) expect(screen.getByRole("button", { name }).className).toContain("bg-(--error-solid)");
        expect(screen.getByRole("button", { name: "End the call" }).className).toContain("h-9 w-9");
    });
});
