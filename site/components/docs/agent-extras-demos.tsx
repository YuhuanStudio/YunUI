"use client";

/** Live examples for the connection, avatar, automation and credential pages, and the added agent states. */
import { useEffect, useRef, useState } from "react";
import { Cloud, Clock3, Database, Mail, Zap } from "lucide-react";
import {
  AgentAvatar,
  AgentJobCard,
  AgentPlan,
  AgentTimeline,
  ApprovalQuestion,
  AutomationSentence,
  ConnectRequest,
  CredentialSetup,
  ToolCall,
  type AgentPlanItem,
  type AgentPlanRunStatus,
  type ApprovalQuestionAnswers,
  type ApprovalQuestionData,
  type ConnectRequestItem,
  type ConnectRequestState,
  type CredentialSetupStatus,
} from "yunui/ai";
import { Button } from "yunui";

const column = "flex w-full max-w-lg flex-col gap-3";

/** A pretend request to a server; the timer is dropped with the demo. */
function useLater() {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (run: () => void) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(run, 1400);
  };
}

const REQUESTS: ConnectRequestItem[] = [
  { id: "drive", service: "Drive", icon: <Cloud />, error: "The account’s administrator has not allowed this app. Ask them to approve it, or use another account.", title: "Let the assistant read shared files", reason: "Twelve file links were posted this week, and none can be opened yet.", evidence: "roadmap.pdf and 7 more" },
  { id: "mail", service: "Mail", icon: <Mail />, title: "Let the assistant draft replies", reason: "Three questions have waited more than a day." },
  { id: "db", service: "Postgres", icon: <Database />, title: "Let the assistant check the numbers", reason: "The weekly report asks for figures it cannot see." },
];

export function ConnectRequestDemo() {
  const [requests, setRequests] = useState(REQUESTS);
  const later = useLater();
  // The first try fails, so the failure can be seen; the next one connects.
  const tried = useRef(false);
  const set = (id: string, state: ConnectRequestState) => setRequests((list) => list.map((item) => (item.id === id ? { ...item, state } : item)));
  if (!requests.length) return <Button size="sm" variant="secondary" onClick={() => setRequests(REQUESTS)}>Show again</Button>;
  return (
    <ConnectRequest
      requests={requests}
      onConnect={(id) => { set(id, "connecting"); const state = tried.current ? "connected" : "failed"; tried.current = true; later(() => set(id, state)); }}
      onDismiss={(id) => setRequests((list) => list.filter((item) => item.id !== id))}
    />
  );
}

const TEAM = ["Research", "Release", "Support", "Finance", "Design", "Ops", "Legal", "Data"];

export function AgentAvatarDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      {(["ink", "color"] as const).map((tone) => (
        <div key={tone} className="flex flex-wrap justify-center gap-2">
          {TEAM.map((name) => <AgentAvatar key={name} seed={name} size={36} tone={tone} />)}
        </div>
      ))}
      <div className="flex flex-wrap items-end justify-center gap-3">
        {([20, 28, 36, 44, 104] as const).map((size) => <AgentAvatar key={size} seed="Release" size={size} />)}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground">
        {(["idle", "working", "waiting"] as const).map((state) => (
          <span key={state} className="flex items-center gap-2"><AgentAvatar seed="Ops" size={44} state={state} />{state}</span>
        ))}
      </div>
    </div>
  );
}

export function AutomationSentenceDemo() {
  const [values, setValues] = useState({ trigger: "form", keyword: "refund", action: "summary", time: "09:00" });
  const [enabled, setEnabled] = useState(true);
  return (
    <AutomationSentence
      title="Automation"
      parts={[
        "When ",
        { id: "trigger", label: "Trigger", value: values.trigger, icon: <Zap className="size-3.5" />, options: [{ value: "form", label: "a form is submitted" }, { value: "mail", label: "an email arrives" }] },
        " mentioning ",
        { id: "keyword", kind: "text", label: "Keyword", value: values.keyword },
        ", ",
        { id: "action", label: "Action", value: values.action, options: [{ value: "summary", label: "write a summary" }, { value: "reply", label: "draft a reply" }] },
        " and send it at ",
        { id: "time", kind: "time", label: "Time", value: values.time, icon: <Clock3 /> },
        ".",
      ]}
      onChange={(id, value) => setValues((current) => ({ ...current, [id]: value }))}
      enabled={enabled}
      onEnabledChange={setEnabled}
      lastRun="Last run 2 hours ago"
    />
  );
}

export function CredentialSetupDemo() {
  const [status, setStatus] = useState<CredentialSetupStatus>("idle");
  const later = useLater();
  return (
    <CredentialSetup
      title="Connect object storage"
      description="The keys are sent once and are not kept by this form."
      icon={<Cloud />}
      fields={[
        { id: "key", env: "STORAGE_KEY_ID", secret: false, label: "Access key ID", hint: "Under Settings, then Access keys.", href: "https://example.com/keys" },
        { id: "secret", env: "STORAGE_SECRET", label: "Secret access key", hint: "Shown only when the key is created. Type “wrong” to see a failure." },
      ]}
      status={status}
      reason="The service did not accept this secret."
      onConnect={(values) => { setStatus("connecting"); later(() => setStatus(values.secret === "wrong" ? "failed" : "connected")); }}
      onReplace={() => setStatus("idle")}
    />
  );
}

const PLAN: AgentPlanItem[] = [
  { id: "read", label: "Read last quarter's tickets", status: "done", result: "1,284" },
  { id: "group", label: "Group them by cause", status: "done", result: "6 groups" },
  { id: "draft", label: "Draft the report", status: "active" },
  { id: "share", label: "Share it with the team", status: "pending" },
];

export function AgentPlanRunDemo() {
  const [status, setStatus] = useState<AgentPlanRunStatus>("running");
  const done = status === "done";
  return (
    <div className={column}>
      <AgentPlan
        items={done ? PLAN.map((item) => ({ ...item, status: "done" as const })) : PLAN}
        status={status}
        elapsedMs={done ? 10_000 : 6_000}
        onStop={() => setStatus("stopped")}
      />
      <Button size="sm" variant="secondary" className="self-start" onClick={() => setStatus(done ? "running" : "done")}>{done ? "Run again" : "Finish"}</Button>
    </div>
  );
}

export function TimelineRequestDemo() {
  const [decision, setDecision] = useState<"approved" | "rejected" | "expired" | undefined>();
  return (
    <div className={column}>
      <AgentTimeline
        blocks={[
          { kind: "task", id: "index", label: "Index every page of the product documentation, including the archived versions from earlier releases", status: "paused", wrap: true },
          { kind: "approval", id: "send", title: "Send the report", message: "It goes to everyone on the team.", queue: { current: 1, total: 3 }, keyHints: true, content: <div className="rounded-xl bg-muted-soft px-2.5 py-2 text-xs text-soft">weekly-report.pdf, 4 pages</div>, decision, askedAt: "2:41 PM", allowLabel: "Send", denyLabel: "Don't send" },
        ]}
        onApprove={() => setDecision("approved")}
        onReject={() => setDecision("rejected")}
        onAskAgain={() => setDecision(undefined)}
      />
      <Button size="sm" variant="secondary" className="self-start" onClick={() => setDecision(decision ? undefined : "expired")}>{decision ? "Reset" : "Let it expire"}</Button>
    </div>
  );
}

export function ToolCallWarningDemo() {
  return <div className={column}><ToolCall title="Ran the linter" status="warning" reason="Exit code 1: two rules reported problems." output={"2 problems (0 errors, 2 warnings)"} /></div>;
}

export function AgentJobStoppingDemo() {
  return <div className={column}><AgentJobCard title="Weekly summary" status="stopping" done={1} total={3} onCancel={() => {}} steps={[{ kind: "task", id: "read", label: "Read the sources", status: "done" }, { kind: "task", id: "write", label: "Write the summary", status: "paused" }]} /></div>;
}

const QUESTIONS: ApprovalQuestionData[] = [
  { id: "format", title: "Which format should the report use?", type: "single", options: [{ id: "short", label: "One page" }, { id: "full", label: "Full report" }] },
  { id: "audience", title: "Who will read it?", type: "multiple", required: false, notes: { placeholder: "Anything else to keep in mind" }, options: [{ id: "team", label: "The team" }, { id: "leads", label: "Team leads" }] },
];

export function ApprovalQuestionPagesDemo() {
  const [active, setActive] = useState("format");
  const [answers, setAnswers] = useState<ApprovalQuestionAnswers>({});
  const [sent, setSent] = useState(false);
  return <ApprovalQuestion questions={QUESTIONS} activeQuestionId={active} onActiveQuestionChange={setActive} answers={answers} onAnswersChange={(next) => { setSent(false); setAnswers(next); }} onSubmit={() => setSent(true)} disabled={sent} pageMarks canSubmitAnytime />;
}
