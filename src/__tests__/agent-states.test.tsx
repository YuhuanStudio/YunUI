import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentJobCard } from "../ai/agent-job-card";
import { AgentTimeline } from "../ai/agent-timeline";
import { ApprovalQuestion, type ApprovalQuestionData } from "../ai/approval-question";
import { ToolCall, ToolCallGroup } from "../ai/tool-call";

const request = { kind: "approval" as const, id: "a", title: "Run the tests", allowLabel: "Allow", denyLabel: "Deny" };

describe("approval requests", () => {
    it("takes number keys from inside the request, but not from a field", () => {
        const onApprove = vi.fn();
        const onReject = vi.fn();
        render(<AgentTimeline blocks={[{ ...request, queue: { current: 1, total: 3 }, content: <input aria-label="Reason" /> }]} onApprove={onApprove} onReject={onReject} />);
        expect(screen.getByText("1 of 3")).toBeInTheDocument();
        fireEvent.keyDown(screen.getByRole("textbox"), { key: "1" });
        expect(onApprove).not.toHaveBeenCalled();
        fireEvent.keyDown(screen.getByRole("group", { name: "Run the tests" }), { key: "2" });
        expect(onReject).toHaveBeenCalledWith("a");
        expect(screen.getByRole("button", { name: "Deny" })).toHaveAttribute("aria-current", "true");
    });

    it("says an expired one lapsed and offers to ask again", () => {
        const onAskAgain = vi.fn();
        render(<AgentTimeline blocks={[{ ...request, decision: "expired", askedAt: "2:41 PM" }]} onAskAgain={onAskAgain} />);
        expect(screen.getByText("Expired · nobody answered in time · Asked 2:41 PM")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Allow" })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Ask again" }));
        expect(onAskAgain).toHaveBeenCalledWith("a");
    });
});

describe("added states", () => {
    it("shows a paused task", () => {
        render(<AgentTimeline blocks={[{ kind: "task", id: "t", label: "Index", status: "paused" }]} />);
        expect(screen.getByText("Paused")).toBeInTheDocument();
    });

    it("says a call finished with warnings, in the row and the group", () => {
        render(<ToolCallGroup defaultOpen><ToolCall title="Ran the linter" status="warning" reason="Exit code 1" /></ToolCallGroup>);
        expect(screen.getByText("Done with warnings")).toHaveClass("text-soft");
        expect(screen.getByText("1 warning")).toBeInTheDocument();
    });

    it("holds Stop while a job is stopping", () => {
        render(<AgentJobCard title="Summary" status="stopping" onCancel={() => {}} onPause={() => {}} />);
        expect(screen.getByRole("button", { name: "Stop" })).toBeDisabled();
        expect(screen.queryByRole("button", { name: "Pause" })).toBeNull();
        expect(screen.getAllByText("Stopping…").length).toBeGreaterThan(0);
    });
});

describe("ApprovalQuestion additions", () => {
    const questions: ApprovalQuestionData[] = [
        { id: "a", title: "First", type: "single", options: [{ id: "x", label: "X" }], notes: true },
        { id: "b", title: "Second", type: "single", options: [{ id: "y", label: "Y" }], required: false },
    ];

    it("jumps by page mark, keeps notes and can send from any question", () => {
        const onActive = vi.fn();
        const onAnswers = vi.fn();
        const onSubmit = vi.fn();
        render(<ApprovalQuestion questions={questions} activeQuestionId="a" answers={{ a: { optionIds: ["x"] } }} onAnswersChange={onAnswers} onActiveQuestionChange={onActive} onSubmit={onSubmit} pageMarks canSubmitAnytime />);
        fireEvent.click(screen.getByRole("button", { name: "Question 2: Second" }));
        expect(onActive).toHaveBeenCalledWith("b");
        fireEvent.change(screen.getByRole("textbox", { name: /Notes/ }), { target: { value: "soon" } });
        expect(onAnswers).toHaveBeenCalledWith({ a: { optionIds: ["x"], notes: "soon" } });
        fireEvent.click(screen.getByRole("button", { name: "Submit answers" }));
        expect(onSubmit).toHaveBeenCalled();
    });
});
