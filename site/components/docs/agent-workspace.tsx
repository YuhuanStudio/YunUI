"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Gauge, ListChecks, MessageCircle, SquarePen } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  IconButton,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SegmentedTray,
  StepSlider,
  toast,
} from "yunui";
import {
  AgentChat,
  AgentJobCard,
  AgentLoading,
  ArtifactCard,
  MemoryGroup,
  MemoryItem,
  MemoryList,
  MistakeCard,
  ModelUsageRow,
  QuizCard,
  type AgentChatMessage,
  type AgentTimelineEntry,
  type ApprovalQuestionAnswers,
  type QuizAnswer,
  type QuizResultItem,
} from "yunui/ai";
import {
  ChatEmptyState,
  ChatHeader,
  ChatNudgeBubble,
  StreamingText,
  formatTokenCount,
  parseCitationHref,
  type ChatComposerCommand,
  type StreamingToken,
} from "yunui/chat";
import { InlineCitation, MarkdownRenderer } from "yunui/content";
import { IconTile, QuotaRow } from "yunui/patterns";
import { useLocale } from "@/app/locale-provider";
import { AGENT_WORKSPACE_COPY } from "./agent-workspace-copy";

type Script = "explain" | "guide" | "quiz" | "other";
type View = "chat" | "memory" | "usage";
type Effort = "0" | "1" | "2" | "3";

/** One exchange. `step` is how far its script has run; the screen is drawn from it. */
interface Turn {
  id: number;
  script: Script;
  prompt: string;
  effort: number;
  step: number;
  shown: number;
  stopped?: boolean;
  startedAt: number;
  /** guide */
  ask?: "open" | "sent" | "dismissed";
  decision?: "approved" | "rejected";
  jobDone?: number;
  jobCancelled?: boolean;
  /** quiz */
  answers?: Record<string, QuizAnswer>;
  results?: QuizResultItem[] | null;
  learned?: string[];
}

const THINK_MS = [0, 1100, 2200, 3300];
const JOB_STEPS = 4;
/** Explain runs: 0 connecting, 1 thinking, 2 searching, 3 reading, 4 writing, 5 done. */
const DONE = 5;

/**
 * A whole assistant on YunUI's public components, run by a script instead of a model. Everything is drawn by
 * `AgentChat`; the host (this file) only keeps state and moves it along on timers.
 */
export function AgentWorkspaceDemo() {
  const locale = useLocale();
  const c = AGENT_WORKSPACE_COPY[locale];
  const [view, setView] = useState<View>("chat");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState("balanced");
  const [effort, setEffort] = useState<Effort>("2");
  const [questionId, setQuestionId] = useState("cover");
  const [answers, setAnswers] = useState<ApprovalQuestionAnswers>({});
  const [reading, setReading] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [nudgeAnchor, setNudgeAnchor] = useState<HTMLElement | null>(null);
  const [forgotten, setForgotten] = useState<number[]>([]);
  const [paused, setPaused] = useState<string[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, Set<ReturnType<typeof setTimeout>>>());

  const clearTimers = (id?: number) => {
    for (const [turn, set] of timers.current) {
      if (id !== undefined && turn !== id) continue;
      set.forEach(clearTimeout);
      timers.current.delete(turn);
    }
  };
  useEffect(() => () => clearTimers(), []);

  const later = (id: number, ms: number, run: () => void) => {
    const set = timers.current.get(id) ?? new Set();
    timers.current.set(id, set);
    const timer = setTimeout(() => { set.delete(timer); run(); }, ms);
    set.add(timer);
  };
  const patch = (id: number, change: Partial<Turn> | ((turn: Turn) => Partial<Turn>)) =>
    setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...(typeof change === "function" ? change(turn) : change) } : turn)));

  // ---- the scripts --------------------------------------------------------

  /** The cited answer, cut into short pieces the way a stream arrives. Whole words, or a few characters of Chinese. */
  const tokens = useMemo<StreamingToken[]>(() => c.answer.flatMap((part, i) => [
    ...(part.match(/\s*[^\s\u4e00-\u9fff]+|\s*[\u4e00-\u9fff，。、：]{1,3}|\s+/g) ?? [part]).map((text, k) => ({ id: `${i}-${k}`, text })),
    ...(i < 2 ? [{ id: `cite-${i}`, text: "", cite: true, sourceId: `source-${i}` }] : []),
  ]), [c]);

  const start = (script: Script, prompt: string) => {
    const id = nextId.current++;
    const level = Number(effort);
    setNudge(false);
    setView("chat");
    setTurns((all) => [...all, { id, script, prompt, effort: level, step: 0, shown: 0, startedAt: Date.now() }]);
    let at = 900;
    if (script === "explain") {
      if (level > 0) { later(id, at, () => patch(id, { step: 1 })); at += THINK_MS[level]; }
      later(id, at, () => patch(id, { step: 2 })); at += 1100;
      later(id, at, () => patch(id, { step: 3 })); at += 1100;
      later(id, at, () => patch(id, { step: 4 }));
      const write = (shown: number) => {
        patch(id, { shown });
        later(id, 45, () => (shown < tokens.length ? write(shown + 2) : patch(id, { step: DONE })));
      };
      later(id, at, () => write(2));
      return;
    }
    if (script === "guide") { setQuestionId("cover"); setAnswers({}); }
    later(id, at, () => patch(id, { step: DONE, ask: script === "guide" ? "open" : undefined, answers: {}, results: null, learned: [] }));
  };

  const runJob = (id: number) => {
    patch(id, { decision: "approved", jobDone: 0 });
    for (let done = 1; done <= JOB_STEPS; done++) later(id, done * 1500, () => patch(id, { jobDone: done }));
  };

  const grade = (turn: Turn) => {
    const a = turn.answers ?? {};
    const multi = Array.isArray(a.q2) ? [...a.q2].sort().join() : "";
    const results: QuizResultItem[] = [
      { id: "q1", correct: a.q1 === 1, answer: 1, explanation: c.quiz.q1e },
      { id: "q2", correct: multi === "0,2", answer: [0, 2], explanation: c.quiz.q2e },
      { id: "q3", correct: a.q3 === false, answer: false, explanation: c.quiz.q3e },
    ];
    patch(turn.id, { results });
    if (!results[1].correct) later(turn.id, 1200, () => setNudge(true));
  };

  const running = turns.find((turn) => !turn.stopped && turn.step < DONE);
  const stop = () => {
    if (!running) return;
    clearTimers(running.id);
    patch(running.id, { stopped: true });
  };
  const send = () => {
    const text = draft.trim();
    if (!text || running) return;
    const known = (["explain", "guide", "quiz"] as const).find((s) => text === c.suggest[s] || text.startsWith(`/${s}`));
    start(known ?? "other", known && text.startsWith("/") ? c.suggest[known] : text);
    setDraft("");
  };
  const reset = () => { clearTimers(); setTurns([]); setNudge(false); setView("chat"); };

  // ---- drawing ------------------------------------------------------------

  const markdown = (text: string, streaming = false) => (
    <MarkdownRenderer
      content={text}
      streaming={streaming}
      renderLink={({ href }) => {
        const index = [0, 1].find((i) => parseCitationHref(href) === `source-${i}`);
        if (index === undefined) return undefined;
        const source = c.sources[index];
        return <InlineCitation label={String(index + 1)} title={source.name} meta={source.domain} description={source.quote} />;
      }}
    />
  );

  const explain = (turn: Turn): Partial<AgentChatMessage> => {
    const { step } = turn;
    const tools: AgentTimelineEntry[] = [
      { kind: "tool", id: "search", verb: c.tools.search, summary: c.tools.searchQ, icon: "search", status: turn.stopped && step === 2 ? "cancelled" : step > 2 ? "done" : "running", output: step > 2 ? c.tools.searchOut : undefined },
      ...(step > 2 ? [{ kind: "tool" as const, id: "read", verb: c.tools.read, summary: c.tools.readQ, icon: "read" as const, status: turn.stopped && step === 3 ? ("cancelled" as const) : step > 3 ? ("done" as const) : ("running" as const), output: step > 3 ? c.tools.readOut : undefined }] : []),
    ];
    const thinking = step === 1 && !turn.stopped;
    return {
      streaming: thinking,
      reasoning: turn.effort > 0 && step > 0 ? {
        content: c.thoughts.slice(0, turn.effort).join("\n\n"),
        streaming: thinking,
        doneLabel: thinking ? undefined : c.thought((THINK_MS[turn.effort] / 1000).toFixed(1)),
        labels: { title: c.thinking },
      } : undefined,
      tools: step > 1 ? tools : undefined,
      toolsLabels: { summary: ({ tools: n }) => c.toolSummary(n) },
      // One activity at a time: the thinking block names itself, and a finished answer needs no badge.
      status: turn.stopped ? { label: c.stopped, phase: "cancelled" } : step > 1 && step < DONE ? { label: { 2: c.searching, 3: c.reading, 4: c.writing }[step] ?? "", phase: step === 4 ? "responding" : "acting" } : undefined,
      footer: step > 3 ? (
        <StreamingText
          content={tokens}
          visibleCount={step === DONE ? undefined : turn.shown}
          state={turn.stopped ? "cancelled" : step === DONE ? "complete" : "streaming"}
          sources={c.sources.map((source, i) => ({ id: `source-${i}`, name: source.name, domain: source.domain }))}
          followUps={step === DONE ? [c.suggest.quiz, c.suggest.guide] : undefined}
          onFollowUp={(text) => { if (!running) start(text === c.suggest.quiz ? "quiz" : "guide", text); }}
          onAction={(action) => { if (action === "retry") { if (!running) start("explain", turn.prompt); } else toast.info(c.noted); }}
          renderContent={(text) => markdown(text, step < DONE)}
          labels={{ ...c.streaming, cancelled: c.stoppedText }}
        />
      ) : turn.stopped ? <p className="text-sm text-muted-foreground">{c.stoppedText}</p> : undefined,
    };
  };

  const guide = (turn: Turn): Partial<AgentChatMessage> => {
    if (turn.ask === "dismissed") return { content: c.dismissed };
    const q = c.questions;
    if (turn.ask === "open") return {
      content: c.ask,
      status: { label: c.waiting, phase: "waiting", active: false },
      questions: {
        questions: [
          { id: "cover", title: q.cover, message: q.coverHint, type: "multiple", options: [{ id: "causes", label: q.causes, detail: q.causesD }, { id: "kinds", label: q.kinds, detail: q.kindsD }, { id: "table", label: q.table, detail: q.tableD }], other: { id: "other", label: q.other, placeholder: q.otherP } },
          { id: "length", title: q.length, type: "single", options: [{ id: "short", label: q.short }, { id: "full", label: q.full }] },
        ],
        activeQuestionId: questionId,
        answers,
        onAnswersChange: setAnswers,
        onActiveQuestionChange: setQuestionId,
        onSkip: (id) => (id === "cover" ? setQuestionId("length") : patch(turn.id, { ask: "sent" })),
        onDismiss: () => patch(turn.id, { ask: "dismissed" }),
        onSubmit: () => patch(turn.id, { ask: "sent" }),
        labels: { back: q.back, next: q.next, skip: q.skip, submit: q.submit, dismiss: q.dismiss, otherPlaceholder: q.otherP, progress: q.progress },
      },
    };
    const { jobDone = 0, decision, jobCancelled } = turn;
    const finished = jobDone === JOB_STEPS;
    return {
      content: decision === "approved" ? (finished ? c.guideDone : jobCancelled ? undefined : c.guideStarted) : decision === "rejected" ? c.denied : undefined,
      status: decision ? undefined : { label: c.waiting, phase: "waiting", active: false },
      tools: [{
        kind: "tool", id: "save", verb: c.approve.verb, summary: c.approve.what, icon: "write",
        status: decision === "rejected" ? "cancelled" : decision === "approved" && finished ? "done" : "running",
        approval: { message: `${c.approve.lead} ${c.approve.message}`, argsText: c.approve.args, allowLabel: c.approve.allow, alwaysLabel: c.approve.always, denyLabel: c.approve.deny, decision, decidedLabel: decision === "approved" ? c.approve.allowed : c.approve.denied },
      }],
      toolsLabels: { summary: ({ tools: n }) => c.toolSummary(n) },
      onApprove: () => runJob(turn.id),
      onApproveAlways: () => runJob(turn.id),
      onReject: () => patch(turn.id, { decision: "rejected" }),
      footer: decision === "approved" && finished ? (
        <ArtifactCard className="w-full max-w-72" kind="note" title={c.artifact.title} meta={c.artifact.meta} openLabel={c.artifact.open} onOpen={() => setReading(true)} />
      ) : decision === "approved" ? (
        <AgentJobCard
          title={c.job.title}
          status={jobCancelled ? "cancelled" : "running"}
          done={jobDone}
          total={JOB_STEPS}
          statusText={jobCancelled ? c.job.cancelled : c.job.status(jobDone + 1, JOB_STEPS)}
          onCancel={() => { clearTimers(turn.id); patch(turn.id, { jobCancelled: true }); }}
          steps={c.job.steps.map((label, i) => ({ kind: "task", id: `step-${i}`, label, status: i < jobDone ? "done" : jobCancelled ? "cancelled" : i === jobDone ? "running" : "pending" }))}
          labels={{ cancel: c.stop, progress: c.job.progress, summary: () => c.job.stepsLabel(JOB_STEPS) }}
        />
      ) : undefined,
    };
  };

  const quiz = (turn: Turn): Partial<AgentChatMessage> => {
    const q = c.quiz;
    const given: Record<string, string> = {
      q1: typeof turn.answers?.q1 === "number" ? q.q1c[turn.answers.q1] : "",
      q2: Array.isArray(turn.answers?.q2) ? turn.answers.q2.map((i) => q.q2c[i]).join(", ") : "",
      q3: typeof turn.answers?.q3 === "boolean" ? (turn.answers.q3 ? c.quizLabels.trueLabel : c.quizLabels.falseLabel) : "",
    };
    const right: Record<string, [string, string]> = { q1: [q.q1, q.q1c[1]], q2: [q.q2, q.q2a], q3: [q.q3, c.quizLabels.falseLabel] };
    const missed = (turn.results ?? []).filter((r) => !r.correct && !turn.learned?.includes(r.id));
    return {
      content: c.quizLead,
      footer: (
        <div className="space-y-3">
          <QuizCard
            title={q.title}
            questions={[{ id: "q1", type: "single", prompt: q.q1, choices: q.q1c }, { id: "q2", type: "multi", prompt: q.q2, choices: q.q2c }, { id: "q3", type: "truefalse", prompt: q.q3 }]}
            answers={turn.answers ?? {}}
            onAnswersChange={(next) => patch(turn.id, { answers: next })}
            results={turn.results}
            onSubmit={() => grade(turn)}
            onRetry={() => { setNudge(false); patch(turn.id, { answers: {}, results: null, learned: [] }); }}
            labels={c.quizLabels}
          />
          {missed.length > 0 && (
            <div className="divide-y divide-border">
              <p className="pb-1 text-sm">{c.mistakes.lead}</p>
              {missed.map((r) => (
                <MistakeCard
                  key={r.id}
                  prompt={right[r.id][0]}
                  given={given[r.id]}
                  answer={right[r.id][1]}
                  explanation={r.explanation}
                  meta={c.mistakes.meta}
                  onResolve={() => patch(turn.id, (t) => ({ learned: [...(t.learned ?? []), r.id] }))}
                  labels={c.mistakes}
                />
              ))}
            </div>
          )}
        </div>
      ),
    };
  };

  const reply = (turn: Turn): Partial<AgentChatMessage> => {
    if (turn.stopped && turn.step === 0) return { status: { label: c.stopped, phase: "cancelled" }, content: c.stoppedText };
    if (turn.step === 0) return { footer: <AgentLoading label={c.connecting} startedAt={turn.startedAt} formatElapsed={(s) => `${s.toFixed(1)} s`} /> };
    if (turn.script === "explain") return explain(turn);
    if (turn.script === "guide") return guide(turn);
    if (turn.script === "quiz") return quiz(turn);
    return { content: c.fallback };
  };

  const messages: AgentChatMessage[] = turns.flatMap((turn): AgentChatMessage[] => [
    { id: `u${turn.id}`, role: "user", content: turn.prompt },
    { id: `a${turn.id}`, role: "assistant", name: c.assistant, ...reply(turn) },
  ]);

  const scripts = ["explain", "guide", "quiz"] as const;
  const icons = { explain: <BookOpen className="size-4" />, guide: <SquarePen className="size-4" />, quiz: <ListChecks className="size-4" /> };
  const commands: ChatComposerCommand[] = scripts.map((id) => ({ id, label: id, description: c.commands[id], insertText: c.suggest[id], icon: icons[id] }));
  const memories = c.memory.items.map((item, i) => ({ i, group: item[0], value: item[1], meta: item[2] })).filter((m) => !forgotten.includes(m.i));
  const usage = [["balanced", 42, 128_400, 0.31, 62], ["deep", 6, 71_200, 0.44, 34], ["quick", 57, 8_900, 0.01, 4]] as const;
  const modelNames: Record<string, string> = { quick: c.models.quick, balanced: c.models.balanced, deep: c.models.deep };

  const header = (
    <ChatHeader
      className="border-b"
      left={
        <div className="flex min-w-0 items-center gap-2.5">
          <span ref={setNudgeAnchor} className="shrink-0"><IconTile size={32}><MessageCircle /></IconTile></span>
          <div className="min-w-0">
            <span className="block truncate text-sm font-medium">{c.title}</span>
            <span className="block truncate text-xs text-muted-foreground max-sm:hidden">{c.subtitle}</span>
          </div>
        </div>
      }
      actions={
        <div className="flex items-center gap-1">
          <SegmentedTray
            aria-label={c.views.label}
            value={view}
            onChange={(next) => setView(next as View)}
            options={[{ value: "chat", label: c.views.chat }, { value: "memory", label: c.views.memory }, { value: "usage", label: c.views.usage }]}
          />
          <IconButton size="sm" label={c.newChat} icon={<SquarePen className="size-4" />} onClick={reset} />
        </div>
      }
    />
  );

  return (
    <div data-testid="agent-workspace" className="flex h-[min(780px,85vh)] min-h-[600px] w-full flex-col overflow-hidden rounded-2xl border border-border bg-background text-left">
      {view === "chat" ? (
        <AgentChat
          header={header}
          messages={messages}
          jumpToLatestLabel={c.jump}
          renderContent={(text) => markdown(text)}
          empty={
            <ChatEmptyState
              title={c.greeting}
              subtitle={c.greetingSub}
              suggestions={scripts.map((id) => c.suggest[id])}
              onSuggest={(text, i) => start(scripts[i], text)}
              labels={{ suggestions: c.suggestions }}
            />
          }
          composer={{
            value: draft,
            onChange: setDraft,
            onSend: send,
            onStop: stop,
            loading: Boolean(running),
            minRows: 1,
            menuButtons: false,
            placeholder: c.placeholder,
            commandItems: commands,
            modelItems: (["quick", "balanced", "deep"] as const).map((id) => ({ id, label: c.models[id], description: c.models[`${id}D`] })),
            selectedModelId: model,
            onModelChange: setModel,
            labels: { prompt: c.prompt, commands: c.commandsLabel, noMatchingCommands: c.noCommands, model: c.model, send: c.send, stop: c.stop },
            toolbar: (
              <Popover>
                <PopoverTrigger asChild>
                  <Button size="sm" variant="ghost" aria-label={`${c.effort}: ${c.efforts[Number(effort)]}`}>
                    <Gauge aria-hidden className="size-4" />
                    {c.efforts[Number(effort)]}
                  </Button>
                </PopoverTrigger>
                <PopoverContent side="top" align="start" className="w-64 p-3">
                  <StepSlider label={c.effort} value={effort} onValueChange={setEffort} steps={c.efforts.map((label, i) => ({ value: String(i) as Effort, label }))} />
                </PopoverContent>
              </Popover>
            ),
          }}
        />
      ) : (
        <>
          {header}
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-6" role="region" aria-label={c.views[view]} tabIndex={0}>
            <div className="mx-auto w-full max-w-2xl">
              {view === "memory" ? (
                <>
                  <p className="text-sm text-muted-foreground">{c.memory.intro}</p>
                  {memories.length === 0 ? <MemoryList empty={c.memory.empty} /> : (["prefs", "goals"] as const).map((group) => {
                    const items = memories.filter((m) => m.group === group);
                    return items.length > 0 && (
                      <MemoryGroup key={group} label={c.memory[group]}>
                        {items.map((m) => (
                          <MemoryItem
                            key={m.i}
                            value={m.value}
                            meta={m.meta}
                            forgetLabel={`${c.memory.forget}: ${m.value}`}
                            onForget={() => {
                              setForgotten((all) => [...all, m.i]);
                              toast.undo(c.memory.forgotten, () => setForgotten((all) => all.filter((i) => i !== m.i)), { label: c.memory.undo });
                            }}
                          />
                        ))}
                      </MemoryGroup>
                    );
                  })}
                </>
              ) : (
                <>
                  <p className="mb-3 text-sm text-muted-foreground">{c.usage.intro}</p>
                  <div className="space-y-3">
                    {usage.map(([id, calls, used, usd, share], i) => (
                      <ModelUsageRow key={id} name={modelNames[id]} detail={c.usage.details[i]} calls={calls} tokens={used} usd={usd} share={share} labels={{ calls: c.usage.calls, tokens: (n) => c.usage.tokens(formatTokenCount(n)) }} />
                    ))}
                  </div>
                  <h3 className="mt-6 text-xs font-medium text-muted-foreground">{c.usage.limits}</h3>
                  <div className="divide-y divide-border">
                    {c.usage.people.map(([name, today]) => (
                      <QuotaRow
                        key={name}
                        name={name}
                        subtitle={today}
                        limits={[{ id: "messages", ariaLabel: c.usage.limit(name), value: null, placeholder: "50", onCommit: () => {} }]}
                        blocked={paused.includes(name)}
                        blockText={c.usage.pause}
                        blockLabel={c.usage.pauseName(name)}
                        onBlockedChange={(on) => setPaused((all) => (on ? [...all, name] : all.filter((x) => x !== name)))}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
      {nudge && view === "chat" && (
        <ChatNudgeBubble
          anchor={nudgeAnchor}
          placement="bottom"
          label={c.nudge.label}
          text={c.nudge.text}
          action={{ label: c.nudge.action, onClick: () => { setNudge(false); if (!running) start("explain", c.suggest.explain); } }}
          onDismiss={() => setNudge(false)}
          autoDismissMs={12_000}
          labels={{ dismiss: c.nudge.dismiss, reply: c.nudge.reply }}
        />
      )}
      <Dialog open={reading} onOpenChange={setReading}>
        <DialogContent closeLabel={c.artifact.close} aria-describedby={undefined}>
          <DialogHeader><DialogTitle>{c.artifact.title}</DialogTitle></DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto"><MarkdownRenderer content={c.guide} /></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
