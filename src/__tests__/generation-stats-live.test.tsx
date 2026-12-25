import { describe, it, expect, vi, afterEach } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { GenerationStats, LIVE_READING_INTERVAL_MS } from "../chat";

afterEach(() => vi.useRealTimers());

const fmt = (v: number, d: number) => v.toFixed(d);

describe("GenerationStats inline", () => {
  it("draws the facts as one muted line split by dots, with think time once settled", () => {
    const { container } = render(
      <GenerationStats
        variant="inline"
        promptTokens={28}
        tokens={82}
        tokensPerSecond={154.5}
        ttftMs={103}
        latencyMs={600}
        thinkMs={500}
        formatNumber={fmt}
        labels={{ in: "輸入", out: "輸出", think: "思考", ttft: "首字" }}
      />,
    );
    expect(container.textContent).toBe("思考 0.5 s·輸入 28·輸出 82·154.5 tok/s·首字 103 ms·0.6 s");
  });

  it("marks an estimated count and shows seconds for a slow first token", () => {
    const { container } = render(
      <GenerationStats variant="inline" tokens={5} estimated ttftMs={2500} latencyMs={3000} formatNumber={fmt} />,
    );
    expect(container.textContent).toContain("Out ~5");
    expect(container.textContent).toContain("TTFT 2.50 s");
  });

  it("shows the waiting label while live and no first token yet", () => {
    render(<GenerationStats variant="inline" live waitingLabel="Waiting for the first token" latencyMs={200} formatNumber={fmt} />);
    expect(screen.getByText("Waiting for the first token")).toBeInTheDocument();
  });

  it("live readings update at a readable pace, end on the last reported value and never shrink their box", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(
      <GenerationStats variant="inline" live tokens={100} ttftMs={50} latencyMs={1000} formatNumber={fmt} />,
    );
    const out = () => container.querySelectorAll<HTMLElement>("[data-live-reading]")[0];
    expect(out().textContent).toBe("100");
    expect(out().style.minWidth).toBe("3ch");
    rerender(<GenerationStats variant="inline" live tokens={101} ttftMs={50} latencyMs={1010} formatNumber={fmt} />);
    rerender(<GenerationStats variant="inline" live tokens={99} ttftMs={50} latencyMs={1020} formatNumber={fmt} />);
    expect(out().textContent).toBe("100"); // inside the interval: not redrawn yet
    act(() => void vi.advanceTimersByTime(LIVE_READING_INTERVAL_MS));
    expect(out().textContent).toBe("99"); // the newest reported value, never an invented one
    expect(out().style.minWidth).toBe("3ch"); // the box does not give back room while live
  });

  it("adds a focusable detail tooltip trigger only when details are given", () => {
    const { container, rerender } = render(<GenerationStats variant="inline" tokens={3} latencyMs={100} formatNumber={fmt} />);
    expect(container.querySelector("[tabindex]")).toBeNull();
    rerender(
      <GenerationStats variant="inline" tokens={3} latencyMs={100} formatNumber={fmt} details={[{ label: "Total", value: "100 ms" }]} detailsLabel="Reply numbers" />,
    );
    expect(screen.getByRole("group", { name: "Reply numbers" })).toHaveAttribute("tabindex", "0");
  });
});

describe("GenerationStats inline with the shared metrics", () => {
  it("draws input / output counts, first token, model and cost, and honours formatLatency", () => {
    const { container } = render(
      <GenerationStats variant="inline" model="qwen" inputTokens={28} outputTokens={82} tokensPerSecond={null}
        firstTokenMs={103} latencyMs={600} costUsd={0.0042} formatLatency={(v) => `${v} msec`} />,
    );
    expect(container.textContent).toBe("qwen·In 28·Out 82·First token 103 msec·600 msec·$0.0042");
  });
});
