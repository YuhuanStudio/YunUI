import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApprovalQuestion, type ApprovalQuestionAnswers, type ApprovalQuestionData } from "../ai/approval-question";
import { AgentTimeline } from "../ai/agent-timeline";

const questions: ApprovalQuestionData[] = [
  { id: "a", title: "First", type: "single", options: [{ id: "x", label: "X" }, { id: "y", label: "Y" }] },
  { id: "b", title: "Second", type: "single", options: [{ id: "z", label: "Z" }] },
];

function Host({ onSubmit }: { onSubmit: () => void }) {
  const [active, setActive] = useState("a");
  const [answers, setAnswers] = useState<ApprovalQuestionAnswers>({});
  return <ApprovalQuestion questions={questions} activeQuestionId={active} onActiveQuestionChange={setActive} answers={answers} onAnswersChange={setAnswers} onSubmit={onSubmit} />;
}

describe("ApprovalQuestion single choice", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("goes on after a press, Back returns to the choice, and the last one is never sent by itself", () => {
    const onSubmit = vi.fn();
    render(<Host onSubmit={onSubmit} />);
    // nothing that cannot be used is drawn
    for (const name of ["Back", "Skip", "Next"]) expect(screen.queryByRole("button", { name })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "X" }));
    expect(screen.getByRole("heading", { name: "First" })).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(400));
    expect(screen.getByRole("heading", { name: "Second" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Z" }));
    act(() => void vi.advanceTimersByTime(1000));
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("radio", { name: "X" })).toBeChecked();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
  });
});

describe("a call that waits for the person", () => {
  it("cannot be folded away, neither its row nor the run around it", () => {
    render(<AgentTimeline defaultOpen={false} blocks={[
      { kind: "reasoning", id: "r", label: "Planned", content: "…" },
      { kind: "tool", id: "t", verb: "Run command", status: "running", open: false, approval: { allowLabel: "Allow", denyLabel: "Deny" } },
    ]} onApprove={() => {}} onReject={() => {}} />);
    expect(screen.getByRole("button", { name: "Allow" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Run command/ })).toBeNull();
    expect(screen.getByRole("button", { name: /2 steps/ })).toBeDisabled();
  });
});
