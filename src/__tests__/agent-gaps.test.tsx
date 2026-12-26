import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentAvatar } from "../ai/agent-avatar";
import { AgentPlan, type AgentPlanItem } from "../ai/agent-plan";
import { AgentTimeline } from "../ai/agent-timeline";
import { ApprovalQuestion, type ApprovalQuestionAnswers } from "../ai/approval-question";
import { AutomationSentence, type AutomationPart, type AutomationRule } from "../ai/automation-sentence";
import { ConnectRequest } from "../ai/connect-request";
import { RecommendationCard } from "../ai/recommendation-card";

const STEPS: AgentPlanItem[] = [
  { id: "a", label: "Read", status: "pending" },
  { id: "b", label: "Fix", status: "pending" },
];

function Plan({ initial = STEPS, onRun = () => {}, spy }: { initial?: AgentPlanItem[]; onRun?: () => void; spy?: (items: AgentPlanItem[]) => void }) {
  const [items, setItems] = React.useState(initial);
  return <AgentPlan status="proposed" items={items} onRun={onRun} onItemsChange={(next) => { spy?.(next); setItems(next); }} />;
}

const field = (n: number) => screen.getByRole("textbox", { name: `Step ${n}` });

describe("AgentPlan, proposed", () => {
  const edit = async () => {
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Edit" }));
      await import("../ai/agent-plan-editor");
    });
    await screen.findByRole("textbox", { name: "Step 1" });
  };

  it("draws no Skip where there is no way to skip", () => {
    render(<AgentPlan status="waiting" items={[{ id: "s", label: "Send", status: "waiting" }]} onApprove={() => {}} />);
    expect(screen.getByRole("button", { name: "Approve" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Skip" })).toBeNull();
  });

  it("offers to run, and edits in place", async () => {
    const run = vi.fn();
    const spy = vi.fn();
    render(<Plan onRun={run} spy={spy} />);
    expect(screen.getByText("2 steps")).toBeInTheDocument();
    await edit();
    expect(field(1)).toHaveFocus();
    fireEvent.change(field(1), { target: { value: "Read it" } });
    fireEvent.keyDown(field(1), { key: "Enter" });
    expect(field(2)).toHaveFocus();
    expect(field(2)).toHaveValue("");
    fireEvent.keyDown(field(2), { key: "Backspace" });
    expect(screen.getAllByRole("textbox")).toHaveLength(2);
    expect(field(1)).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Add step" }));
    fireEvent.keyDown(field(3), { key: "Escape" });
    expect(screen.queryByRole("textbox")).toBeNull();
    // the empty step went with the editing
    expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ label: "Read it" }), expect.objectContaining({ label: "Fix" })]);
    fireEvent.click(screen.getByRole("button", { name: "Run plan" }));
    expect(run).toHaveBeenCalledOnce();
  });

  it("keeps Enter for the input method while it composes", async () => {
    render(<Plan />);
    await edit();
    fireEvent.keyDown(field(1), { key: "Enter", keyCode: 229 });
    expect(screen.getAllByRole("textbox")).toHaveLength(2);
  });

  it("reorders by keyboard", async () => {
    const spy = vi.fn();
    render(<Plan spy={spy} />);
    await edit();
    const grip = screen.getByRole("button", { name: "Move step 1" });
    fireEvent.keyDown(grip, { key: " " });
    fireEvent.keyDown(window, { key: "ArrowDown" });
    fireEvent.keyDown(window, { key: " " });
    expect(spy.mock.lastCall![0].map((item: AgentPlanItem) => item.id)).toEqual(["b", "a"]);
  });

  it("asks in the step that waits, and runs again when stopped", () => {
    const approve = vi.fn();
    const skip = vi.fn();
    const again = vi.fn();
    const items: AgentPlanItem[] = [{ id: "send", label: "Send", status: "waiting", ask: "Send it to everyone?" }];
    const { rerender } = render(<AgentPlan status="waiting" items={items} onApprove={approve} onSkip={skip} onStop={() => {}} />);
    expect(screen.getByText("Send it to everyone?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(approve).toHaveBeenCalledWith("send");
    expect(skip).toHaveBeenCalledWith("send");
    rerender(<AgentPlan status="stopped" items={[{ id: "send", label: "Send", status: "skipped" }]} onRunAgain={again} />);
    fireEvent.click(screen.getByRole("button", { name: "Run again" }));
    expect(again).toHaveBeenCalledOnce();
  });
});

const RULES: AutomationRule[] = [
  { id: "trigger", label: "Trigger", prompt: "When ", missing: "Say when", options: [{ value: "form", label: "a form is sent" }, { value: "file", label: "a file changes" }] },
  { id: "action", label: "Action", prompt: ", then ", missing: "Say what should happen", options: [{ value: "sum", label: "write a summary" }] },
];
const RULES_ZH: AutomationRule[] = [{ id: "zh", label: "动作", required: false, options: [{ value: "sum", label: "整理成摘要" }] }];

function Sentence({ spy, start = [], rules = RULES }: { spy?: (parts: AutomationPart[]) => void; start?: AutomationPart[]; rules?: AutomationRule[] }) {
  return <AutomationSentence rules={rules} defaultParts={start} onPartsChange={spy} enabled={false} onEnabledChange={() => {}} />;
}
const words = () => screen.getByRole<HTMLElement>("combobox", { name: "Automation sentence" });
const focus = () => act(() => words().focus());
/** jsdom edits no text of its own: the words are put there and the input event sent. */
const type = (typed: string) => {
  focus();
  words().textContent = typed;
  const range = document.createRange();
  range.selectNodeContents(words());
  range.collapse(false);
  document.getSelection()!.removeAllRanges();
  document.getSelection()!.addRange(range);
  fireEvent.input(words());
};

describe("AutomationSentence, written", () => {
  it("leads on, so that Tab by Tab writes the whole rule, and only then offers the switch", () => {
    const spy = vi.fn();
    const { container } = render(<Sentence spy={spy} />);
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.getByText("Say when")).toBeInTheDocument();
    focus();
    expect(container.querySelector("[data-ghost]")).toHaveTextContent("When a form is sent");
    fireEvent.keyDown(words(), { key: "Tab" });
    expect(screen.getByText("Say what should happen")).toBeInTheDocument();
    expect(container.querySelector("[data-ghost]")).toHaveTextContent(", then write a summary", { normalizeWhitespace: false });
    fireEvent.keyDown(words(), { key: "Tab" });
    expect(spy).toHaveBeenLastCalledWith(["When ", expect.objectContaining({ id: "trigger" }), ", then ", expect.objectContaining({ id: "action" }), ""]);
    expect(screen.getByRole("switch")).not.toBeChecked();
    // nothing left to offer: Tab leaves, Enter sets the full stop and leaves
    expect(fireEvent.keyDown(words(), { key: "Tab" })).toBe(true);
    fireEvent.keyDown(words(), { key: "Enter" });
    expect(spy).toHaveBeenLastCalledWith(["When ", expect.anything(), ", then ", expect.anything(), "."]);
    expect(words()).not.toHaveFocus();
  });

  it("completes what was begun, from a list headed by its kind", () => {
    const spy = vi.fn();
    render(<Sentence spy={spy} />);
    type("When a f");
    expect(screen.getByRole("listbox", { name: "Trigger" })).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(2);
    fireEvent.keyDown(words(), { key: "ArrowDown" });
    fireEvent.keyDown(words(), { key: "Enter" });
    expect(spy).toHaveBeenLastCalledWith(["When ", expect.objectContaining({ value: "file" }), ""]);
    expect(screen.getByRole("button", { name: "Trigger: a file changes" })).toHaveTextContent("a file changes");
  });

  it("leaves Tab alone after Escape", () => {
    render(<Sentence />);
    type("When a f");
    fireEvent.keyDown(words(), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(fireEvent.keyDown(words(), { key: "Tab" })).toBe(true);
  });

  it("completes nothing while an input method composes, then Chinese without spaces", () => {
    const spy = vi.fn();
    render(<Sentence spy={spy} rules={RULES_ZH} />);
    focus();
    fireEvent.compositionStart(words());
    type("然后整理");
    expect(screen.queryByRole("option")).toBeNull();
    expect(fireEvent.keyDown(words(), { key: "Tab" })).toBe(true);
    fireEvent.compositionEnd(words());
    expect(screen.getByRole("option", { name: /整理成摘要/ })).toBeInTheDocument();
    fireEvent.keyDown(words(), { key: "ArrowRight" });
    expect(spy).toHaveBeenLastCalledWith(["然后", expect.objectContaining({ value: "sum" }), ""]);
  });

  it("takes the ghost by a press", () => {
    const spy = vi.fn();
    const { container } = render(<Sentence spy={spy} rules={RULES_ZH} />);
    type("整理");
    fireEvent.pointerDown(container.querySelector("[data-ghost]")!);
    expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ value: "sum" }), ""]);
  });

  it("picks a value up and removes it with the keyboard", () => {
    const spy = vi.fn();
    render(<Sentence spy={spy} start={["When ", { id: "trigger", label: "Trigger", value: "form", options: RULES[0].options }, ""]} />);
    focus();
    fireEvent.keyDown(words(), { key: "Backspace" });
    const value = screen.getByRole("button", { name: /^Trigger:/ });
    expect(value).toHaveFocus();
    fireEvent.keyDown(value, { key: "Backspace" });
    expect(spy).toHaveBeenLastCalledWith(["When "]);
    expect(words()).toHaveFocus();
    expect(words()).toHaveTextContent("When ", { normalizeWhitespace: false });
  });

  it("chooses a time from its words", () => {
    const change = vi.fn();
    render(<AutomationSentence parts={["At ", { id: "time", kind: "time", label: "Time", value: "09:00" }]} onChange={change} />);
    fireEvent.click(screen.getByRole("button", { name: "Time: 09:00" }));
    fireEvent.click(screen.getByRole("option", { name: "10:30" }));
    expect(change).toHaveBeenCalledWith("time", "10:30");
  });
});

describe("RecommendationCard", () => {
  const options = [
    { id: "a", title: "Raise the limit", confidence: "high" as const },
    { id: "b", title: "Add a second queue", confidence: "low" as const },
  ];
  it("says its confidence after the reason, settles to done, and takes another option from its line", () => {
    const accept = vi.fn();
    const { container } = render(<RecommendationCard options={options} onAccept={accept} />);
    expect(container.querySelector("[data-option=a] [data-confidence]")).toHaveTextContent("High confidence.");
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    expect(accept).toHaveBeenCalledWith("a");
    fireEvent.click(screen.getByRole("button", { name: "Accepted" }));
    expect(accept).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Add a second queue" }));
    expect(screen.getByRole("button", { name: "Accept" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Raise the limit" })).toBeInTheDocument();
  });
});

describe("lapsed requests", () => {
  it.each([["expired", "Ask again"], ["timedout", "Resume"], ["failed", "Retry"]] as const)("%s offers one way on", (decision, name) => {
    const on = vi.fn();
    render(<AgentTimeline blocks={[{ kind: "approval", id: "p", title: "Publish", allowLabel: "Allow", denyLabel: "Deny", decision }]} onAskAgain={on} defaultOpen />);
    fireEvent.click(screen.getByRole("button", { name }));
    expect(on).toHaveBeenCalledWith("p");
    expect(screen.queryByRole("button", { name: "Allow" })).toBeNull();
  });
  it("says how long a request still waits", () => {
    render(<AgentTimeline blocks={[{ kind: "approval", id: "p", title: "Publish", allowLabel: "Allow", denyLabel: "Deny", expiresIn: "Expires in 0:12" }]} />);
    expect(screen.getByText("Expires in 0:12")).toBeInTheDocument();
  });
  it("keeps a question's answers and offers to ask again", () => {
    const on = vi.fn();
    render(<ApprovalQuestion questions={[{ id: "q", title: "Which?", type: "single", options: [{ id: "x", label: "X" }] }]} activeQuestionId="q" answers={{}} onAnswersChange={() => {}} lapsed="timedout" onAskAgain={on} />);
    expect(screen.getByRole("radio")).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    expect(on).toHaveBeenCalledOnce();
  });
  it("shows whose suggestions are folded away", () => {
    render(<ConnectRequest defaultOpen={false} requests={[{ id: "a", title: "A", service: "A", icon: <i data-testid="mark-a" /> }, { id: "b", title: "B", service: "B", icon: <i data-testid="mark-b" /> }]} />);
    expect(screen.getByTestId("mark-a")).toBeInTheDocument();
    expect(screen.getByTestId("mark-b")).toBeInTheDocument();
  });
});

describe("what hosts asked for", () => {
  function Questions({ onSubmit }: { onSubmit: () => void }) {
    const [answers, setAnswers] = React.useState<ApprovalQuestionAnswers>({});
    return <ApprovalQuestion questions={[{ id: "q", title: "Which?", type: "single", options: [{ id: "x", label: "X" }], other: { id: "o", label: "Other" } }]} activeQuestionId="q" answers={answers} onAnswersChange={setAnswers} onSubmit={onSubmit} />;
  }

  it("focuses the field of Other, and sends from it with Enter or Cmd+Enter but not while composing", () => {
    const submit = vi.fn();
    render(<Questions onSubmit={submit} />);
    fireEvent.click(screen.getByRole("radio", { name: "Other" }));
    const field = screen.getByRole("textbox");
    expect(field).toHaveFocus();
    fireEvent.change(field, { target: { value: "mine" } });
    fireEvent.keyDown(field, { key: "Enter", keyCode: 229 });
    fireEvent.keyDown(field, { key: "Enter", metaKey: true, isComposing: true });
    expect(submit).not.toHaveBeenCalled();
    fireEvent.keyDown(field, { key: "Enter" });
    fireEvent.keyDown(field, { key: "Enter", ctrlKey: true });
    expect(submit).toHaveBeenCalledTimes(2);
  });

  const row = { kind: "tool" as const, id: "t", verb: "Edit", status: "done" as const };

  it("opens a row whose content is shown elsewhere, or keeps one shut", () => {
    const toggle = vi.fn();
    const { rerender } = render(<AgentTimeline defaultOpen blocks={[{ ...row, expandable: true }]} onToggleRow={toggle} />);
    fireEvent.click(screen.getByRole("button", { name: /Edit/ }));
    expect(toggle).toHaveBeenCalledWith("t", true);
    rerender(<AgentTimeline defaultOpen blocks={[{ ...row, output: "hidden", expandable: false }]} />);
    expect(screen.getByRole("button", { name: /Edit/ })).toBeDisabled();
    expect(screen.queryByText("hidden")).toBeNull();
  });

  it("shows a pending row, a row's own status words, tags and line counts", () => {
    const { container } = render(
      <AgentTimeline
        defaultOpen
        blocks={[
          { ...row, id: "a", status: "pending", statusText: "Behind 2 others" },
          { ...row, id: "b", statusText: "Saved as a draft", tags: <span>docs</span>, additions: 12, deletions: 3, duration: "2s" },
        ]}
      />,
    );
    expect(screen.getByText("Behind 2 others")).toBeInTheDocument();
    expect(screen.getByText("Saved as a draft")).toBeInTheDocument();
    expect(screen.getByText("docs")).toBeInTheDocument();
    expect(container.querySelector("[data-line-counts]")).toHaveTextContent("+12−3");
  });

  it("takes an answer out of the Tab order and draws the host's key hint", () => {
    render(<AgentTimeline defaultOpen blocks={[{ kind: "approval", id: "p", title: "Run", allowLabel: "Allow", denyLabel: "Deny", keyHints: { allow: "⏎" }, answerAttributes: { deny: { tabIndex: -1, "aria-keyshortcuts": "Escape" } } }]} onApprove={() => {}} onReject={() => {}} />);
    expect(screen.getByRole("button", { name: "Allow" })).toHaveTextContent("⏎");
    const deny = screen.getByRole("button", { name: "Deny" });
    expect(deny).toHaveAttribute("tabindex", "-1");
    expect(deny).toHaveAttribute("aria-keyshortcuts", "Escape");
    expect(deny.querySelector("kbd")).toBeNull();
  });

  it("scrolls the steps of a plan under its header", () => {
    render(<AgentPlan items={STEPS} maxHeight={120} />);
    const list = screen.getByRole("list", { name: "Plan" });
    expect(list).toHaveStyle({ maxHeight: "120px" });
    expect(list).toHaveAttribute("tabindex", "0");
    expect(list).not.toContainElement(screen.getByRole("button", { name: /Plan/ }));
  });

  it("draws an agent's mark in the host's colour", () => {
    const { container } = render(<AgentAvatar seed="ops" tone="color" color="rgb(1, 2, 3)" />);
    expect(container.querySelector<HTMLElement>("[data-yunui=agent-avatar]")!.style.color).toBe("rgb(1, 2, 3)");
  });
});
