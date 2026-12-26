import { fireEvent, render, screen, within, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AgentChat, AgentReply, type AgentChatMessage } from "../ai/agent-chat";

const composer = { value: "", onChange: () => {}, onSend: () => {}, placeholder: "Type here" };
const sources = [{ id: "a", name: "First page", domain: "first.example", href: "https://first.example" }];

const messages: AgentChatMessage[] = [
  { id: "u1", role: "user", content: "What is the weather?", attachments: <span>attachment-chip</span> },
  {
    id: "a1",
    role: "assistant",
    name: "Model",
    status: { label: "Done", phase: "completed" },
    badges: <span>stats-badge</span>,
    reasoning: { content: "think hard", doneLabel: "Thought for 2 s" },
    tools: [{ kind: "tool", id: "t1", verb: "Search", summary: "weather", status: "done", icon: "search" }],
    toolsLabels: { summary: ({ tools }) => `${tools} tool calls` },
    content: "It is sunny.",
    sources,
    sourcesLabels: { summary: "1 source" },
    actions: <button type="button">Copy</button>,
    footer: <p>footer-note</p>,
  },
];

describe("AgentChat", () => {
  it("renders host messages: status badge, reasoning, tool timeline, answer, and one action row with the sources control", () => {
    render(<AgentChat messages={messages} composer={composer} renderContent={(text) => <div data-testid="body">{text}</div>} />);
    expect(screen.getByText("What is the weather?")).toBeInTheDocument();
    expect(screen.getByText("attachment-chip")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Done");
    expect(screen.getByText("stats-badge")).toBeInTheDocument();
    expect(screen.getByText("Thought for 2 s")).toBeInTheDocument();
    // a single call is its own line: no "1 tool calls" above it
    expect(screen.queryByText("1 tool calls")).not.toBeInTheDocument();
    expect(document.querySelectorAll("[data-yunui=agent-tool-row]")).toHaveLength(1);
    expect(screen.getByTestId("body")).toHaveTextContent("It is sunny.");
    expect(screen.getByText("footer-note")).toBeInTheDocument();
    const copy = screen.getByRole("button", { name: "Copy" });
    const toggle = screen.getByRole("button", { name: /1 source/ });
    expect(copy.parentElement).toBe(toggle.parentElement);
    expect(screen.getByPlaceholderText("Type here")).toBeInTheDocument();
  });

  it("opens reasoning while it streams with no answer, and lets a click win", async () => {
    const { rerender } = render(<AgentReply streaming reasoning={{ content: "thinking now", streaming: true }} />);
    expect(screen.getByText("thinking now")).toBeVisible();
    rerender(<AgentReply streaming content="Answer" reasoning={{ content: "thinking now" }} />);
    const trigger = screen.getAllByRole("button")[0];
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("shows the empty state with starter prompts and the host's text when a finished reply has none", async () => {
    const onPick = vi.fn();
    const { rerender } = render(<AgentChat messages={[]} composer={composer} empty={{ title: "Ask me", suggestions: ["Try this"], onPick, groupLabel: "Examples" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Try this" }));
    expect(onPick).toHaveBeenCalledWith("Try this");
    rerender(<AgentChat messages={[{ id: "a", role: "assistant", content: "", emptyText: "No text came back" }]} composer={composer} />);
    expect(screen.getByText("No text came back")).toBeInTheDocument();
  });

  it("sends from the host-owned composer and renders notices and the footnote around it", () => {
    const onSend = vi.fn();
    render(<AgentChat messages={[]} composer={{ ...composer, value: "hi", onSend }} notices={<p>a notice</p>} footnote={<p>a footnote</p>} />);
    const dock = screen.getByText("a notice").closest("[data-chat-dock]") as HTMLElement;
    expect(within(dock).getByText("a footnote")).toBeInTheDocument();
    fireEvent.click(within(dock).getByRole("button", { name: /send/i }));
    expect(onSend).toHaveBeenCalled();
  });
});

import { AgentCompare } from "../ai/agent-compare";
import { JsonView } from "../ai/json-view";

describe("AgentReply extras", () => {
  it("hides the reasoning row when the model produced no reasoning text", () => {
    render(<AgentReply content="Plain answer" reasoning={{ content: " \n\n", doneLabel: "Thought for 0 s" }} />);
    expect(screen.queryByText("Thought for 0 s")).toBeNull();
    expect(screen.getByText("Plain answer")).toBeInTheDocument();
  });

  it("shows the token confidence view with the host's labels", async () => {
    // fetched when a reply first has it
    await import("../patterns/token-confidence");
    await act(async () => { render(
      <AgentReply
        content="Hi"
        confidence={{
          tokens: [{ token: "Hi", logprob: -0.05, alternatives: [{ token: "Hello", logprob: -3 }] }],
          labels: { title: "Confidence", summary: "1 token", legend: { high: "high", medium: "medium", low: "low", veryLow: "very low" }, describe: (t) => `${t.token} 95%`, note: "n" },
        }}
      />,
    ); });
    expect(await screen.findByText("Confidence")).toBeInTheDocument();
    expect(screen.getByTestId("token-confidence-text").querySelector("[title='Hi 95%']")).not.toBeNull();
  });

  it("renders a finished structured answer as a collapsible tree and falls back to text while streaming", async () => {
    const json = '{"name":"yunshu","tags":["a","b"],"nested":{"ok":true}}';
    const { rerender } = render(<AgentReply content={json} streaming structured={{}} />);
    expect(screen.queryByText("Copy")).toBeNull();
    rerender(<AgentReply content={json} structured={{ defaultDepth: 1 }} />);
    expect(await screen.findByText('"yunshu"')).toBeInTheDocument();
    const nested = screen.getByRole("button", { name: /"nested"/ });
    expect(nested).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(nested);
    expect(screen.getByText("true")).toBeInTheDocument();
  });
});

describe("JsonView", () => {
  it("copies the pretty-printed text through the host callback and flags text that is not JSON", async () => {
    const onCopy = vi.fn();
    const { rerender } = render(<JsonView value='{"a":1}' onCopy={onCopy} />);
    await userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(onCopy).toHaveBeenCalledWith('{\n  "a": 1\n}');
    rerender(<JsonView value="not json" invalid="Not valid JSON" />);
    expect(screen.getByText("Not valid JSON")).toBeInTheDocument();
    expect(screen.getByText("not json")).toBeInTheDocument();
  });
});

describe("AgentCompare", () => {
  it("lays N replies side by side with a header line each, a placeholder for a column not run, and host summary rows", () => {
    render(
      <AgentCompare columns={[
        { id: "a", tag: "A", title: "Model A", meta: <span>T=0.7</span>, reply: { content: "Answer A" }, "data-testid": "col-a" },
        { id: "b", tag: "B", title: "Model B", placeholder: "Queued" },
      ]}>
        <p>summary row</p>
      </AgentCompare>,
    );
    expect(within(screen.getByTestId("col-a")).getByText("Answer A")).toBeInTheDocument();
    expect(screen.getByText("Queued")).toBeInTheDocument();
    expect(screen.getByText("T=0.7")).toBeInTheDocument();
    expect(screen.getByText("summary row")).toBeInTheDocument();
  });
});

describe("AgentTimeline approval with a third answer", () => {
  it("shows allow-for-session only when the host handles it, and answers once, always or reject", async () => {
    const { AgentTimeline } = await import("../ai/agent-timeline");
    const block = { kind: "approval" as const, id: "a1", title: "Edit calc.py", verb: "edit", allowLabel: "Allow", denyLabel: "Deny", alwaysLabel: "Allow edits this session", argsText: "-a - b\n+a + b" };
    const onApprove = vi.fn();
    const onApproveAlways = vi.fn();
    const onReject = vi.fn();
    const { rerender } = render(<AgentTimeline blocks={[block]} onApprove={onApprove} onReject={onReject} />);
    expect(screen.queryByRole("button", { name: "Allow edits this session" })).toBeNull();
    rerender(<AgentTimeline blocks={[block]} onApprove={onApprove} onReject={onReject} onApproveAlways={onApproveAlways} />);
    await userEvent.click(screen.getByRole("button", { name: "Allow edits this session" }));
    await userEvent.click(screen.getByRole("button", { name: "Allow" }));
    await userEvent.click(screen.getByRole("button", { name: "Deny" }));
    expect(onApproveAlways).toHaveBeenCalledWith("a1");
    expect(onApprove).toHaveBeenCalledWith("a1");
    expect(onReject).toHaveBeenCalledWith("a1");
  });
});

describe("AgentTimeline approval inside its tool row", () => {
  it("opens the pending row with the diff and three answers, then keeps the decision as a badge on the row", async () => {
    const { AgentTimeline } = await import("../ai/agent-timeline");
    const tool = {
      kind: "tool" as const, id: "tool-1", verb: "Edit", summary: "src/calc.py", status: "running" as const, icon: "write" as const,
      approval: { id: "ap-1", argsText: "- return a - b\n+ return a + b", allowLabel: "Allow", denyLabel: "Deny", alwaysLabel: "Allow edits this session" },
    };
    const onApprove = vi.fn();
    const onApproveAlways = vi.fn();
    const onReject = vi.fn();
    const { rerender } = render(<AgentTimeline blocks={[tool]} onApprove={onApprove} onApproveAlways={onApproveAlways} onReject={onReject} />);
    expect(screen.getByText(/return a \+ b/)).toBeVisible();
    expect(screen.getAllByText("Edit")).toHaveLength(1); // one row, no second block
    await userEvent.click(screen.getByRole("button", { name: "Allow edits this session" }));
    await userEvent.click(screen.getByRole("button", { name: "Deny" }));
    await userEvent.click(screen.getByRole("button", { name: "Allow" }));
    expect(onApproveAlways).toHaveBeenCalledWith("ap-1");
    expect(onReject).toHaveBeenCalledWith("ap-1");
    expect(onApprove).toHaveBeenCalledWith("ap-1");
    rerender(<AgentTimeline blocks={[{ ...tool, status: "done" as const, approval: { ...tool.approval, decision: "approved" as const, decidedLabel: "Allowed" } }]} onApprove={onApprove} />);
    expect(screen.getByText("Allowed")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Deny" })).toBeNull();
  });
});
