import { act, render } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { useStreamReveal } from "../chat/use-stream-reveal";

test("text that changes in every frame, from a callback that runs before the reveal's, is still revealed", () => {
  let queue = new Map<number, (t: number) => void>();
  let next = 0, clock = 1000;
  vi.stubGlobal("requestAnimationFrame", (task: (t: number) => void) => { queue.set(++next, task); return next; });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => queue.delete(id));
  try {
    const Shown = ({ text }: { text: string }) => <p>{useStreamReveal(text, { active: true })}</p>;
    let text = "word ";
    const view = render(<Shown text={text} />);
    for (let frame = 0; frame < 20; frame++) {
      const run = [...queue.keys()];
      // what hands the next word over is first in this frame's callbacks, as a host's (or our own) pacing can be
      act(() => { view.rerender(<Shown text={(text += "word ")} />); });
      clock += 40;
      for (const id of run) {
        const task = queue.get(id);
        queue.delete(id);
        act(() => { task?.(clock); });
      }
    }
    expect(view.container.textContent!.length).toBeGreaterThan(50);
  } finally {
    vi.unstubAllGlobals();
  }
});
