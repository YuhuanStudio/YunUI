import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { YunUIProvider } from "../adapters/context";
import { StatusIsland } from "../patterns/status-island";
import { AudioPlayer, type AudioPlayerHandle } from "../patterns/audio-player";
import { UnsavedBar } from "../patterns/action-bar";
import { CodeBlock } from "../patterns/code-block";
import { Toolbar } from "../primitives/toolbar";
import { ToolbarItem } from "../primitives/toolbar-item";
import { NumberInput, type NumberInputProps } from "../primitives/number-input";
import { Input } from "../primitives/input";
import { Checkbox } from "../primitives/checkbox";
import { Switch } from "../primitives/switch";
import { RadioGroup, RadioGroupItem } from "../primitives/radio-group";
import { FileDropzone } from "../primitives/file-dropzone";
import { SkipLink } from "../primitives/skip-link";

const flush = (wait = 20) => act(async () => { await new Promise((r) => setTimeout(r, wait)); });

afterEach(() => {
    delete (Element.prototype as Partial<Element>).animate;
    delete (Element.prototype as Partial<Element>).getAnimations;
});

describe("CodeBlock header", () => {
    it("drops the scroll hint whole instead of cutting it", async () => {
        const wide = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(500);
        render(<CodeBlock code="const a = 1" />);
        const words = await screen.findByText("Scroll horizontally", { exact: false });
        expect(words.className).toContain("whitespace-nowrap");
        expect(words.parentElement!.className).toContain("flex-wrap");
        expect(words.parentElement!.className).toContain("overflow-hidden");
        expect(words.closest(".truncate")).toBeNull();
        wide.mockRestore();
    });
});

function Island({ open, ...props }: Partial<React.ComponentProps<typeof StatusIsland>> & { open: boolean }) {
    const ref = React.useRef<HTMLButtonElement>(null);
    return (
        <>
            <button ref={ref}>capsule</button>
            <StatusIsland open={open} onClose={() => {}} anchorRef={ref} label="Engine" {...props}>
                body
            </StatusIsland>
        </>
    );
}

describe("StatusIsland exit", () => {
    it("stays until the card's animations have ended, and keeps the card when opened again meanwhile", async () => {
        let end!: () => void;
        const finished = new Promise<void>((resolve) => { end = resolve; });
        Element.prototype.getAnimations = () => [{ finished, currentTime: 0, effect: { getComputedTiming: () => ({ endTime: 5000 }) } } as unknown as Animation];
        const view = render(<Island open />);
        await flush();
        view.rerender(<Island open={false} />);
        await flush(150);
        expect(screen.getByRole("dialog")).toBeTruthy();
        await act(async () => end());
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("does not remove a card that was opened again before the exit ended", async () => {
        let end!: () => void;
        const finished = new Promise<void>((resolve) => { end = resolve; });
        Element.prototype.getAnimations = () => [{ finished, currentTime: 0, effect: { getComputedTiming: () => ({ endTime: 5000 }) } } as unknown as Animation];
        const view = render(<Island open />);
        await flush();
        view.rerender(<Island open={false} />);
        view.rerender(<Island open />);
        await act(async () => end());
        expect(screen.getByRole("dialog")).toBeTruthy();
    });

    it("counts delays where animations cannot be asked", async () => {
        const real = window.getComputedStyle.bind(window);
        const style = vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
            const css = real(el, pseudo);
            return new Proxy(css, { get: (target, key) => (key === "transitionDuration" ? "90ms, 0s" : key === "transitionDelay" ? "0s, 150ms" : Reflect.get(target, key)) });
        });
        const view = render(<Island open />);
        await flush();
        view.rerender(<Island open={false} />);
        await flush(110);
        expect(screen.getByRole("dialog")).toBeTruthy();
        await flush(90);
        expect(screen.queryByRole("dialog")).toBeNull();
        style.mockRestore();
    });
});

describe("StatusIsland morph", () => {
    const box = (x: number, y: number, width: number, height: number) => ({ x, y, width, height, left: x, top: y, right: x + width, bottom: y + height, toJSON: () => ({}) }) as DOMRect;
    const rects = () => vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        if (this.textContent === "one") return box(20, 700, 120, 36);
        if (this.textContent === "two") return box(200, 20, 100, 36);
        return box(20, 300, 360, 392);
    });
    const drawn = () => {
        const calls: { el: Element; frames: Record<string, string>[] }[] = [];
        Element.prototype.animate = function (this: Element, frames: unknown) {
            calls.push({ el: this, frames: frames as Record<string, string>[] });
            return { cancel() {}, finished: Promise.resolve() } as unknown as Animation;
        };
        Element.prototype.getAnimations = () => [];
        return calls;
    };

    function Two({ onClose }: { onClose: () => void }) {
        const one = React.useRef<HTMLButtonElement>(null);
        const two = React.useRef<HTMLButtonElement>(null);
        const group = React.useRef<HTMLDivElement>(null);
        const [at, setAt] = React.useState(one);
        return (
            <>
                <div ref={group}>
                    <button ref={one} onClick={() => setAt(one)}>one</button>
                    <button ref={two} onClick={() => setAt(two)}>two</button>
                </div>
                <StatusIsland open onClose={onClose} anchorRef={at} anchorGroupRef={group} label="Engine" motion="morph">body</StatusIsland>
            </>
        );
    }

    it("grows from the trigger's rectangle and carries over to the next trigger without closing", async () => {
        const rect = rects();
        const calls = drawn();
        const onClose = vi.fn();
        render(<React.StrictMode><Two onClose={onClose} /></React.StrictMode>);
        await flush();
        const card = screen.getByRole("dialog");
        const content = card.lastElementChild!;
        const opening = calls.find((call) => call.el === content)!;
        // the trigger (20,700 120x36) seen from the card (20,300 360x392)
        expect(opening.frames[0].clipPath).toBe("inset(400px 240px -44px 0px round 0px)");
        expect(opening.frames.at(-1)!.clipPath).toContain("inset(0px 0px 0px 0px");
        calls.length = 0;
        await userEvent.setup().click(screen.getByText("two"));
        await flush();
        expect(onClose).not.toHaveBeenCalled();
        expect(screen.getByRole("dialog")).toBe(card);
        expect(calls.some((call) => call.el === content)).toBe(true);
        // the second trigger is at the top of the window: the card stands below it
        expect(card.style.top).toBe("64px");
        expect(card.style.bottom).toBe("");
        rect.mockRestore();
    });

    it("only fades when less motion is asked for", async () => {
        const calls = drawn();
        const media = window.matchMedia;
        window.matchMedia = ((query: string) => ({ matches: query.includes("reduced-motion"), addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
        render(<Island open motion="morph" />);
        await flush(60);
        expect(calls).toHaveLength(0);
        expect(screen.getByRole("dialog").className).toContain("transition-opacity");
        window.matchMedia = media;
    });
});

describe("Toolbar capsules", () => {
    it("gives each child its own surface and keeps one Tab stop", () => {
        const { container } = render(
            <Toolbar label="Top" surface="capsules">
                <ToolbarItem label="Back" icon={<i />} />
                <span>Model</span>
                <>
                    <ToolbarItem label="Copy" icon={<i />} />
                    <ToolbarItem label="Share" icon={<i />} />
                </>
                {false}
            </Toolbar>,
        );
        expect(container.querySelectorAll("[data-toolbar-capsule]")).toHaveLength(3);
        expect(screen.getByRole("toolbar").className).not.toContain("bg-popover");
        expect(screen.getAllByRole("button").filter((button) => button.tabIndex === 0)).toHaveLength(1);
    });
});

describe("hover on fields and switches", () => {
    it("answers on every field, not when disabled or invalid", () => {
        const view = render(<NumberInput aria-label="n" />);
        const box = () => view.container.querySelector("input")!.parentElement!;
        expect(box().className).toContain("hover:not-focus-within:border-edge");
        view.rerender(<NumberInput aria-label="n" disabled />);
        expect(box().className).not.toContain("hover:not-focus-within:border-edge");
        view.rerender(<NumberInput aria-label="n" error="no" />);
        expect(box().className).not.toContain("hover:not-focus-within:border-edge");
        view.rerender(<Input aria-label="n" error="no" />);
        expect(view.container.querySelector("input")!.className).not.toContain("border-edge");
    });
    it("puts a halo on switches, boxes and radios, only while they work", () => {
        render(
            <>
                <Switch checked={false} onCheckedChange={() => {}} label="s" />
                <Checkbox aria-label="c" checked />
                <RadioGroup aria-label="g"><RadioGroupItem value="a" aria-label="r" /></RadioGroup>
            </>,
        );
        for (const role of ["switch", "checkbox", "radio"]) {
            expect(screen.getByRole(role).className).toContain("enabled:hover:not-focus-visible:not-aria-invalid:shadow-");
        }
    });
});

describe("NumberInput allowEmpty", () => {
    function Field(props: { min?: number; initial?: number; spy: (v: number | undefined) => void }) {
        const [value, setValue] = React.useState<number | undefined>(props.initial);
        return <NumberInput aria-label="max" allowEmpty min={props.min} value={value} onChange={(v) => { props.spy(v); setValue(v); }} />;
    }

    it("goes back to empty and steps out of it from min", async () => {
        const user = userEvent.setup();
        const spy = vi.fn();
        render(<Field initial={5} min={2} spy={spy} />);
        const input = screen.getByRole("spinbutton") as HTMLInputElement;
        await user.clear(input);
        expect(spy).toHaveBeenLastCalledWith(undefined);
        expect(input.value).toBe("");
        expect(screen.getByRole("button", { name: "Decrease" })).toBeEnabled();
        await user.click(screen.getByRole("button", { name: "Increase" }));
        expect(input.value).toBe("2");
    });

    it("starts at 0 without a min, by button or arrow", async () => {
        const spy = vi.fn();
        render(<Field spy={spy} />);
        fireEvent.keyDown(screen.getByRole("spinbutton"), { key: "ArrowUp" });
        expect(spy).toHaveBeenLastCalledWith(0);
    });

    it("keeps its own empty value when the host does not control it", async () => {
        const user = userEvent.setup();
        render(<NumberInput aria-label="own" allowEmpty />);
        const input = screen.getByRole("spinbutton") as HTMLInputElement;
        await user.type(input, "12");
        expect(input.value).toBe("12");
        await user.clear(input);
        expect(input.value).toBe("");
    });

    it("still reports the old number without it", async () => {
        const spy = vi.fn();
        render(<NumberInput aria-label="n" value={4} onChange={spy} />);
        await userEvent.setup().clear(screen.getByRole("spinbutton"));
        expect(spy).toHaveBeenLastCalledWith(4);
    });

    it("types a host written before it", () => {
        const Older = (props: NumberInputProps) => <NumberInput {...props} />;
        const count = (next: number) => next;
        const host = [
            <Older key="a" onChange={count} />,
            <NumberInput key="b" onChange={(next) => next.toFixed()} />,
            // @ts-expect-error with `allowEmpty` the value may be undefined
            <NumberInput key="c" allowEmpty onChange={(next) => next.toFixed()} />,
        ];
        expect(host).toHaveLength(3);
    });
});

describe("FileDropzone", () => {
    const png = new File(["x"], "a.png", { type: "image/png" });
    const text = new File(["x"], "a.txt", { type: "text/plain" });

    it("is a button that picks files, refuses the same way and takes a file twice", async () => {
        const user = userEvent.setup();
        const onFiles = vi.fn();
        const { container } = render(<FileDropzone variant="button" accept="image/*" onFiles={onFiles} />);
        const button = screen.getByRole("button", { name: "Choose file" });
        const input = container.querySelector("input")!;
        expect(button.contains(input)).toBe(false);
        const picked = vi.spyOn(input, "click");
        button.focus();
        await user.keyboard("{Enter}");
        expect(picked).toHaveBeenCalledTimes(1);
        await user.upload(input, png);
        await user.upload(input, png);
        expect(onFiles).toHaveBeenCalledTimes(2);
        fireEvent.change(input, { target: { files: [text] } });
        expect(screen.getAllByText("This kind of file is not accepted", { exact: false }).length).toBeGreaterThan(0);
    });

    it("is off when disabled", () => {
        render(<FileDropzone variant="button" disabled onFiles={() => {}} />);
        expect(screen.getByRole("button", { name: "Choose file" })).toBeDisabled();
    });

    it("reads its words from the host's translations, under its labels", () => {
        const known: Record<string, string> = { label: "拖放檔案", wrongType: "不接受這種檔案" };
        const useT = (space?: string) => (key: string) => (space === "common.fileDropzone" ? known[key] ?? key : key);
        const { container } = render(
            <YunUIProvider adapters={{ useT }}>
                <FileDropzone accept="image/*" onFiles={() => {}} labels={{ dismiss: () => "x" }} />
            </YunUIProvider>,
        );
        expect(screen.getByText("拖放檔案")).toBeTruthy();
        fireEvent.change(container.querySelector("input")!, { target: { files: [text] } });
        expect(screen.getAllByText("不接受這種檔案", { exact: false }).length).toBeGreaterThan(0);
        expect(screen.getByRole("button", { name: "x" })).toBeTruthy();
    });
});

describe("SkipLink", () => {
    it("moves the focus to a target that could not take it, and leaves the address", async () => {
        const user = userEvent.setup();
        render(<><SkipLink href="#main-content" /><button>next</button><main id="main-content">words</main></>);
        const link = screen.getByRole("link", { name: "Skip to main content" });
        expect(link.className).toContain("not-focus:sr-only");
        await user.tab();
        expect(document.activeElement).toBe(link);
        await user.keyboard("{Enter}");
        const main = screen.getByRole("main");
        expect(document.activeElement).toBe(main);
        expect(window.location.hash).toBe("");
        fireEvent.blur(main);
        expect(main.hasAttribute("tabindex")).toBe(false);
    });
});

describe("UnsavedBar actions", () => {
    it("stands the host's action between Discard and Save", () => {
        render(<UnsavedBar count={1} onSave={() => {}} onDiscard={() => {}} actions={<button>Preview</button>} />);
        expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Discard", "Preview", "Save"]);
    });
});

describe("AudioPlayer position", () => {
    it("tells the host where it is and seeks by ref", () => {
        const spy = vi.fn();
        const ref = React.createRef<AudioPlayerHandle>();
        const { container } = render(<AudioPlayer ref={ref} src="a.wav" onTimeUpdate={spy} />);
        const audio = container.querySelector("audio")!;
        Object.defineProperty(audio, "duration", { value: 90, configurable: true });
        fireEvent.loadedMetadata(audio);
        act(() => ref.current!.seek(42));
        expect(audio.currentTime).toBe(42);
        expect(screen.getByText("0:42 / 1:30")).toBeTruthy();
        fireEvent.timeUpdate(audio);
        expect(spy).toHaveBeenLastCalledWith(42);
        act(() => ref.current!.seek(500));
        expect(audio.currentTime).toBe(90);
    });
});
