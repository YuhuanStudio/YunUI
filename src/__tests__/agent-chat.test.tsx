import { fireEvent, render, screen, within } from "@testing-library/react";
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
    expect(screen.getByText("1 tool calls")).toBeInTheDocument();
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
