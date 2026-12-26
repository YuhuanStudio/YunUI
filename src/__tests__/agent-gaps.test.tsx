import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentAvatar } from "../ai/agent-avatar";
import { AgentPlan, type AgentPlanItem } from "../ai/agent-plan";
import { AgentTimeline } from "../ai/agent-timeline";
import { ApprovalQuestion, type ApprovalQuestionAnswers } from "../ai/approval-question";
import { ConnectRequest } from "../ai/connect-request";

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
