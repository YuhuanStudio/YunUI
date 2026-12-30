import { createRef } from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChatComposer } from "../chat/chat-composer";
import { AgentOrb, CallControls, callState, createOrb, LiveCallShell, LiveCaptions, orbMoments, orbMoves, orbSeed, orbStates, type AgentOrbHandle, type OrbCell, type OrbFrame, type OrbReading } from "../voice";

const cell = (x: number, y: number): OrbCell => ({ column: 0, row: 0, x, y, d: Math.hypot(x, y), angle: Math.atan2(y, x), grain: 0.4, light: 0.5, far: 0.3 });
const frame = (over: Partial<OrbFrame> = {}): OrbFrame => ({ t: 12, since: 3, ago: () => 0.5, seed: 1, order: 6, progress: undefined, near: { x: 0, y: 0, by: 0 }, alarm: false, waves: new Map(), ...over });

describe("the moves of the orb", () => {
    const places = [-0.9, -0.4, 0, 0.3, 0.8].flatMap((x) => [-0.8, 0, 0.5].map((y) => cell(x, y))).filter((one) => one.d <= 1);
    it.each(Object.keys(orbMoves) as (keyof typeof orbMoves)[])("%s gives light for every place and time, never a hole", (name) => {
        for (const t of [0.1, 7, 33.3, 512]) for (const since of [0, 0.6, 4, 90]) for (const one of places) {
            const light = orbMoves[name](one, frame({ t, since, waves: new Map() }));
            expect(Number.isFinite(light)).toBe(true);
            expect(light).toBeGreaterThanOrEqual(-0.01);
            expect(light).toBeLessThan(2.2);
        }
    });
    it("every state has a move, and every moment ends", () => {
        Object.values(orbStates).forEach((moves) => { expect(moves.length).toBeGreaterThan(0); moves.forEach((name) => expect(orbMoves[name]).toBeTypeOf("function")); });
        Object.values(orbMoments).forEach(([seconds]) => expect(seconds).toBeLessThan(3));
    });
    it("a name has the same orb everywhere, and another name another", () => {
        expect(orbSeed("gpt-5")).toBe(orbSeed("gpt-5"));
        expect(orbSeed("gpt-5")).not.toBe(orbSeed("gpt-6"));
    });
});

describe("the state of a call", () => {
    it.each([
        [{ connection: "lost", userSpeaking: true }, "offline"], [{ connection: "connecting" }, "connecting"], [{ connection: "closed" }, "ended"],
        [{ userSpeaking: true, agentSpeaking: true }, "hearing"], [{ userSpeaking: true, muted: true }, "muted"], [{ muted: true, agentSpeaking: true }, "speaking"],
        [{ busy: true }, "thinking"], [{ busy: "searching" }, "searching"], [{ busy: true, waiting: true }, "asking"], [{ resting: true }, "idle"], [{}, "listening"],
    ] as const)("%o is %s", (facts, state) => expect(callState(facts)).toBe(state));
});

describe("drawing", () => {
    let frames: FrameRequestCallback[] = [];
    let time = 0;
    const fills: { style: string; alpha: number }[] = [];
    const run = (count: number) => { for (let i = 0; i < count; i += 1) { time += 16; frames.splice(0).forEach((each) => each(time)); } };
    beforeEach(() => {
        frames = [];
        fills.length = 0;
        const context = { globalAlpha: 1, fillStyle: "", setTransform() {}, clearRect() {}, translate() {}, beginPath() {}, rect() {}, roundRect() {}, fill() { fills.push({ style: this.fillStyle, alpha: this.globalAlpha }); } };
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as never);
        vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(100);
        vi.stubGlobal("requestAnimationFrame", (each: FrameRequestCallback) => frames.push(each));
        vi.stubGlobal("IntersectionObserver", class { constructor(private seen: (entries: { isIntersecting: boolean }[]) => void) {} observe() { this.seen([{ isIntersecting: true }]); } disconnect() {} });
    });
    // the page has one clock for everything that moves: let it run out before the next test
    afterEach(() => { cleanup(); run(3); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

    const orb = (reading: Partial<OrbReading> = {}) => { const canvas = document.createElement("canvas"); const engine = createOrb(canvas, () => ({ state: "listening", ...reading })); run(3); return engine; };

    it("every square can be read, lit, coloured and given back", () => {
        const engine = orb({ across: 21 });
        const { across, cells } = engine.grid();
        expect(across).toBe(21);
        const middle = engine.cellAt(10, 10)!;
        const at = cells.indexOf(middle);
        engine.set(10, 10, { light: 1, color: "tomato" });
        run(1);
        expect(engine.lights()[at]).toBe(1);
        expect(fills.some((fill) => fill.style === "tomato" && fill.alpha === 1)).toBe(true);
        engine.set(10, 10, 0);
        run(1);
        expect(engine.lights()[at]).toBe(0);
        engine.set(10, 10, null);
        run(1);
        expect(engine.lights()[at]).toBeGreaterThan(0);
        engine.stop();
    });
    it("paint draws over the move until it is taken away", () => {
        const engine = orb({ across: 15 });
        const away = engine.paint((one) => (one.row === 7 ? 1 : undefined));
        run(40);
        const row = engine.grid().cells.map((one, i) => [one, engine.lights()[i]!] as const).filter(([one]) => one.row === 7);
        expect(row.every(([, light]) => light > 0.98)).toBe(true);
        away();
        run(60);
        expect(engine.lights()[engine.grid().cells.indexOf(row[0]![0])]).toBeLessThan(0.98);
        engine.stop();
    });
    it("shows a picture written in rows, one sign a square, in the middle", () => {
        const engine = orb({ across: 11 });
        engine.show(["#.#", ".5."], { under: 0 });
        run(40);
        const light = (column: number, row: number) => engine.lights()[engine.grid().cells.indexOf(engine.cellAt(column, row)!)];
        expect([light(4, 4), light(5, 4), light(6, 4), light(5, 5)]).toEqual([1, 0, 1, 0.5]);
        engine.stop();
    });
    it("goes from one state to another and plays what happens once", () => {
        const reading: OrbReading = { state: "thinking", move: "coil" };
        const canvas = document.createElement("canvas");
        const engine = createOrb(canvas, () => reading);
        run(5);
        expect(engine.move()).toBe("coil");
        Object.assign(reading, { state: "muted", move: undefined });
        engine.moment("done");
        run(80);
        expect(engine.move()).toBe("ring");
        engine.stop();
        run(1);
        fills.length = 0;
        run(3);
        expect(fills).toEqual([]);
    });
    it("the voice is asked for only while somebody speaks", () => {
        const level = vi.fn(() => 0.8);
        const { rerender } = render(<AgentOrb state="listening" level={level} />);
        act(() => run(4));
        expect(level).not.toHaveBeenCalled();
        rerender(<AgentOrb state="speaking" level={level} />);
        act(() => run(4));
        expect(level).toHaveBeenCalled();
    });
    it("a ref may be used at once", () => {
        const ref = createRef<AgentOrbHandle>();
        render(<AgentOrb ref={ref} state="listening" across={15} />);
        act(() => { ref.current!.set(7, 7, 1); run(3); });
        expect(ref.current!.lights()[ref.current!.grid().cells.indexOf(ref.current!.cellAt(7, 7)!)]).toBe(1);
    });
});

describe("AgentOrb", () => {
    it("says its state, in the host's words, and is a button when it can be pressed", async () => {
        const onPress = vi.fn();
        const { rerender } = render(<AgentOrb state="thinking" />);
        expect(screen.getByRole("img", { name: "Thinking" })).toBeInTheDocument();
        rerender(<AgentOrb state="speaking" labels={{ speaking: "正在說" }} onPress={onPress} />);
        await userEvent.click(screen.getByRole("button", { name: "正在說" }));
        expect(onPress).toHaveBeenCalledOnce();
    });
});

describe("the parts of a call", () => {
    it("reads a caption out once it is whole, and says where it was cut", () => {
        const { rerender } = render(<LiveCaptions captions={[{ id: "1", from: "agent", text: "Half a sen", live: true }]} />);
        expect(screen.getByRole("status")).toBeEmptyDOMElement();
        rerender(<LiveCaptions captions={[{ id: "1", from: "agent", text: "Half a sen", interrupted: true }]} />);
        expect(screen.getByRole("status")).toHaveTextContent("Agent: Half a sen");
        expect(screen.getByText(/Interrupted/)).toBeInTheDocument();
    });
    it("keeps the newest captions", () => {
        render(<LiveCaptions captions={["one", "two", "three"].map((text) => ({ id: text, from: "user" as const, text }))} />);
        expect(screen.queryByText("one")).toBeNull();
        expect(screen.getAllByText(/three/).length).toBeGreaterThan(0);
    });
    it("a control says what a press does", async () => {
        const onChange = vi.fn();
        render(<CallControls microphone={{ on: true, onChange }} screen={{ on: false, onChange, disabledReason: "Not in this browser" }} onHangUp={() => {}} />);
        await userEvent.click(screen.getByRole("button", { name: "Mute" }));
        expect(onChange).toHaveBeenCalledWith(false);
        await userEvent.click(screen.getByRole("button", { name: "Share the screen" }));
        expect(onChange).toHaveBeenCalledOnce();
    });
    it("the buttons are as large as the place they stand in asks for", () => {
        const shell = (variant: "screen" | "panel" | "pill", size?: "lg") => <LiveCallShell variant={variant} orb={null} controls={<CallControls size={size} onHangUp={() => {}} />} />;
        const { rerender } = render(shell("pill"));
        const button = () => screen.getByRole("button", { name: "End the call" });
        expect(button()).toHaveClass("h-7", "w-7");
        rerender(shell("panel"));
        const panel = button().className;
        rerender(shell("screen"));
        const whole = button().className;
        expect(new Set([panel, whole]).size).toBe(2);
        rerender(shell("panel", "lg"));
        expect(button().className).toBe(whole);
    });
    it("tells the orb when the room is small", () => {
        const orb = vi.fn(() => null);
        const { rerender } = render(<LiveCallShell orb={orb} />);
        expect(orb).toHaveBeenLastCalledWith(false);
        rerender(<LiveCallShell orb={orb} picture={<i />} />);
        expect(orb).toHaveBeenLastCalledWith(true);
    });
    it("the composer's button begins a call while there is nothing to send", async () => {
        const onCall = vi.fn();
        const onSend = vi.fn();
        const { rerender } = render(<ChatComposer value="" onChange={() => {}} onSend={onSend} onCall={onCall} />);
        await userEvent.click(screen.getByRole("button", { name: "Start a live conversation" }));
        expect(onCall).toHaveBeenCalledOnce();
        rerender(<ChatComposer value="hello" onChange={() => {}} onSend={onSend} onCall={onCall} />);
        await userEvent.click(screen.getByRole("button", { name: "Send" }));
        expect(onSend).toHaveBeenCalledOnce();
    });
});
