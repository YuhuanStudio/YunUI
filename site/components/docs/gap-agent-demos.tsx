"use client";

/** Live examples for the proposed plan and the lapsed requests. */
import { useEffect, useState } from "react";
import {
  AgentAvatar,
  AgentPlan,
  AgentTimeline,
  ApprovalQuestion,
  type AgentPlanItem,
  type AgentPlanRunStatus,
  type ApprovalQuestionAnswers,
} from "yunui/ai";
import { Badge, Button, Segmented } from "yunui";

const column = "flex w-full max-w-lg flex-col gap-3";

const PROPOSAL: AgentPlanItem[] = [
  { id: "read", label: "Read last quarter's tickets", status: "pending" },
  { id: "group", label: "Group them by cause", status: "pending" },
  { id: "draft", label: "Draft the report", status: "pending" },
  { id: "send", label: "Send it to the team", status: "pending" },
];
const RESULTS: Record<string, string> = { read: "1,284", group: "6 groups", draft: "4 pages", send: "Sent" };
const ASKS: Record<string, string> = { send: "Send the report to all 12 people on the team?" };

/** The demo plays the host: it owns the steps and moves them on; the component starts no clock. */
export function AgentPlanProposalDemo() {
  const [items, setItems] = useState(PROPOSAL);
  const [status, setStatus] = useState<AgentPlanRunStatus>("proposed");
  const patch = (id: string, next: Partial<AgentPlanItem>) => setItems((all) => all.map((item) => (item.id === id ? { ...item, ...next } : item)));
  const reset = () => setItems((all) => all.map((item) => ({ id: item.id, label: item.label, status: "pending" as const })));

  useEffect(() => {
    if (status !== "running") return;
    const current = items.find((item) => item.status === "active");
    const timer = setTimeout(() => {
      if (current) patch(current.id, { status: "done", result: RESULTS[current.id] ?? "Done" });
      const next = items.find((item) => item.status === "pending");
      if (!next) return setStatus("done");
      if (ASKS[next.id]) {
        patch(next.id, { status: "waiting", ask: ASKS[next.id] });
        setStatus("waiting");
      } else patch(next.id, { status: "active" });
    }, current ? 1400 : 100);
    return () => clearTimeout(timer);
  }, [items, status]);

  return (
    <div className={`${column} min-h-60`}>
      <AgentPlan
        items={items}
        status={status}
        collapseWhenDone={false}
        onItemsChange={setItems}
        onRun={() => setStatus("running")}
        onRunAgain={() => { reset(); setStatus("running"); }}
        onStop={() => {
          setItems((all) => all.map((item) => (item.status === "active" || item.status === "waiting" ? { ...item, status: "pending" } : item)));
          setStatus("stopped");
        }}
        onApprove={(id) => { patch(id, { status: "active" }); setStatus("running"); }}
        onSkip={(id) => { patch(id, { status: "skipped" }); setStatus("running"); }}
      />
    </div>
  );
}

export function LapsedRequestsDemo() {
  const [decision, setDecision] = useState<"expired" | "timedout" | "failed" | undefined>("expired");
  return (
    <div className={`${column} min-h-56`}>
      <Segmented
        aria-label="State"
        className="self-start"
        value={decision ?? "waiting"}
        onChange={(next: string) => setDecision(next === "waiting" ? undefined : (next as "expired"))}
        options={[{ value: "waiting", label: "Waiting" }, { value: "expired", label: "Expired" }, { value: "timedout", label: "Timed out" }, { value: "failed", label: "Failed" }]}
      />
      <AgentTimeline
        defaultOpen
        blocks={[{ kind: "approval", id: "send", title: "Send the report to the team", allowLabel: "Send", denyLabel: "Don't send", askedAt: "2:41 PM", expiresIn: "Expires in 0:45", decision }]}
        onApprove={() => setDecision("failed")}
        onReject={() => setDecision("expired")}
        onAskAgain={() => setDecision(undefined)}
      />
    </div>
  );
}

export function ToolRowOptionsDemo() {
  const [decision, setDecision] = useState<"approved" | "rejected">();
  return (
    <div className={`${column} min-h-56`}>
      <AgentTimeline
        defaultOpen
        blocks={[
          { kind: "tool", id: "read", verb: "Read", summary: "12 files", status: "done", statusText: "From cache", duration: "0.2s" },
          { kind: "tool", id: "edit", verb: "Edit", summary: "src/export/nightly.ts", status: "done", tags: <Badge variant="outline">draft</Badge>, additions: 42, deletions: 7, duration: "1.4s", expandable: true },
          { kind: "tool", id: "test", verb: "Run tests", status: "pending", statusText: "Behind 2 others" },
          { kind: "tool", id: "push", verb: "Push", summary: "main", status: "waiting", approval: { allowLabel: "Allow", denyLabel: "Deny", decision, keyHints: { allow: "⏎", deny: "Esc" } } },
        ]}
        onApprove={() => setDecision("approved")}
        onReject={() => setDecision("rejected")}
      />
    </div>
  );
}

export function AgentPlanLongDemo() {
  const items: AgentPlanItem[] = Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, label: `Check region ${i + 1} and write down what differs`, status: i < 7 ? "done" : i === 7 ? "active" : "pending" }));
  return (
    <div className={column}>
      <AgentPlan items={items} status="running" maxHeight={192} onStop={() => {}} />
    </div>
  );
}

export function AgentAvatarColorDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {(["#7c3aed", "#0f766e", "#b45309", "#be123c"] as const).map((color, i) => (
        <AgentAvatar key={color} seed={`agent-${i}`} size={36} color={color} state={i === 0 ? "working" : i === 3 ? "waiting" : "idle"} />
      ))}
    </div>
  );
}

export function ApprovalOtherDemo() {
  const [answers, setAnswers] = useState<ApprovalQuestionAnswers>({});
  const [sent, setSent] = useState(false);
  return (
    <div className={`${column} max-w-md`}>
      <ApprovalQuestion
        questions={[{ id: "where", title: "Where should the report go?", type: "single", options: [{ id: "mail", label: "Email" }, { id: "chat", label: "Team chat" }], other: { id: "other", label: "Somewhere else" }, notes: true }]}
        activeQuestionId="where"
        answers={answers}
        onAnswersChange={(next) => { setSent(false); setAnswers(next); }}
        onSubmit={() => setSent(true)}
        disabled={sent}
      />
      <Button size="sm" variant="ghost" className="self-start" onClick={() => { setSent(false); setAnswers({}); }}>Reset</Button>
    </div>
  );
}
