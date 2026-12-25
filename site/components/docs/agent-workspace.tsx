"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Copy, Gauge, RotateCcw, SquarePen } from "lucide-react";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, IconButton, NavTabs, Popover, PopoverContent, PopoverTrigger, SegmentedTray, StepSlider, toast } from "yunui";
import { AgentChat, AgentLoading, type AgentChatMessage, type AgentReplyProps } from "yunui/ai";
import { ChatEmptyState, ChatHeader, ChatNudgeBubble, parseCitationHref, type ChatComposerCommand } from "yunui/chat";
import { InlineCitation, MarkdownRenderer } from "yunui/content";
import { IconTile } from "yunui/patterns";
import { useLocale } from "@/app/locale-provider";
import { AGENT_WORKSPACE_COPY } from "./agent-workspace-copy";
import { browsing } from "./agent-scenarios/browsing";
import { coding } from "./agent-scenarios/coding";
import { learning } from "./agent-scenarios/learning";
import { operations } from "./agent-scenarios/operations";
import { research } from "./agent-scenarios/research";
import { THINK_MS, type RunState, type Scenario } from "./agent-scenarios/types";
import { MemoryView, UsageView } from "./agent-scenarios/views";

/** The first one is what the page shows; learning is one small case, so it is last. */
const SCENARIOS = [coding, research, operations, browsing, learning] as unknown as Scenario[];

type View = "chat" | "memory" | "usage";
type Effort = "0" | "1" | "2" | "3";

/** One exchange. `step` is how far its script has run; the screen is drawn from it. */
interface Turn {
  id: number;
  scenario?: Scenario;
  prompt: string;
  effort: number;
  step: number;
  state: RunState;
  stopped?: boolean;
  startedAt: number;
}

const finished = (turn: Turn) => !turn.scenario || turn.step >= turn.scenario.beats.length;

/**
 * An agent workspace on YunUI's public components, run by scripts instead of a model. Every reply is drawn by
 * `AgentChat` from ordered `parts`; this file only keeps state and moves it along on a timer.
 */
export function AgentWorkspaceDemo() {
  const locale = useLocale();
  const c = AGENT_WORKSPACE_COPY[locale];
  const [view, setView] = useState<View>("chat");
  const [chosen, setChosen] = useState(SCENARIOS[0].id);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState("balanced");
  const [effort, setEffort] = useState<Effort>("2");
  const [artifact, setArtifact] = useState<{ title: string; markdown: string } | null>(null);
  const [nudged, setNudged] = useState<number | null>(null);
  const [nudge, setNudge] = useState(false);
  const [nudgeAnchor, setNudgeAnchor] = useState<HTMLElement | null>(null);
  const [forgotten, setForgotten] = useState<number[]>([]);
  const nextId = useRef(1);
  const scenario = SCENARIOS.find((s) => s.id === chosen) ?? SCENARIOS[0];
  const words = scenario.copy[locale];

  const patch = useCallback((id: number, change: (turn: Turn) => Partial<Turn>) => setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...change(turn) } : turn))), []);

  // Only the last turn can still be moving: starting another one stops the rest.
  const last = turns[turns.length - 1];
  const beat = last && !last.stopped && !finished(last) ? last.scenario!.beats[last.step] : undefined;
  const running = beat !== undefined && beat !== "wait";
  const delay = beat === "think" ? THINK_MS[last!.effort] : typeof beat === "number" ? beat : undefined;
  const paused = last?.state.paused;
  useEffect(() => {
    if (delay === undefined || paused || !last) return;
    const timer = setTimeout(() => patch(last.id, (turn) => ({ step: turn.step + 1 })), delay);
    return () => clearTimeout(timer);
  }, [last?.id, last?.step, delay, paused, patch]); // eslint-disable-line react-hooks/exhaustive-deps

  // A quiz with a mistake is followed, a moment later, by one offer to go over it.
  const missed = last?.state.results?.some((r) => !r.correct);
  useEffect(() => {
    if (!missed || !last || nudged === last.id) return;
    const timer = setTimeout(() => { setNudged(last.id); setNudge(true); }, 1200);
    return () => clearTimeout(timer);
  }, [missed, last?.id, nudged]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = (next: Scenario | undefined, prompt: string) => {
    const id = nextId.current++;
    setNudge(false);
    setView("chat");
    if (next) setChosen(next.id);
    setTurns((all) => [
      ...all.map((turn) => (finished(turn) ? turn : { ...turn, stopped: true })),
      { id, scenario: next, prompt, effort: Number(effort), step: 0, state: {}, startedAt: Date.now() },
    ]);
  };
  const stop = () => { if (last) patch(last.id, () => ({ stopped: true })); };
  const send = () => {
    const text = draft.trim();
    if (!text || running) return;
    const known = SCENARIOS.find((s) => text === s.copy[locale].prompt || text.startsWith(`/${s.id}`));
    start(known, known && text.startsWith("/") ? known.copy[locale].prompt : text);
    setDraft("");
  };
  const reset = () => { setTurns([]); setNudge(false); setView("chat"); };

  // One identity, so finished parts are not redrawn while a later one streams.
  const renderContent = useCallback<NonNullable<AgentReplyProps["renderContent"]>>((text, { streaming, sources }) => (
    <MarkdownRenderer
      content={text}
      streaming={streaming}
      renderLink={({ href }) => {
        const index = sources?.findIndex((source) => source.id === parseCitationHref(href)) ?? -1;
        if (index < 0) return undefined;
        const source = sources![index];
        return <InlineCitation label={String(index + 1)} title={source.name} meta={source.domain} />;
      }}
    />
  ), []);

  const reply = (turn: Turn): Partial<AgentChatMessage> => {
    const run = turn.scenario;
    if (!run) return { content: c.fallback };
    const stopped = Boolean(turn.stopped) && !finished(turn);
    const stoppedPart = { id: "stopped", type: "node" as const, node: <p className="text-sm text-muted-foreground">{c.stoppedText}</p> };
    const stoppedStatus = { label: c.stopped, phase: "cancelled" as const };
    if (turn.step === 0) {
      return stopped
        ? { status: stoppedStatus, parts: [stoppedPart] }
        : { footer: <AgentLoading label={c.connecting} startedAt={turn.startedAt} formatElapsed={(s) => `${s.toFixed(1)} s`} /> };
    }
    const drawn = run.reply({
      copy: run.copy[locale],
      step: turn.step,
      state: turn.state,
      stopped,
      effort: turn.effort,
      toolsLabels: { summary: ({ tools }) => c.toolSummary(tools) },
      status: (at) => (turn.step > at ? "done" : stopped ? "cancelled" : "running"),
      live: (at) => turn.step === at && !stopped,
      set: (change) => patch(turn.id, (t) => ({ state: { ...t.state, ...change } })),
      go: (change, to) => patch(turn.id, (t) => ({ state: { ...t.state, ...change }, step: to ?? t.step + 1 })),
      stop: () => patch(turn.id, () => ({ stopped: true })),
      openArtifact: (title, markdown) => setArtifact({ title, markdown }),
    });
    const waiting = !stopped && run.beats[turn.step] === "wait";
    const text = drawn.parts.flatMap((part) => (part.type === "text" ? [part.content] : [])).join("\n\n");
    return {
      parts: stopped ? [...drawn.parts, stoppedPart] : drawn.parts,
      sources: drawn.sources,
      sourcesLabels: drawn.sources ? { summary: c.sourcesSummary(drawn.sources.length) } : undefined,
      status: stopped ? stoppedStatus : waiting ? { label: c.waiting, phase: "waiting", active: false } : finished(turn) ? undefined : drawn.activity,
      // An approval inside a part without its own handlers moves the script on.
      onApprove: () => patch(turn.id, (t) => ({ state: { ...t.state, decision: "approved" }, step: t.step + 1 })),
      onReject: () => patch(turn.id, (t) => ({ state: { ...t.state, decision: "rejected" }, step: t.step + 1 })),
      actions: finished(turn) ? (
        <>
          <IconButton size="sm" label={c.copy} icon={<Copy className="size-3.5" />} onClick={() => { void navigator.clipboard?.writeText(text).then(() => toast.success(c.copied)); }} />
          <IconButton size="sm" label={c.retry} icon={<RotateCcw className="size-3.5" />} onClick={() => { if (!running) start(run, turn.prompt); }} />
        </>
      ) : undefined,
    };
  };

  const messages: AgentChatMessage[] = turns.flatMap((turn): AgentChatMessage[] => [
    { id: `u${turn.id}`, role: "user", content: turn.prompt },
    { id: `a${turn.id}`, role: "assistant", name: c.assistant, ...reply(turn) },
  ]);

  const commands: ChatComposerCommand[] = SCENARIOS.map((s) => ({ id: s.id, label: s.id, description: s.copy[locale].tab, insertText: s.copy[locale].prompt }));
  const nudgeWords = learning.copy[locale].nudge;

  const header = (
    <div className="border-b border-border">
      <ChatHeader
        left={
          <div className="flex min-w-0 items-center gap-2.5">
            <span ref={setNudgeAnchor} className="shrink-0"><IconTile size={32}><Bot /></IconTile></span>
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
      {view === "chat" && (
        <NavTabs className="border-b border-hairline px-3 py-0.5" ariaLabel={c.scenarios} activeKey={chosen} onChange={(next) => { reset(); setChosen(next as typeof chosen); }} tabs={SCENARIOS.map((s) => ({ key: s.id, label: s.copy[locale].tab }))} />
      )}
    </div>
  );

  return (
    <div data-testid="agent-workspace" className="flex h-[min(780px,85vh)] min-h-[600px] w-full flex-col overflow-hidden rounded-2xl border border-border bg-background text-left">
      {view === "chat" ? (
        <AgentChat
          header={header}
          messages={messages}
          jumpToLatestLabel={c.jump}
          renderContent={renderContent}
          empty={
            <ChatEmptyState
              title={words.greeting}
              subtitle={words.intro}
              suggestions={[words.prompt]}
              onSuggest={() => start(scenario, words.prompt)}
              labels={{ suggestions: c.suggestions }}
            />
          }
          composer={{
            value: draft,
            onChange: setDraft,
            onSend: send,
            onStop: stop,
            loading: running,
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
                    <Gauge aria-hidden className="size-3.5" />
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
              {view === "memory" ? <MemoryView copy={c} forgotten={forgotten} setForgotten={setForgotten} /> : <UsageView copy={c} />}
            </div>
          </div>
        </>
      )}
      {nudge && view === "chat" && (
        <ChatNudgeBubble
          anchor={nudgeAnchor}
          placement="bottom"
          label={nudgeWords.label}
          text={nudgeWords.text}
          action={{ label: nudgeWords.action, onClick: () => { setNudge(false); setArtifact({ title: learning.copy[locale].sources[0].name, markdown: learning.copy[locale].answer.replace(/ \[\d\]\(#[^)]*\)/g, "") }); } }}
          onDismiss={() => setNudge(false)}
          autoDismissMs={12_000}
          labels={{ dismiss: nudgeWords.dismiss, reply: nudgeWords.reply }}
        />
      )}
      <Dialog open={artifact !== null} onOpenChange={(open) => { if (!open) setArtifact(null); }}>
        <DialogContent closeLabel={c.close} aria-describedby={undefined}>
          <DialogHeader><DialogTitle>{artifact?.title}</DialogTitle></DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto">{artifact && <MarkdownRenderer content={artifact.markdown} />}</div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
