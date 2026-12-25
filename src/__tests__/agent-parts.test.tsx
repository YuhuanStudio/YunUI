import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentChat, AgentReply, type AgentReplyPart } from "../ai/agent-chat";
import { AgentJobCard } from "../ai/agent-job-card";
import { AgentPlan } from "../ai/agent-plan";
import { ArtifactCard, ArtifactKindTile, type ArtifactKind } from "../ai/artifact-card";
import { QuizCard as ViaOldPath } from "../ai/quiz-card";
import { QuizCard } from "../ai/learning/quiz-card";

const tool = { kind: "tool" as const, id: "t", verb: "Run", summary: "tests", status: "done" as const };

describe("AgentReply parts", () => {
  it("draws words and work in order, spaced by turn, with actions last", () => {
    const parts: AgentReplyPart[] = [
      { id: "a", type: "text", content: "First I look." },
      { id: "b", type: "tools", entries: [tool] },
      { id: "c", type: "artifact", title: "change.ts", kind: "diff" },
      { id: "d", type: "text", content: "Then I say more." },
      { id: "e", type: "node", node: <p>host drawn</p> },
      { id: "f", type: "text", content: "" },
    ];
    const { container } = render(<AgentReply parts={parts} content="not drawn" actions={<button type="button">Copy</button>} />);
    const drawn = [...container.querySelectorAll("[data-part]")];
    expect(drawn.map((el) => el.getAttribute("data-part"))).toEqual(["text", "tools", "artifact", "text", "node"]);
    expect(drawn.map((el) => el.className.match(/mt-\d/)?.[0] ?? "")).toEqual(["", "mt-4", "mt-2", "mt-4", "mt-4"]);
    expect(screen.queryByText("not drawn")).toBeNull();
    expect(drawn[4].compareDocumentPosition(screen.getByRole("button", { name: "Copy" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("redraws only the part that changed", () => {
    const renderContent = vi.fn((text: string) => <p>{text}</p>);
    const first: AgentReplyPart = { id: "a", type: "text", content: "Settled." };
    const { rerender } = render(<AgentReply parts={[first, { id: "b", type: "text", content: "One" }]} renderContent={renderContent} />);
    renderContent.mockClear();
    rerender(<AgentReply parts={[{ ...first }, { id: "b", type: "text", content: "One two" }]} renderContent={renderContent} />);
    expect(renderContent).toHaveBeenCalled();
    expect(renderContent.mock.calls.filter(([text]) => text !== "One two")).toEqual([]);
  });

  it("sends a part's approval to the latest handler", () => {
    const old = vi.fn();
    const latest = vi.fn();
    const parts: AgentReplyPart[] = [{ id: "a", type: "tools", entries: [{ kind: "approval", id: "push", title: "Push", allowLabel: "Allow", denyLabel: "Deny" }] }];
    const { rerender } = render(<AgentReply parts={parts} onApprove={old} />);
    rerender(<AgentReply parts={parts} onApprove={latest} />);
    fireEvent.click(screen.getByRole("button", { name: "Allow" }));
    expect(latest).toHaveBeenCalledWith("push");
    expect(old).not.toHaveBeenCalled();
  });

  it("shows the host's empty text for a finished reply with no parts", () => {
    render(<AgentReply parts={[]} emptyText="Nothing came back" />);
    expect(screen.getByText("Nothing came back")).toBeInTheDocument();
  });

  it("lets each row of a thread have its own avatar", () => {
    render(<AgentChat composer={{ value: "", onChange: () => {}, onSend: () => {} }} assistantAvatar={<span>default-mark</span>} messages={[
      { id: "1", role: "assistant", name: "Planner", avatar: <span>planner-mark</span>, content: "a" },
      { id: "2", role: "assistant", name: "Coder", content: "b" },
    ]} />);
    expect(screen.getByText("planner-mark")).toBeInTheDocument();
    expect(screen.getByText("default-mark")).toBeInTheDocument();
  });
});

describe("AgentPlan", () => {
  const items = [
    { id: "1", label: "Read", status: "done" as const },
    { id: "2", label: "Fix", status: "active" as const, note: "two files" },
    { id: "3", label: "Ship", status: "pending" as const },
  ];
  it("counts what is done, marks the live item with the breathing line, and folds", () => {
    const { container } = render(<AgentPlan items={items} />);
    const trigger = screen.getByRole("button", { name: /Plan 1 of 3/ });
    expect(screen.getByText("two files")).toBeVisible();
    expect(container.querySelector("[aria-current=step] .nav-state-indicator[data-running]")).not.toBeNull();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Fix")).not.toBeVisible();
  });
});

describe("AgentJobCard held states and sub-jobs", () => {
  it("says it needs the person and can still be stopped", () => {
    render(<AgentJobCard title="Run" status="waiting" onCancel={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("Needs you");
    expect(screen.getByRole("button", { name: "Stop" })).toBeInTheDocument();
  });
  it("pauses and resumes, and lists sub-jobs as rows", () => {
    const pause = vi.fn();
    const resume = vi.fn();
    const open = vi.fn();
    const jobs = [{ id: "a", title: "Searcher", status: "running" as const, onOpen: open, children: [{ id: "b", title: "Reader", status: "queued" as const }] }];
    const { rerender, container } = render(<AgentJobCard title="Run" status="running" onPause={pause} onResume={resume}>{jobs}</AgentJobCard>);
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    fireEvent.click(screen.getByRole("button", { name: /Searcher/ }));
    expect(pause).toHaveBeenCalledOnce();
    expect(open).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "1 sub-task" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Reader")).toBeInTheDocument();
    expect(container.querySelectorAll('[data-yunui="agent-job-card"]')).toHaveLength(1);
    rerender(<AgentJobCard title="Run" status="paused" onPause={pause} onResume={resume}>{jobs}</AgentJobCard>);
    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    expect(resume).toHaveBeenCalledOnce();
  });
});

describe("ArtifactCard", () => {
  it("has a mark for every kind, and the document mark for one it does not know", () => {
    const mark = (kind: ArtifactKind) => render(<ArtifactKindTile kind={kind} />).container.querySelector("svg")!.getAttribute("class");
    const document = mark("document");
    for (const kind of ["code", "image", "video", "audio", "data", "chart", "web", "file", "diff", "source", "note", "pack", "quiz"] as const) expect(mark(kind)).not.toBe(document);
    expect(mark("constructor" as ArtifactKind)).toBe(document);
  });
  it("shows a preview in a card and not in a row", () => {
    const { rerender } = render(<ArtifactCard title="a.ts" preview={<span>first lines</span>} />);
    expect(screen.getByText("first lines")).toBeInTheDocument();
    rerender(<ArtifactCard title="a.ts" variant="row" preview={<span>first lines</span>} />);
    expect(screen.queryByText("first lines")).toBeNull();
  });
});

describe("learning components", () => {
  it("are still exported from their old place", () => {
    expect(ViaOldPath).toBe(QuizCard);
  });
});
