"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Bot, Database, FileCode2, FileText, Globe, Hand, HardDrive, History, Server, ShieldAlert, ShieldCheck, SquarePen, Telescope, WifiOff, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, IconButton, Sheet } from "yunui";
import { AgentChat, AgentLoading, ContextMeter, UsageDialog, type AgentChatEntry, type AgentChatMessage, type AgentReplyPart, type AgentReplyProps } from "yunui/ai";
import { ChatAttachment, ChatAttachmentList, ChatEmptyState, ChatHeader, ChatNudgeBubble, ReplyNotice, parseCitationHref, type ChatComposerCommand, type ChatComposerConnector, type MessageRating } from "yunui/chat";
import { ConversationList, type Conversation } from "yunui/conversations";
import { InlineCitation, MarkdownRenderer } from "yunui/content";
import { BRAND_ICONS } from "yunui/patterns";
import { useLocale } from "@/app/locale-provider";
import { AGENT_WORKSPACE_COPY } from "./agent-workspace-copy";
import { browsing } from "./agent-scenarios/browsing";
import { coding } from "./agent-scenarios/coding";
import { learning } from "./agent-scenarios/learning";
import { canReason, DEFAULT_MODEL, modelItems, usageOf } from "./agent-scenarios/models";
import { operations } from "./agent-scenarios/operations";
import { research } from "./agent-scenarios/research";
import { THINK_MS, type RunState, type Scenario } from "./agent-scenarios/types";

const brand = (mark: ReactNode) => <span className="flex size-4 items-center justify-center [&_svg]:size-4">{mark}</span>;
const SOURCE_ICONS: Record<string, ReactNode> = {
  range: <FileCode2 className="size-4" />,
  booking: <FileText className="size-4" />,
  runbook: <FileText className="size-4" />,
  github: brand(BRAND_ICONS.github.mark),
  drive: <HardDrive className="size-4" />,
  calendar: brand(BRAND_ICONS.googleCalendar.mark),
};

/** The first one is what the page shows; learning is one small case, so it is last. */
const SCENARIOS = [coding, research, operations, browsing, learning] as unknown as Scenario[];

type ToolId = "web" | "research";
/** What each scripted run is called after "/". */
const COMMAND_NAMES: Record<string, string> = { coding: "fix", research: "research", operations: "triage", browsing: "book", learning: "study" };
const TOOL_ICONS = { web: Globe, research: Telescope };
const TOOL_IDS = Object.keys(TOOL_ICONS) as ToolId[];
const CONNECTOR_ICONS: Record<string, ReactNode> = { github: SOURCE_ICONS.github, drive: SOURCE_ICONS.drive, calendar: SOURCE_ICONS.calendar, database: <Database />, internal: <Server /> };
const CONNECTORS: Pick<ChatComposerConnector, "id" | "status" | "enabled">[] = [
  { id: "github", status: "connected", enabled: true },
  { id: "drive", status: "connected", enabled: true },
  { id: "calendar", status: "connected", enabled: false },
  { id: "database", status: "disconnected" },
  { id: "internal", status: "failed" },
];
const MODE_ICONS = { ask: <Hand />, auto: <ShieldCheck />, full: <ShieldAlert /> };
/** Runs that stop for a permission, not for an answer only the user has. */
const ASKS_PERMISSION = ["coding", "operations"];

interface DemoFile {
  id: number;
  name: string;
  size: number;
  /** An object URL, for pictures only. */
  url?: string;
}

/** One exchange. `step` is how far its script has run; the screen is drawn from it. */
interface Turn {
  id: number;
  scenario?: Scenario;
  prompt: string;
  effort: number;
  model: string;
  files: DemoFile[];
  sources: string[];
  tools: ToolId[];
  step: number;
  state: RunState;
  stopped?: boolean;
  startedAt: number;
  /** A scripted answer of plain words: a follow-up, or an exchange from the history. */
  answer?: string;
  /** The other takes of this turn (edited, tried again), each with what followed it. `at` is the one shown. */
  takes?: Turn[][];
  at?: number;
}

const finished = (turn: Turn) => !turn.scenario || turn.step >= turn.scenario.beats.length;

const DAY = 86_400_000;
/** The history beside the chat: the scripted runs are conversations like any other; two older ones are on file. */
const HISTORY: { id: string; ago: number; pinned?: boolean }[] = [
  { id: "coding", ago: 0 }, { id: "research", ago: 0 }, { id: "operations", ago: 0 }, { id: "browsing", ago: 1 }, { id: "learning", ago: 1 },
  { id: "notes", ago: 3, pinned: true }, { id: "invoice", ago: 12 },
];

/**
 * An agent workspace on YunUI's public components, run by scripts instead of a model. Every reply is drawn by
 * `AgentChat` from ordered `parts`; this file only keeps state and moves it along on a timer.
 */
export function AgentWorkspaceDemo() {
  const locale = useLocale();
  const c = AGENT_WORKSPACE_COPY[locale];
  const [chat, setChat] = useState<string>(SCENARIOS[0].id);
  const [chosen, setChosen] = useState(SCENARIOS[0].id);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [now] = useState(() => Date.now());
  const [history, setHistory] = useState(HISTORY.map((item) => ({ ...item, title: undefined as string | undefined })));
  const kept = useRef(new Map<string, Turn[]>());
  const deleted = useRef(new Map<string, (typeof history)[number]>());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [offline, setOffline] = useState(false);
  const [queue, setQueue] = useState<{ id: string; text: string }[]>([]);
  const [pastes, setPastes] = useState<{ id: string; name: string; meta: string; text: string }[]>([]);
  const [quote, setQuote] = useState<{ text: string; messageId?: string }>();
  const [quotes, setQuotes] = useState<Record<number, { text: string; messageId?: string }>>({});
  const [ratings, setRatings] = useState<Record<number, MessageRating | null>>({});
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [effort, setEffort] = useState("2");
  const [files, setFiles] = useState<DemoFile[]>([]);
  const [sources, setSources] = useState<string[]>([]);
  const [tools, setTools] = useState<ToolId[]>([]);
  const [connectors, setConnectors] = useState(CONNECTORS);
  const [mode, setMode] = useState("auto");
  const [recording, setRecording] = useState(false);
  const [usageOpen, setUsageOpen] = useState(false);
  const [artifact, setArtifact] = useState<{ title: string; markdown?: string; image?: string } | null>(null);
  const [nudged, setNudged] = useState<number | null>(null);
  const [nudge, setNudge] = useState(false);
  const [nudgeAnchor, setNudgeAnchor] = useState<HTMLElement | null>(null);
  const nextId = useRef(1);
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((url) => URL.revokeObjectURL(url)), []);
  const scenario = SCENARIOS.find((s) => s.id === chosen) ?? SCENARIOS[0];
  const words = scenario.copy[locale];

  const patch = useCallback((id: number, change: (turn: Turn) => Partial<Turn>) => setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...change(turn) } : turn))), []);

  // Only the last turn can still be moving: starting another one stops the rest.
  const last = turns[turns.length - 1];
  const beat = last && !last.stopped && !finished(last) ? last.scenario!.beats[last.step] : undefined;
  const granted = beat === "wait" && mode === "full" && ASKS_PERMISSION.includes(last!.scenario!.id);
  const running = beat !== undefined && (beat !== "wait" || granted);
  const delay = beat === "think" ? THINK_MS[last!.effort] : typeof beat === "number" ? beat : undefined;
  const paused = last?.state.paused;
  useEffect(() => {
    if (delay === undefined || paused || !last) return;
    const timer = setTimeout(() => patch(last.id, (turn) => ({ step: turn.step + 1 })), delay);
    return () => clearTimeout(timer);
  }, [last?.id, last?.step, delay, paused, patch]); // eslint-disable-line react-hooks/exhaustive-deps

  // With full access the script's permission is given for the user.
  useEffect(() => {
    if (!granted || !last) return;
    const timer = setTimeout(() => patch(last.id, (turn) => ({ state: { ...turn.state, decision: "approved" }, step: turn.step + 1 })), 500);
    return () => clearTimeout(timer);
  }, [granted, last?.id, patch]); // eslint-disable-line react-hooks/exhaustive-deps

  // A simulated sign-in.
  const connecting = connectors.find((item) => item.status === "connecting")?.id;
  useEffect(() => {
    if (!connecting) return;
    const timer = setTimeout(() => setConnectors((all) => all.map((item) => (item.status === "connecting" ? { ...item, status: "connected", enabled: true } : item))), 1400);
    return () => clearTimeout(timer);
  }, [connecting]);

  // A quiz with a mistake is followed, a moment later, by one offer to go over it.
  const missed = last?.state.results?.some((r) => !r.correct);
  useEffect(() => {
    if (!missed || !last || nudged === last.id) return;
    const timer = setTimeout(() => { setNudged(last.id); setNudge(true); }, 1200);
    return () => clearTimeout(timer);
  }, [missed, last?.id, nudged]); // eslint-disable-line react-hooks/exhaustive-deps

  // A simulated recording: after a moment, or when pressed again, it becomes draft text.
  const heard = useCallback(() => {
    setRecording(false);
    setDraft((text) => (text ? `${text.trimEnd()} ${c.voiceText}` : c.voiceText));
  }, [c.voiceText]);
  useEffect(() => {
    if (!recording) return;
    const timer = setTimeout(heard, 2000);
    return () => clearTimeout(timer);
  }, [recording, heard]);

  const addFiles = (picked: File[]) => setFiles((all) => [...all, ...picked.map((file): DemoFile => {
    const url = file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined;
    if (url) urls.current.push(url);
    return { id: nextId.current++, name: file.name, size: file.size, url };
  })]);

  const make = (next: Scenario | undefined, prompt: string, given: Partial<Turn> = {}): Turn => ({
    scenario: next, prompt, files: [], sources: [], model, tools, step: 0, state: {}, ...given,
    id: nextId.current++, effort: canReason(given.model ?? model) ? Number(effort) : 0, startedAt: Date.now(),
  });
  const halt = (list: Turn[]) => list.map((turn) => (finished(turn) ? turn : { ...turn, stopped: true }));
  const start = (next: Scenario | undefined, prompt: string, given: Partial<Turn> = {}) => {
    const turn = make(next, prompt, given);
    setNudge(false);
    if (next) setChosen(next.id);
    setTurns((all) => [...halt(all), turn]);
    return turn;
  };
  /** Another take of the turn at `index`: the one shown is put aside with what followed it. */
  const retake = (index: number, change: Partial<Turn>) => {
    const old = turns[index];
    const takes = old.takes ?? [turns.slice(index)];
    const stored = takes.map((tail, i) => (i === (old.at ?? 0) ? halt(turns.slice(index)) : tail));
    const turn = make(old.scenario, change.prompt ?? old.prompt, { files: old.files, sources: old.sources, model: old.model, ...change });
    setTurns([...halt(turns.slice(0, index)), { ...turn, answer: old.answer, takes: [...stored, [turn]], at: stored.length }]);
  };
  const show = (index: number, at: number) => {
    const old = turns[index];
    const stored = old.takes!.map((tail, i) => (i === (old.at ?? 0) ? halt(turns.slice(index)) : tail));
    const [head, ...rest] = stored[at];
    setTurns([...turns.slice(0, index), { ...head, takes: stored, at }, ...rest]);
  };
  const stop = () => { if (last) patch(last.id, () => ({ stopped: true })); };

  /** What a message sets off: a scripted run, a scripted follow-up, or the word that this is a demo. */
  const deliver = (text: string, given: Partial<Turn> = {}) => {
    const known = SCENARIOS.find((s) => text === s.copy[locale].prompt || text.startsWith(`/${s.id}`));
    const more = Object.values(c.follow).find(([ask]) => ask === text);
    return start(known, known && text.startsWith("/") ? known.copy[locale].prompt : text, { ...given, answer: more?.[1] });
  };
  const send = () => {
    const text = [draft.trim(), ...pastes.map((paste) => paste.text)].filter(Boolean).join("\n\n");
    if (!text && !files.length) return;
    // while a reply runs, or with no connection, it waits its turn
    if (running || offline) setQueue((all) => [...all, { id: `w${nextId.current++}`, text }]);
    else {
      const turn = deliver(text, { files, sources });
      if (quote) setQuotes((all) => ({ ...all, [turn.id]: quote }));
    }
    setDraft("");
    setFiles([]);
    setSources([]);
    setPastes([]);
    setQuote(undefined);
    setRecording(false);
  };
  useEffect(() => {
    if (running || offline || beat === "wait" || !queue.length) return;
    const [head, ...rest] = queue;
    const timer = setTimeout(() => { setQueue(rest); deliver(head.text); }, 600);
    return () => clearTimeout(timer);
  }, [running, offline, beat, queue]); // eslint-disable-line react-hooks/exhaustive-deps

  const clear = () => { setNudge(false); setDraft(""); setFiles([]); setSources([]); setPastes([]); setQueue([]); setQuote(undefined); setRecording(false); };
  const reset = () => { setTurns([]); clear(); };
  const titleOf = (id: string) => history.find((item) => item.id === id)?.title ?? c.chats[id] ?? c.newChat;
  /** An older conversation is on file as one finished exchange. */
  const onFile = (id: string): Turn[] => (c.saved[id] ? [make(undefined, c.saved[id][0], { answer: c.saved[id][1] })] : []);
  const open = (id: string) => {
    setHistoryOpen(false);
    if (id === chat) return;
    kept.current.set(chat, halt(turns));
    setChat(id);
    setTurns(kept.current.get(id) ?? onFile(id));
    const known = SCENARIOS.find((s) => s.id === id);
    if (known) setChosen(known.id);
    clear();
  };
  const branch = (index: number) => {
    const id = `branch-${nextId.current++}`;
    kept.current.set(chat, halt(turns));
    setHistory((all) => [{ id, ago: 0, title: c.branchOf(titleOf(chat)) }, ...all]);
    setChat(id);
    setTurns(halt(turns.slice(0, index + 1)));
    clear();
  };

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

  const fileList = (list: DemoFile[], label: string, remove?: (id: number) => void) => (
    <ChatAttachmentList label={label} className={remove ? "pt-1.5" : "mb-1.5"}>
      {list.map((file) => (
        <ChatAttachment
          key={file.id}
          size={file.url ? "lg" : "sm"}
          name={file.name}
          meta={file.url ? undefined : `${Math.max(1, Math.round(file.size / 1024))} KB`}
          // eslint-disable-next-line @next/next/no-img-element
          preview={file.url ? <img src={file.url} alt="" /> : undefined}
          onOpen={file.url ? () => setArtifact({ title: file.name, image: file.url }) : undefined}
          openLabel={c.openFile(file.name)}
          actions={remove ? <IconButton size="xs" label={c.removeFile(file.name)} icon={<X className="size-3" />} onClick={() => remove(file.id)} /> : undefined}
        />
      ))}
    </ChatAttachmentList>
  );

  /** What the turn was given: the tools that were on, and what was attached or named. */
  const contextPart = (turn: Turn): AgentReplyPart[] => {
    const read = [...turn.files.map((f) => f.name), ...turn.sources.map((id) => c.sources.find((s) => s[0] === id)?.[1] ?? id)];
    const did = { web: [c.did.web, c.did.webWhat, "globe"], research: [c.did.research, c.did.researchWhat, "search"] } as const;
    const entries = [
      ...turn.tools.map((id) => ({ kind: "tool" as const, id, verb: did[id][0], summary: did[id][1], icon: did[id][2], status: "done" as const })),
      ...(read.length ? [{ kind: "tool" as const, id: "read", verb: c.did.read, summary: read.join(", "), icon: "file" as const, status: "done" as const }] : []),
    ];
    return entries.length ? [{ id: "context", type: "tools", entries, labels: { summary: ({ tools: n }) => c.toolSummary(n) } }] : [];
  };

  const models = modelItems(c);
  const bar = (turn: Turn, index: number, text: string): AgentChatMessage["actionBar"] => ({
    copy: text,
    onRetry: (id) => retake(index, id ? { model: id } : {}),
    retryModels: models.filter((item) => item.id !== turn.model).slice(0, 3).map(({ id, label }) => ({ id, label })),
    onBranch: () => branch(index),
    rating: ratings[turn.id] ?? null,
    onRate: (rating) => setRatings((all) => ({ ...all, [turn.id]: rating })),
    reasons: c.reasons,
    labels: { copy: c.copy, copied: c.copied, retry: c.retry, ...c.actionLabels },
  });

  const reply = (turn: Turn, index: number): Partial<AgentChatMessage> => {
    const run = turn.scenario;
    const given = contextPart(turn);
    if (turn.answer !== undefined) return { parts: [...given, { id: "answer", type: "text", content: turn.answer }], actionBar: bar(turn, index, turn.answer) };
    if (!run) return { parts: [...given, { id: "fallback", type: "text", content: c.fallback }] };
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
      parts: [...given, ...drawn.parts, ...(stopped ? [stoppedPart] : [])],
      sources: drawn.sources,
      sourcesLabels: drawn.sources ? { summary: c.sourcesSummary(drawn.sources.length) } : undefined,
      status: stopped ? stoppedStatus : waiting ? { label: c.waiting, phase: "waiting", active: false } : finished(turn) ? undefined : drawn.activity,
      // An approval inside a part without its own handlers moves the script on.
      onApprove: () => patch(turn.id, (t) => ({ state: { ...t.state, decision: "approved" }, step: t.step + 1 })),
      onReject: () => patch(turn.id, (t) => ({ state: { ...t.state, decision: "rejected" }, step: t.step + 1 })),
      actionBar: finished(turn) ? bar(turn, index, text) : undefined,
    };
  };

  const messages = turns.flatMap((turn, index): AgentChatEntry[] => {
    const before = turns[index - 1];
    const versions = turn.takes && turn.takes.length > 1 ? { index: turn.at ?? 0, count: turn.takes.length, onChange: (at: number) => show(index, at) } : undefined;
    // an edited message keeps its switcher by the message, a retried reply by the reply
    const edited = versions && new Set(turn.takes!.map((tail) => tail[0].prompt)).size > 1;
    const newest = index === turns.length - 1 && finished(turn) && !queue.length && !offline;
    const follow = c.follow[chat];
    return [
      ...(c.saved[chat] && index === 0 ? [{ id: "day", role: "marker" as const, kind: "date" as const, date: now - (history.find((item) => item.id === chat)?.ago ?? 0) * DAY }] : []),
      ...(before && before.model !== turn.model ? [{ id: `m${turn.id}`, role: "marker" as const, kind: "model" as const, label: c.modelNow(models.find((item) => item.id === turn.model)?.label ?? turn.model) }] : []),
      {
        id: `u${turn.id}`, role: "user", content: turn.prompt, quote: quotes[turn.id],
        attachments: turn.files.length ? fileList(turn.files, c.files) : undefined,
        edit: { onSubmit: (prompt) => retake(index, { prompt }), disabled: running },
        versions: edited ? versions : undefined,
      },
      {
        id: `a${turn.id}`, role: "assistant", name: c.assistant, ...reply(turn, index),
        versions: edited ? undefined : versions,
        followUps: newest && follow && !turn.answer && turn.scenario ? [follow[0]] : undefined,
        onFollowUp: (ask) => deliver(ask),
      },
    ];
  });

  const commands: ChatComposerCommand[] = SCENARIOS.map((s) => ({ id: s.id, label: COMMAND_NAMES[s.id] ?? s.id, description: s.copy[locale].prompt, insertText: s.copy[locale].prompt }));
  const nudgeWords = learning.copy[locale].nudge;
  const toolItems = TOOL_IDS.map((id) => {
    const Icon = TOOL_ICONS[id];
    return { id, label: c.toolNames[id], icon: <Icon />, active: tools.includes(id), onToggle: () => setTools((on) => (on.includes(id) ? on.filter((t) => t !== id) : [...on, id])) };
  });
  const connectorItems = connectors.map((item): ChatComposerConnector => {
    const [label, note] = c.connectorList[item.id];
    const joined = item.status === "connected" && CONNECTORS.find((was) => was.id === item.id)?.status !== "connected";
    return { ...item, label, description: item.status === "connecting" ? undefined : joined ? c.connectedNote : note, icon: CONNECTOR_ICONS[item.id] };
  });
  const conversations: Conversation[] = history.map((item) => ({
    id: item.id,
    title: titleOf(item.id),
    pinned: item.pinned,
    updatedAt: now - item.ago * DAY,
    running: item.id === chat && running,
    text: c.saved[item.id]?.[1],
  }));
  const conversationList = (
    <ConversationList
      items={conversations}
      activeId={chat}
      now={now}
      locale={locale}
      searchable
      labels={c.listLabels}
      onSelect={open}
      onRename={(id, title) => setHistory((all) => all.map((item) => (item.id === id ? { ...item, title } : item)))}
      onPin={(id, pinned) => setHistory((all) => all.map((item) => (item.id === id ? { ...item, pinned } : item)))}
      onDelete={(id) => {
        const item = history.find((each) => each.id === id);
        if (item) deleted.current.set(id, item);
        setHistory((all) => all.filter((each) => each.id !== id));
      }}
      onRestore={(id) => { const item = deleted.current.get(id); if (item) setHistory((all) => [...all, item]); }}
    />
  );
  const usage = usageOf(c, turns, model, [...toolItems.filter((tool) => tool.active), ...connectorItems.filter((item) => item.enabled)]);

  const header = (
    <ChatHeader
      left={
        <div className="flex min-w-0 items-center gap-2.5">
          <span ref={setNudgeAnchor} className="shrink-0"><Bot aria-hidden className="size-4 text-muted-foreground" /></span>
          <div className="min-w-0">
            <span className="block truncate text-sm font-medium" title={titleOf(chat)}>{titleOf(chat)}</span>
            <span className="block truncate text-xs text-muted-foreground max-sm:hidden">{c.subtitle}</span>
          </div>
        </div>
      }
      actions={
        <div className="flex items-center gap-1">
          <IconButton size="sm" label={c.history} className="lg:hidden" icon={<History className="size-4" />} onClick={() => setHistoryOpen(true)} />
          <IconButton size="sm" label={c.disconnect} aria-pressed={offline} className={offline ? "bg-selected" : undefined} icon={<WifiOff className="size-4" />} onClick={() => setOffline((on) => !on)} />
          <IconButton size="sm" label={c.newChat} icon={<SquarePen className="size-4" />} onClick={reset} />
        </div>
      }
    />
  );

  return (
    <div data-testid="agent-workspace" className="flex h-[min(780px,85vh)] min-h-[600px] w-full overflow-hidden rounded-2xl border border-border bg-background text-left">
      {/* told apart by its ground, not by a line through the card */}
      <div className="w-60 shrink-0 bg-muted-soft p-2 max-lg:hidden">{conversationList}</div>
      <Sheet open={historyOpen} onClose={() => setHistoryOpen(false)} title={c.history}>
        <div className="h-[70dvh]">{conversationList}</div>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
      <AgentChat
        header={header}
        messages={messages}
        list={{ onQuote: (selection) => setQuote(selection), labels: { quote: c.quoteLabel } }}
        notices={offline ? <ReplyNotice placement="dock" reason="offline" title={c.offline} detail={c.offlineDetail} labels={c.noticeLabels} onRetry={() => setOffline(false)} /> : undefined}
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
          sendWhileLoading: true,
          queue: {
            items: queue,
            onEdit: (id, text) => setQueue((all) => all.map((item) => (item.id === id ? { ...item, text } : item))),
            onRemove: (id) => setQueue((all) => all.filter((item) => item.id !== id)),
            onReorder: (ids) => setQueue((all) => ids.map((id) => all.find((item) => item.id === id)!)),
          },
          longPaste: {
            over: 600,
            items: pastes,
            onPaste: (text) => setPastes((all) => [...all, { id: `p${nextId.current++}`, name: c.pastedText, meta: c.characters(text.length), text }]),
            onRemove: (id) => setPastes((all) => all.filter((item) => item.id !== id)),
          },
          quote: quote && { text: quote.text, onRemove: () => setQuote(undefined) },
          minRows: 1,
          placeholder: c.placeholder,
          attach: true,
          onFiles: addFiles,
          allowSendEmpty: files.length > 0 || pastes.length > 0,
          attachments: files.length ? fileList(files, c.pendingFiles, (id) => setFiles((all) => all.filter((f) => f.id !== id))) : undefined,
          sourceItems: c.sources.map(([id, label, description]) => ({ id, label, description, icon: SOURCE_ICONS[id] })),
          selectedSourceIds: sources,
          onSourceToggle: (id, on) => setSources((all) => (on ? [...all.filter((s) => s !== id), id] : all.filter((s) => s !== id))),
          commandItems: commands,
          tools: toolItems,
          connectors: {
            items: connectorItems,
            onToggle: (id, enabled) => setConnectors((all) => all.map((item) => (item.id === id ? { ...item, enabled } : item))),
            onConnect: (id) => setConnectors((all) => all.map((item) => (item.id === id ? { ...item, status: "connecting" } : item))),
          },
          modes: { value: mode, onChange: setMode, label: c.permissions, options: (["ask", "auto", "full"] as const).map((id) => ({ value: id, label: c.modes[id][0], description: c.modes[id][1], icon: MODE_ICONS[id], caution: id === "full" })) },
          meter: <ContextMeter {...usage.context} labels={c.usageLabels} onOpenDetails={() => setUsageOpen(true)} />,
          modelItems: modelItems(c),
          selectedModelId: model,
          onModelChange: setModel,
          effort: canReason(model) ? { value: effort, onChange: setEffort, label: c.effort, options: c.efforts.map((label, i) => ({ value: String(i), label })) } : undefined,
          recording,
          onVoice: () => (recording ? heard() : setRecording(true)),
          labels: {
            prompt: c.prompt, send: c.send, stop: c.stop, model: c.model,
            commands: c.commandsLabel, noMatchingCommands: c.noCommands,
            sources: c.sourcesMenu, noMatchingSources: c.noSources, removeSource: c.removeFile,
            attach: c.attach, more: c.more, tools: c.tools, voice: c.voice,
            connectors: c.connectors, connectorsOn: c.connectorsOn, connect: c.connect, reconnect: c.reconnect, connecting: `${c.connecting}…`,
            searchModels: c.searchModels, noMatchingModels: c.noModels,
            ...c.composerExtra,
          },
        }}
      />
      </div>
      {nudge && (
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
          <div className="max-h-[60vh] overflow-y-auto">
            {artifact?.image
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={artifact.image} alt={artifact.title} className="max-w-full rounded-xl" />
              : artifact?.markdown !== undefined && <MarkdownRenderer content={artifact.markdown} />}
          </div>
        </DialogContent>
      </Dialog>
      <UsageDialog open={usageOpen} onOpenChange={setUsageOpen} {...usage} labels={c.usageLabels} />
    </div>
  );
}
