import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AudioPlayer } from "../patterns/audio-player";
import { Waveform } from "../patterns/waveform";
import { peaksOf } from "../lib/audio-peaks";

const width = (px: number) => Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => px });
const paths = (root: ParentNode) => Array.from(root.querySelectorAll("path"), (p) => p.getAttribute("d") ?? "");

describe("peaksOf", () => {
    it("takes the loudest of each stretch and draws the loudest full", () => {
        expect(peaksOf([0.1, -0.5, 0.2, 0.25], 2)).toEqual([1, 0.5]);
        expect(peaksOf([0, 0], 4)).toEqual([0, 0]);
    });
});

describe("Waveform", () => {
    it("is one path per layer, as many bars as fit", () => {
        width(100);
        const { container } = render(<Waveform peaks={Array.from({ length: 500 }, () => 0.5)} />);
        expect(container.querySelectorAll("path")).toHaveLength(2);
        expect(paths(container)[0].match(/M/g)).toHaveLength(25);
        expect(screen.getByRole("img", { name: "Seek" })).toBeInTheDocument();
    });

    it("seeks by the keys and by a press, and says where it is", () => {
        const onSeek = vi.fn();
        render(<Waveform peaks={[0.2, 0.8]} progress={0.5} onSeek={onSeek} valueText={(at) => `at ${at}`} />);
        const slider = screen.getByRole("slider");
        expect(slider).toHaveAttribute("aria-valuenow", "50");
        expect(slider).toHaveAttribute("aria-valuetext", "at 0.5");
        fireEvent.keyDown(slider, { key: "ArrowRight" });
        fireEvent.keyDown(slider, { key: "End" });
        fireEvent.keyDown(slider, { key: "Home" });
        vi.spyOn(slider, "getBoundingClientRect").mockReturnValue({ left: 10, width: 200 } as DOMRect);
        // jsdom has no PointerEvent of its own to carry a position
        fireEvent(slider, new MouseEvent("pointerdown", { bubbles: true, clientX: 60, button: 0 }));
        expect(onSeek.mock.calls.map(([at]) => at)).toEqual([0.55, 1, 0, 0.25]);
    });

    it("draws live levels as they come", async () => {
        width(40);
        vi.useFakeTimers();
        const level = vi.fn(() => 1);
        const { container, unmount } = render(<Waveform live={level} />);
        await act(async () => vi.advanceTimersByTime(400));
        expect(level.mock.calls.length).toBeGreaterThan(3);
        expect(paths(container)[0].match(/M/g)!.length).toBeLessThanOrEqual(10);
        const calls = level.mock.calls.length;
        unmount();
        await act(async () => vi.advanceTimersByTime(200));
        expect(level).toHaveBeenCalledTimes(calls);
        vi.useRealTimers();
    });
});

describe("AudioPlayer with a waveform", () => {
    it("draws the host's peaks in place of the bar", () => {
        width(100);
        const { container } = render(<AudioPlayer src="a.mp3" peaks={[0.1, 1]} />);
        expect(container.querySelector('[data-yunui="waveform"]')).not.toBeNull();
    });

    it("keeps the plain bar when the file cannot be read", async () => {
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("no")));
        const { container } = render(<AudioPlayer src="a.mp3" waveform />);
        await act(async () => {});
        expect(container.querySelector('[data-yunui="waveform"]')).toBeNull();
        expect(screen.getByRole("slider")).toBeInTheDocument();
        vi.unstubAllGlobals();
    });
});
