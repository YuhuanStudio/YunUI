// What host apps had to work around: each is an optional prop, and without it nothing changes.
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { AgentReply } from "../ai/agent-chat";
import { AgentPlan } from "../ai/agent-plan";
import { AgentTimeline } from "../ai/agent-timeline";
import { ApprovalQuestion, type ApprovalQuestionAnswers, type ApprovalQuestionData } from "../ai/approval-question";
import { ChatComposer, type ChatComposerProps } from "../chat/chat-composer";
import { MessageEditor } from "../chat/message-edit";
import { CodeBlock as ContentCodeBlock } from "../content/code-block";
import { ImageLightbox } from "../content/image-lightbox";
import { ArtifactCard } from "../ai/artifact-card";
import { StreamingText } from "../chat/chat-streaming-text";
import { CodeBlock } from "../patterns/code-block";

describe("AgentTimeline", () => {
  it("draws a file's lines as a diff, the written mark giving way to the drawn one", () => {
    const { container } = render(<AgentTimeline blocks={[{ kind: "tool", id: "t", verb: "Edit", status: "done", defaultOpen: true, files: [{ id: "f", file: "a.ts", additions: 1, deletions: 1, lines: [{ id: "1", text: "- old();", tone: "del" }, { id: "2", text: "+ next();", tone: "add" }, { id: "3", text: "- kept", tone: "context" }] }] }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Show diff for a.ts" }));
    const rows = [...container.querySelectorAll("[data-line-kind]")];
    expect(rows.map((row) => row.getAttribute("data-line-kind"))).toEqual(["remove", "add", "context"]);
    expect(rows.map((row) => row.querySelector("[data-line-content]")!.textContent)).toEqual(["old();", "next();", "- kept"]);
    expect(rows[0]).toHaveTextContent("Removed:");
  });

  it("says a warning and a wait in ToolCall's words, with the time the call took", () => {
    render(<AgentTimeline blocks={[{ kind: "tool", id: "a", verb: "Lint", status: "warning", duration: "3.4s" }, { kind: "tool", id: "b", verb: "Deploy", status: "waiting" }]} />);
    expect(screen.getByText("Done with warnings")).toBeInTheDocument();
    expect(screen.getByText("Waiting for approval")).toBeInTheDocument();
    expect(screen.getByText("3.4s")).toBeInTheDocument();
  });

  it("takes the host's own answers beside the fixed three, with attributes on every button", () => {
    const onAnswer = vi.fn();
    const onReject = vi.fn();
    render(<AgentTimeline onApprove={() => {}} onReject={onReject} onAnswer={onAnswer} blocks={[{ kind: "approval", id: "push", title: "Push", allowLabel: "Allow", denyLabel: "Deny", answers: [{ id: "draft", label: "As draft", attributes: { "data-track": "draft", "aria-description": "Opens a draft" } }], answerAttributes: { deny: { "data-track": "no" } } }]} />);
    const draft = screen.getByRole("button", { name: "As draft" });
    expect(draft).toHaveAttribute("data-track", "draft");
    expect(draft).toHaveAttribute("aria-description", "Opens a draft");
    expect(screen.getByRole("button", { name: "Deny" })).toHaveAttribute("data-track", "no");
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Allow", "As draft", "Deny"]);
    fireEvent.click(draft);
    expect(onAnswer).toHaveBeenCalledWith("push", "draft");
    expect(onReject).not.toHaveBeenCalled();
    expect(draft).toHaveAttribute("aria-current", "true");
    // the number keys follow the drawn order
    fireEvent.keyDown(screen.getByRole("group", { name: "Push" }), { key: "3" });
    expect(onReject).toHaveBeenCalledWith("push");
  });
});

describe("AgentReply tools part", () => {
  it("passes AgentTimeline's own controls through", () => {
    const onToggleRow = vi.fn();
    const onOpenChange = vi.fn();
    render(<AgentReply parts={[{ id: "p", type: "tools", open: true, onOpenChange, onToggleRow, renderContent: (text) => <em data-testid="rendered">{text}</em>, entries: [{ kind: "reasoning", id: "r", label: "Plan", content: "first this" }, { kind: "tool", id: "t", verb: "Read", status: "done" }] }]} />);
    fireEvent.click(screen.getByRole("button", { name: /Plan/ }));
    expect(onToggleRow).toHaveBeenCalledWith("r", true);
    // the host's renderer draws the thought once it is opened
    expect(screen.getByTestId("rendered")).toHaveTextContent("first this");
    fireEvent.click(screen.getByRole("button", { name: /2 steps/ }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

function Composer(props: Partial<ChatComposerProps>) {
  const [value, setValue] = useState("and add a test");
  return <ChatComposer value={value} onChange={setValue} onSend={() => {}} {...props} />;
}

describe("ChatComposer", () => {
  it("sends nothing while a reply runs, unless asked to; Stop stays", () => {
    const onSend = vi.fn();
    const onStop = vi.fn();
    const view = render(<Composer loading onSend={onSend} onStop={onStop} />);
    const box = screen.getByRole("textbox");
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
    view.rerender(<Composer loading sendWhileLoading onSend={onSend} onStop={onStop} />);
    fireEvent.keyDown(box, { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSend).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledOnce();
  });

  it("puts the host's row at the foot of the model menu and closes it on a press there", async () => {
    const all = vi.fn();
    render(<Composer modelItems={[{ id: "a", label: "Alpha" }]} selectedModelId="a" onModelChange={() => {}} modelFooter={<button type="button" onClick={all}>All models…</button>} />);
    fireEvent.click(screen.getByRole("button", { name: /Select a model/ }));
    fireEvent.click(await screen.findByRole("button", { name: "All models…" }));
    expect(all).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("button", { name: "All models…" })).toBeNull());
  });

  it("shows the drop surface when the host says so, and reports its own", () => {
    const onDraggingChange = vi.fn();
    const view = render(<Composer onFiles={() => {}} dragging />);
    expect(screen.getByText("Drop files to attach")).toBeInTheDocument();
    view.rerender(<Composer onFiles={() => {}} onDraggingChange={onDraggingChange} />);
    expect(screen.queryByText("Drop files to attach")).toBeNull();
    fireEvent.dragEnter(screen.getByRole("textbox"), { dataTransfer: { types: ["Files"], files: [] } });
    expect(onDraggingChange).toHaveBeenLastCalledWith(true);
    fireEvent.dragLeave(screen.getByRole("textbox"), { dataTransfer: { types: ["Files"], files: [] } });
    expect(onDraggingChange).toHaveBeenLastCalledWith(false);
  });
});

const questions: ApprovalQuestionData[] = [
  { id: "a", title: "Which", type: "multiple", options: [{ id: "x", label: "X" }, { id: "y", label: "Y", disabled: true }], other: { id: "o", label: "Other" } },
];

function Question(props: { numberKeys?: boolean; keyHints?: boolean }) {
  const [answers, setAnswers] = useState<ApprovalQuestionAnswers>({});
  return <><ApprovalQuestion {...props} questions={questions} activeQuestionId="a" answers={answers} onAnswersChange={setAnswers} footer={<a href="#why">Why this is asked</a>} /><output data-testid="answers">{JSON.stringify(answers)}</output></>;
}

describe("ApprovalQuestion", () => {
  it("leaves the number keys alone unless asked", () => {
    render(<Question />);
    fireEvent.keyDown(screen.getByRole("checkbox", { name: "X" }), { key: "1" });
    expect(screen.getByTestId("answers")).toHaveTextContent("{}");
    expect(screen.getByRole("link", { name: "Why this is asked" })).toBeInTheDocument();
  });

  it("chooses by number, skipping a disabled answer and a field being typed in, and draws the hints", async () => {
    const { container } = render(<Question keyHints />);
    const card = container.querySelector("[data-yunui=approval-question]")!;
    expect([...container.querySelectorAll("kbd")].map((key) => key.textContent)).toEqual(["1", "2", "3"]);
    fireEvent.keyDown(card, { key: "2" });
    expect(screen.getByTestId("answers")).toHaveTextContent("{}");
    fireEvent.keyDown(card, { key: "1" });
    fireEvent.keyDown(card, { key: "3" });
    expect(screen.getByTestId("answers")).toHaveTextContent('{"a":{"optionIds":["x","o"]}}');
    const other = screen.getByRole("textbox");
    await waitFor(() => expect(other).toHaveFocus());
    fireEvent.keyDown(other, { key: "1" });
    expect(screen.getByRole("checkbox", { name: "X" })).toBeChecked();
  });
});

describe("AgentPlan", () => {
  it("wraps the steps that ask to", () => {
    render(<AgentPlan items={[{ id: "a", label: "A long step", note: "A long note", status: "active", wrap: true }, { id: "b", label: "Short", status: "pending" }]} />);
    expect(screen.getByText("A long step")).not.toHaveClass("truncate");
    expect(screen.getByText("A long note")).not.toHaveClass("truncate");
    expect(screen.getByText("Short")).toHaveClass("truncate");
  });
});

describe("code blocks", () => {
  it.each([["patterns", <CodeBlock key="p" code="a()" onCopy={vi.fn()} wrap />], ["content", <ContentCodeBlock key="c" wrap onCopy={vi.fn()}>a()</ContentCodeBlock>]] as const)("%s: reports a copy that succeeded, not one that failed", async (_name, element) => {
    const onCopy = element.props.onCopy as ReturnType<typeof vi.fn>;
    const write = vi.fn().mockRejectedValueOnce(new Error("denied")).mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: write } });
    document.execCommand = () => false;
    render(element);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /copy/i })); });
    expect(onCopy).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /copy/i })); });
    expect(onCopy).toHaveBeenCalledOnce();
  });
});

describe("MessageEditor", () => {
  const type = (value: string) => fireEvent.change(screen.getByRole("textbox"), { target: { value } });

  it("keeps Enter for a new line unless asked, and never submits while composing", () => {
    const onSubmit = vi.fn();
    const view = render(<MessageEditor value="hi" onSubmit={onSubmit} onCancel={() => {}} hint="Enter sends" />);
    type("hi there");
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Enter sends")).toBeInTheDocument();
    view.rerender(<MessageEditor value="hi" onSubmit={onSubmit} onCancel={() => {}} submitOnEnter />);
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter", isComposing: true });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter", keyCode: 229 });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter", shiftKey: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith("hi there");
  });
});

describe("ImageLightbox", () => {
  it("draws a caption, an item's own first", () => {
    const view = render(<ImageLightbox isOpen onClose={() => {}} src="a.png" alt="Alt" caption={<a href="#x">Photo by Lin</a>} />);
    expect(screen.getByRole("link", { name: "Photo by Lin" })).toBeInTheDocument();
    view.rerender(<ImageLightbox isOpen onClose={() => {}} items={[{ src: "a.png", caption: "Its own" }]} caption="Shared" />);
    expect(screen.getByText("Its own")).toBeInTheDocument();
    expect(screen.queryByText("Shared")).toBeNull();
  });
});

describe("long content", () => {
  it("draws the first 200 lines of a change and the rest on request, the counts being the whole file's", () => {
    const lines = Array.from({ length: 500 }, (_, i) => ({ content: `line ${i}`, kind: "add" as const }));
    const { container } = render(<ArtifactCard title="Generated" kind="diff" changes={[{ name: "a.ts", lines }]} />);
    expect(container.querySelectorAll("[data-line-kind]")).toHaveLength(200);
    expect(screen.getByText("+500")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show all 500 lines" }));
    expect(container.querySelectorAll("[data-line-kind]")).toHaveLength(500);
  });

  it("keeps a finished answer as a few nodes, not one element per token", () => {
    const content = Array.from({ length: 300 }, (_, i) => ({ text: `w${i} ` }));
    const { container } = render(<StreamingText content={content} state="complete" />);
    const paragraph = container.querySelector("p")!;
    expect(paragraph.querySelectorAll("span")).toHaveLength(0);
    expect(paragraph).toHaveTextContent("w0 w1 w2");
    expect(paragraph).toHaveTextContent("w299");
  });
});
