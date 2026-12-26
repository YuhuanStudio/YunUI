"use client";

/** Live examples for the proposed plan, the written automation, the recommendation and the lapsed requests. */
import { useEffect, useState } from "react";
import {
  AgentAvatar,
  AgentAvatarGroup,
  AgentActivity,
  AgentHandoff,
  ArtifactCard,
  ContextBreakdown,
  ContextMeter,
  AgentPlan,
  AgentTimeline,
  ApprovalQuestion,
  AutomationSentence,
  RecommendationCard,
  type AgentPlanItem,
  type AgentPlanRunStatus,
  type ApprovalQuestionAnswers,
  type AutomationPart,
  type AutomationRule,
} from "yunui/ai";
import { Badge, Button, Checkbox, Segmented, Slider } from "yunui";
import { ChatComposer } from "yunui/chat";
import { AppWindow, Camera, Globe } from "lucide-react";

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

const RULES: AutomationRule[] = [
  { id: "trigger", label: "Trigger", prompt: "When ", missing: "Say when it should happen", after: /\bwhen\s+$/i, options: [{ value: "form", label: "a form is submitted" }, { value: "mail", label: "an email arrives" }, { value: "file", label: "a file is added" }] },
  { id: "action", label: "Action", prompt: ", then ", missing: "Say what should happen", after: /\bthen\s+$/i, options: [{ value: "summary", label: "write a summary" }, { value: "reply", label: "draft a reply" }, { value: "task", label: "open a task" }] },
  { id: "schedule", label: "Schedule", prompt: " and send it ", required: false, options: [{ value: "daily", label: "every day at 8 am" }, { value: "week", label: "every Monday at 9 am" }, { value: "now", label: "right away" }] },
];

const RULES_ZH: AutomationRule[] = [
  { id: "trigger", label: "触发条件", prompt: "当", missing: "还要说明什么时候执行", after: /当$/, options: [{ value: "form", label: "收到表单" }, { value: "mail", label: "收到邮件" }, { value: "file", label: "有新文件" }] },
  { id: "action", label: "动作", prompt: "时，就", missing: "还要说明要做什么", after: /就$/, options: [{ value: "summary", label: "整理成摘要" }, { value: "reply", label: "起草回复" }, { value: "task", label: "建立任务" }] },
  { id: "schedule", label: "时间", prompt: "，", required: false, options: [{ value: "daily", label: "每天早上 8 点发给团队" }, { value: "week", label: "每周一早上发给团队" }, { value: "now", label: "马上发给团队" }] },
];

const RULES_TW: AutomationRule[] = [
  { id: "trigger", label: "觸發條件", prompt: "當", missing: "還要說明什麼時候執行", after: /當$/, options: [{ value: "form", label: "收到表單" }, { value: "mail", label: "收到郵件" }, { value: "file", label: "有新檔案" }] },
  { id: "action", label: "動作", prompt: "時，就", missing: "還要說明要做什麼", after: /就$/, options: [{ value: "summary", label: "整理成摘要" }, { value: "reply", label: "起草回覆" }, { value: "task", label: "建立任務" }] },
  { id: "schedule", label: "時間", prompt: "，", required: false, options: [{ value: "daily", label: "每天早上 8 點寄給團隊" }, { value: "week", label: "每週一早上寄給團隊" }, { value: "now", label: "馬上寄給團隊" }] },
];

const WRITING = {
  en: { rules: RULES, title: "New automation", over: "Start over", labels: undefined },
  zh: { rules: RULES_ZH, title: "新的自动化", over: "重写", labels: { placeholder: "当发生某件事时，做某件事…", on: "开启", off: "关闭", remove: "移除" } },
  tw: { rules: RULES_TW, title: "新的自動化", over: "重寫", labels: { placeholder: "當發生某件事時，做某件事…", on: "開啟", off: "關閉", remove: "移除" } },
};

export function AutomationWritingDemo() {
  const [language, setLanguage] = useState<keyof typeof WRITING>("en");
  const [parts, setParts] = useState<AutomationPart[]>([]);
  const [enabled, setEnabled] = useState(false);
  const words = WRITING[language];
  const reset = () => { setParts([]); setEnabled(false); };
  return (
    <div className={`${column} min-h-72`}>
      <Segmented
        aria-label="Language"
        className="self-start"
        value={language}
        onChange={(next: string) => { setLanguage(next as keyof typeof WRITING); reset(); }}
        options={[{ value: "en", label: "English" }, { value: "zh", label: "简体" }, { value: "tw", label: "繁體" }]}
      />
      <AutomationSentence key={language} title={words.title} rules={words.rules} parts={parts} onPartsChange={setParts} enabled={enabled} onEnabledChange={setEnabled} labels={words.labels} />
      <Button size="sm" variant="ghost" className="self-start" onClick={reset}>{words.over}</Button>
    </div>
  );
}

export function RecommendationCardDemo() {
  const [round, setRound] = useState(0);
  return (
    <div className={`${column} min-h-80 max-w-md`}>
      <RecommendationCard
        key={round}
        title="Move the nightly export?"
        options={[
          { id: "early", title: "Run it at 02:00, before the backup starts.", reason: "It overlapped the backup on 9 of the last 14 nights.", confidence: "high", actionLabel: "Reschedule", doneLabel: "Rescheduled", summary: "Run it at 02:00" },
          { id: "split", title: "Split it into two smaller exports.", reason: "Each half would finish in about 20 minutes. The reports would need to read both.", confidence: "medium", actionLabel: "Split", doneLabel: "Split", summary: "Split into two exports" },
          { id: "wait", title: "Leave it and look again in a week.", reason: "Two weeks may be too little to see a pattern.", confidence: "low", actionLabel: "Remind me", doneLabel: "Reminder set", summary: "Look again in a week" },
        ]}
      />
      <Button size="sm" variant="ghost" className="self-start" onClick={() => setRound(round + 1)}>Reset</Button>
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

export function ComposerAddMenuDemo() {
  const [value, setValue] = useState("");
  const [web, setWeb] = useState(false);
  const [note, setNote] = useState("");
  return (
    <div className={`${column} min-h-72 justify-end`}>
      <ChatComposer
        value={value}
        onChange={setValue}
        onSend={() => setValue("")}
        tools={[{ id: "web", label: "Web search", icon: <Globe />, description: "Looks things up before answering", active: web, onToggle: () => setWeb(!web) }]}
        addItems={[
          { id: "shot", label: "Take a screenshot", description: "Of the window in front", icon: <Camera />, onSelect: () => setNote("The host takes a screenshot.") },
          { id: "window", label: "Share a window", icon: <AppWindow />, onSelect: () => setNote("The host shares a window.") },
        ]}
      />
      <p role="status" className="m-0 text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

const WINDOW = [{ id: "messages", label: "Messages", tokens: 38_200 }, { id: "tools", label: "Tools", tokens: 6_400 }];

export function ContextUnknownDemo() {
  return (
    <div className={column}>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <ContextMeter used={44_600} segments={WINDOW} />
        In a composer
      </div>
      <ContextBreakdown used={44_600} segments={WINDOW} />
    </div>
  );
}

export function ArtifactFilesDemo() {
  const [note, setNote] = useState("");
  return (
    <div className={column}>
      <ArtifactCard
        title="Nightly export"
        kind="diff"
        changes={["run.ts", "schedule.ts", "report.ts", "queue.ts", "notify.ts", "readme.md", "export.test.ts"].map((file, i) => ({
          name: `src/export/${file}`,
          added: 12 + i,
          removed: i,
          onOpen: () => setNote(`Open ${file}`),
          hint: i === 0 ? "Changed twice today" : undefined,
          actions: i === 0 ? <Button size="sm" variant="ghost" onClick={() => setNote(`Undo ${file}`)}>Undo</Button> : undefined,
        }))}
      />
      <p role="status" className="m-0 text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

const CREW = ["research", "writer", "review", "release", "support", "legal", "finance", "design", "data", "ops", "sales", "infra", "people", "quality", "docs", "growth", "intl", "mobile", "web", "search", "voice", "video", "maps", "store", "press"];

export function AgentAvatarGroupDemo() {
  const [count, setCount] = useState(5);
  const [led, setLed] = useState(false);
  const [busy, setBusy] = useState(true);
  const agents = CREW.slice(0, count).map((id, i) => ({ id, state: busy && i % 3 === 1 ? "working" as const : "idle" as const }));
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <div className="flex items-end gap-4">
        {[28, 36, 44, 64, 104].map((size) => <AgentAvatarGroup key={size} size={size} agents={agents} lead={led ? CREW[0] : undefined} />)}
      </div>
      <Slider aria-label="Members" min={1} max={25} value={[count]} onValueChange={([value]) => setCount(value ?? 1)} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-ui">
        <span className="w-24 tabular-nums text-soft">{count} {count === 1 ? "agent" : "agents"}</span>
        <label className="flex items-center gap-2"><Checkbox checked={led} onCheckedChange={(on) => setLed(on === true)} /> One leads</label>
        <label className="flex items-center gap-2"><Checkbox checked={busy} onCheckedChange={(on) => setBusy(on === true)} /> At work</label>
      </div>
    </div>
  );
}

export function AgentSquaresDemo() {
  const [done, setDone] = useState(4);
  const [handing, setHanding] = useState(true);
  return (
    <div className="flex flex-wrap items-start justify-center gap-x-10 gap-y-6 text-xs text-muted-foreground">
      <button type="button" className="flex flex-col items-center gap-2 rounded-xl p-2 focus-ring" onClick={() => setDone((done + 1) % 10)}>
        <AgentAvatar seed="writer" tone="color" size={44} progress={done / 9} state={done < 9 ? "working" : "idle"} />{done} of 9 steps
      </button>
      <button type="button" className="flex flex-col items-center gap-2 rounded-xl p-2 focus-ring" onClick={() => setHanding(!handing)}>
        <AgentHandoff size={44} from={{ id: "research" }} to={{ id: "writer" }} active={handing} />{handing ? "Handing on" : "Two agents"}
      </button>
      <span className="flex flex-col items-center gap-2 p-2">
        <AgentActivity size={44} color="#3b82f6" days={Array.from({ length: 25 }, (_, i) => ((i * 7) % 11) / 10)} />The last 25 days
      </span>
    </div>
  );
}
