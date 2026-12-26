import { act, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatRelativeTime } from "../lib/format-date";
import { RelativeTime } from "../primitives/relative-time";

const NOW = Date.parse("2026-06-15T12:00:00Z");
const ago = (seconds: number) => NOW - seconds * 1000;

beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
    document.documentElement.lang = "en";
});
afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("formatRelativeTime", () => {
    it.each([
        [10, "now"], [-20, "now"], [70, "1 minute ago"], [44 * 60, "44 minutes ago"], [50 * 60, "1 hour ago"], [30 * 3600, "yesterday"],
        [13 * 86_400, "2 weeks ago"], [90 * 86_400, "3 months ago"], [800 * 86_400, "2 years ago"], [-3 * 86_400, "in 3 days"],
    ])("words %i seconds back", (seconds, words) => {
        expect(formatRelativeTime(ago(seconds), { now: NOW })).toBe(words);
    });
    it("is in the locale asked for, and empty for no date", () => {
        expect(formatRelativeTime(ago(180), { now: NOW, locale: "zh-TW" })).toBe("3 分鐘前");
        expect(formatRelativeTime("nonsense")).toBe("");
    });
});

describe("RelativeTime", () => {
    it("draws the date on the server and the distance in the page, keeping one timer for all", () => {
        expect(renderToString(<RelativeTime date={ago(60)} />)).toContain("Jun 15, 2026");
        const timers = vi.spyOn(globalThis, "setInterval");
        const { container, unmount } = render(<><RelativeTime date={ago(60)} /><RelativeTime date={ago(3600)} /></>);
        const [first, second] = container.querySelectorAll("time");
        expect(first).toHaveTextContent("1 minute ago");
        expect(second).toHaveTextContent("1 hour ago");
        expect(first.title).toContain("Monday, June 15, 2026");
        expect(first).toHaveAttribute("datetime", "2026-06-15T11:59:00.000Z");
        expect(timers).toHaveBeenCalledTimes(1);
        act(() => vi.advanceTimersByTime(60_000));
        expect(first).toHaveTextContent("2 minutes ago");
        unmount();
        expect(vi.getTimerCount()).toBe(0);
    });

    it("follows the page's language, and a new date", async () => {
        const { container, rerender } = render(<RelativeTime date={ago(180)} />);
        await act(async () => { document.documentElement.lang = "zh-CN"; });
        expect(container).toHaveTextContent("3分钟前");
        rerender(<RelativeTime date={ago(7200)} />);
        expect(container).toHaveTextContent("2小时前");
    });

    it("leaves the ones out of view alone, and stops the timer with none in view", () => {
        let report!: (entries: { target: Element; isIntersecting: boolean }[]) => void;
        vi.stubGlobal("IntersectionObserver", class {
            constructor(callback: typeof report) { report = callback; }
            observe() {}
            unobserve() {}
            disconnect() {}
        });
        const { container, unmount } = render(<RelativeTime date={ago(60)} />);
        const el = container.querySelector("time")!;
        act(() => vi.advanceTimersByTime(120_000));
        expect(el).toHaveTextContent("1 minute ago");
        expect(vi.getTimerCount()).toBe(0);
        act(() => report([{ target: el, isIntersecting: true }]));
        expect(el).toHaveTextContent("3 minutes ago");
        act(() => report([{ target: el, isIntersecting: false }]));
        expect(vi.getTimerCount()).toBe(0);
        unmount();
    });
});
