import { act, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useSkipOffscreen } from "../lib/skip-offscreen";

let tell: (entries: { target: Element; isIntersecting: boolean }[]) => void;
const watched = new Set<Element>();
class Observer {
  constructor(callback: typeof tell) { tell = callback; }
  observe(el: Element) { watched.add(el); }
  unobserve(el: Element) { watched.delete(el); }
  disconnect() { watched.clear(); }
}

function Page({ parts }: { parts: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useSkipOffscreen(ref);
  return <div ref={ref}>{parts.map((part) => <p key={part}>{part}</p>)}</div>;
}

afterEach(() => vi.unstubAllGlobals());

describe("useSkipOffscreen", () => {
  it("skips a part while it is away, sets nothing in sight, takes up new parts and leaves no trace", async () => {
    vi.stubGlobal("IntersectionObserver", Observer);
    vi.stubGlobal("CSS", { supports: () => true });
    const view = render(<Page parts={["a", "b"]} />);
    const [a, b] = Array.from(view.container.querySelectorAll("p"));
    act(() => tell([{ target: a, isIntersecting: true }, { target: b, isIntersecting: false }]));
    expect(a.style.getPropertyValue("content-visibility") || (a.style as unknown as { contentVisibility: string }).contentVisibility).toBeFalsy();
    expect((b.style as unknown as { contentVisibility: string }).contentVisibility).toBe("auto");
    act(() => tell([{ target: b, isIntersecting: true }]));
    expect((b.style as unknown as { contentVisibility: string }).contentVisibility).toBe("");
    view.rerender(<Page parts={["b", "c"]} />);
    await vi.waitFor(() => expect(Array.from(watched, (el) => el.textContent)).toEqual(["b", "c"]));
    act(() => tell([{ target: b, isIntersecting: false }]));
    view.unmount();
    expect((b.style as unknown as { contentVisibility: string }).contentVisibility).toBe("");
    expect(watched.size).toBe(0);
  });
});

it("with `once` marks each part after it was drawn and never touches it again", async () => {
  vi.stubGlobal("IntersectionObserver", class { constructor() { throw new Error("not needed"); } });
  vi.stubGlobal("CSS", { supports: () => true });
  function List({ parts }: { parts: string[] }) {
    const ref = useRef<HTMLDivElement>(null);
    useSkipOffscreen(ref, undefined, { once: true });
    return <div ref={ref}>{parts.map((part) => <p key={part}>{part}</p>)}</div>;
  }
  const view = render(<List parts={["a"]} />);
  const styles = () => Array.from(view.container.querySelectorAll("p"), (p) => (p.style as unknown as { contentVisibility?: string }).contentVisibility || "");
  expect(styles()).toEqual([""]);
  await vi.waitFor(() => expect(styles()).toEqual(["auto"]));
  view.rerender(<List parts={["a", "b"]} />);
  await vi.waitFor(() => expect(styles()).toEqual(["auto", "auto"]));
});
