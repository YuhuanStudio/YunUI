import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { ToolCall, ToolCallGroup } from "../ai/tool-call";
import { ThinkingBlock } from "../ai/thinking-block";
import { AgentRunStatus } from "../ai/agent-run-status";
import { ChatComposer } from "../chat/chat-composer";
import { ChatMessageList } from "../chat/chat-message-list";
import { nextRevealEnd, useStreamReveal } from "../chat/use-stream-reveal";

describe("nextRevealEnd", () => {
  it("cuts after whole words and holds a growing tail word", () => {
    const text = "one two three fou";
    expect(nextRevealEnd(text, 0, 3, false)).toBe("one two three ".length);
    expect(nextRevealEnd(text, "one two three ".length, 3, false)).toBe("one two three ".length);
    expect(nextRevealEnd(text, "one two three ".length, 3, true)).toBe(text.length);
  });
  it("never holds back scripts written without spaces", () => {
    const text = "你好世界今天天氣很好";
    expect(nextRevealEnd(text, 0, 3, false)).toBe(6);
    expect(nextRevealEnd(text, 6, 3, false)).toBe(text.length);
  });
});

describe("useStreamReveal", () => {
  let now = 0;
  let queue: Array<(t: number) => void> = [];
  beforeEach(() => {
    now = 0;
    queue = [];
    vi.stubGlobal("requestAnimationFrame", (cb: (t: number) => void) => (queue.push(cb), queue.length));
    vi.stubGlobal("cancelAnimationFrame", () => {});
    vi.spyOn(performance, "now").mockImplementation(() => now);
  });
  afterEach(() => vi.unstubAllGlobals());
  const frame = (ms: number) => {
    now += ms;
    const run = queue.splice(0);
    act(() => run.forEach((cb) => cb(now)));
  };
  function Probe({ text, active }: { text: string; active: boolean }) {
    return <p data-testid="out">{useStreamReveal(text, { active })}</p>;
  }
  it("reveals in word chunks, then everything when the stream ends", () => {
    const text = "alpha beta gamma delta epsilon zeta eta theta ";
    const { rerender } = render(<Probe text={text} active />);
    expect(screen.getByTestId("out").textContent).toBe("");
    frame(40);
    expect(screen.getByTestId("out").textContent).toBe("alpha beta gamma ");
    rerender(<Probe text={text} active={false} />);
    expect(screen.getByTestId("out").textContent).toBe(text);
  });
  it("shows a replaced (non prefix) string whole", () => {
    const { rerender } = render(<Probe text="first words here " active />);
    frame(40);
    rerender(<Probe text="something else entirely different " active />);
    expect(screen.getByTestId("out").textContent).toBe("something else entirely different ");
  });
});

describe("ToolCall", () => {
  it("opens input and output and reports aria-expanded", () => {
    render(<ToolCall title="Searched issues" status="success" input={'{"q":"x"}'} output="4 results" />);
    const row = screen.getByRole("button", { name: /Searched issues/ });
    expect(row).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText('{"q":"x"}')).toBeInTheDocument();
  });
  it("asks for a decision inline and offers retry on failure", () => {
    const approve = vi.fn();
    const deny = vi.fn();
    const retry = vi.fn();
    const { rerender } = render(<ToolCall title="Post message" status="approval" onApprove={approve} onDeny={deny} />);
    fireEvent.click(screen.getByRole("button", { name: "Allow" }));
    fireEvent.click(screen.getByRole("button", { name: "Deny" }));
    expect(approve).toHaveBeenCalledOnce();
    expect(deny).toHaveBeenCalledOnce();
    rerender(<ToolCall title="Query" status="error" reason="timed out" onRetry={retry} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByText("timed out")).toBeInTheDocument();
  });
  it("announces a status change after mount only", () => {
    const { rerender } = render(<ToolCall title="Run" status="running" />);
    expect(screen.getAllByRole("status").map((n) => n.textContent).join("")).not.toContain("Done");
    rerender(<ToolCall title="Run" status="success" />);
    expect(screen.getAllByRole("status").map((n) => n.textContent).join("")).toContain("Run: Done");
  });
});

describe("ToolCallGroup", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  it("reads Using while working, folds 450ms after the last call finishes, and respects a touch", () => {
    function Host({ s }: { s: "running" | "success" }) {
      return (
        <ToolCallGroup duration="3s">
          <ToolCall key="a" title="A" status={s} output="out" />
          <ToolCall key="b" title="B" status="success" />
        </ToolCallGroup>
      );
    }
    const { rerender } = render(<Host s="running" />);
    const header = screen.getByRole("button", { name: /Using 2 tools/ });
    expect(header).toHaveAttribute("aria-expanded", "true");
    rerender(<Host s="success" />);
    expect(screen.getByRole("button", { name: /Used 2 tools/ })).toHaveAttribute("aria-expanded", "true");
    act(() => void vi.advanceTimersByTime(460));
    expect(screen.getByRole("button", { name: /Used 2 tools/ })).toHaveAttribute("aria-expanded", "false");
  });
  it("does not fold once the person has touched the group", () => {
    function Host({ s }: { s: "running" | "success" }) {
      return (
        <ToolCallGroup>
          <ToolCall key="a" title="A" status={s} />
        </ToolCallGroup>
      );
    }
    const { rerender } = render(<Host s="running" />);
    fireEvent.click(screen.getByRole("button", { name: /Using 1 tool/ }));
    fireEvent.click(screen.getByRole("button", { name: /Using 1 tool/ }));
    rerender(<Host s="success" />);
    act(() => void vi.advanceTimersByTime(600));
    expect(screen.getByRole("button", { name: /Used 1 tool/ })).toHaveAttribute("aria-expanded", "true");
  });
  it("opens a closed group when a call needs a decision", () => {
    render(
      <ToolCallGroup defaultOpen={false}>
        <ToolCall key="a" title="Write" status="approval" />
      </ToolCallGroup>,
    );
    expect(screen.getByRole("button", { name: /Waiting for you/ })).toHaveAttribute("aria-expanded", "true");
  });
});

describe("agent surfaces", () => {
  it("ThinkingBlock settles into the host's finished title", () => {
    function Host() {
      const [streaming, setStreaming] = useState(true);
      return (
        <>
          <ThinkingBlock content="x" isStreaming={streaming} doneLabel="Thought for 4s" />
          <button onClick={() => setStreaming(false)}>stop</button>
        </>
      );
    }
    render(<Host />);
    expect(screen.queryByText("Thought for 4s")).toBeNull();
    fireEvent.click(screen.getByText("stop"));
    expect(screen.getByText("Thought for 4s")).toBeInTheDocument();
  });
  it("AgentRunStatus shows only a host-reported elapsed value", () => {
    const { rerender, container } = render(<AgentRunStatus label="Searching" />);
    expect(container.querySelector("[data-run-status-elapsed]")).toBeNull();
    rerender(<AgentRunStatus label="Searching" elapsed="14s" />);
    expect(container.querySelector("[data-run-status-elapsed]")?.textContent).toBe("14s");
  });
  it("AgentRunStatus keeps one accessible label while a new activity rolls in", () => {
    const { rerender, container } = render(<AgentRunStatus label="Reading files" />);
    rerender(<AgentRunStatus label="Running tests" />);
    expect(container.querySelector(".yunui-roll-out")?.textContent).toBe("Reading files");
    expect(container.querySelector(".yunui-roll-in")).not.toBeNull();
  });
  it("ChatComposer morphs send into stop and draws progress only when given", () => {
    const { rerender, container } = render(<ChatComposer value="hi" onChange={() => {}} onSend={() => {}} onStop={() => {}} />);
    expect(screen.getByRole("button", { name: "Send" })).toHaveAttribute("data-state", "send");
    rerender(<ChatComposer value="" onChange={() => {}} onSend={() => {}} onStop={() => {}} loading />);
    expect(screen.getByRole("button", { name: "Stop" })).toHaveAttribute("data-state", "stop");
    expect(container.querySelector("[data-yunui='chat-composer-progress']")).toBeNull();
    rerender(<ChatComposer value="" onChange={() => {}} onSend={() => {}} onStop={() => {}} loading progress={0.4} />);
    expect(container.querySelector("[data-yunui='chat-composer-progress']")).not.toBeNull();
  });
  it("ChatMessageList keeps the jump pill out of the tab order until the person scrolls away", () => {
    render(<ChatMessageList><div>hello</div></ChatMessageList>);
    const pill = document.querySelector("[aria-label='Jump to latest']") as HTMLButtonElement;
    expect(pill).toHaveAttribute("aria-hidden", "true");
    expect(pill.tabIndex).toBe(-1);
  });
});

describe("ThinkingBlock accessible name", () => {
  it("keeps the section title in the name when a finished label replaces it", () => {
    render(<ThinkingBlock content="x" doneLabel="Thought for 4s" labels={{ title: "Reasoning" }} />);
    expect(screen.getByRole("button", { name: /Reasoning/ })).toBeInTheDocument();
  });
});
