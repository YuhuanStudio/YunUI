"use client";

import * as React from "react";
import { useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "../lib/cn";
import { sameNode, useSteady } from "../lib/unchanged";
import {
  ChatComposer,
  type ChatComposerProps,
} from "../chat/chat-composer";
import { ChatEmptyState } from "../chat/chat-empty-state";
import type { ChatMarkerProps } from "../chat/chat-marker";
import { ChatLocaleContext, ChatTime } from "../chat/chat-time";
import { fetched } from "../chat/fetched";
import type { MessageActionsProps } from "../chat/message-actions";
import { MessageActionsContext } from "../chat/message-actions-context";
import type { ReplyNoticeProps } from "../chat/reply-notice";
import { SuggestionList } from "../chat/suggestion-list";
import { useCalendarLocale } from "../primitives/calendar-locale";
import { ChatMessage } from "../chat/chat-message";
import { MessageEditButton, MessageEditor, MessageVersions, type MessageEditorLabels, type MessageVersionsProps } from "../chat/message-edit";
import { ChatMessageList, type ChatMessageListHandle, type ChatMessageListProps } from "../chat/chat-message-list";
import { ChatQuote } from "../chat/chat-quote";
import { ChatSources, type ChatSourcesLabels } from "../chat/chat-sources";
import type { StreamingSource } from "../chat/chat-streaming-text";
import { useStreamReveal } from "../chat/use-stream-reveal";
import type { AgentJobCardProps } from "./agent-job-card";
import { AgentPlan, type AgentPlanProps } from "./agent-plan";
import { AgentRunStatus, type AgentRunState } from "./agent-run-status";
import type { ArtifactCardProps } from "./artifact-card";
import {
  AgentTimeline,
  type AgentTimelineEntry,
  type AgentTimelineLabels,
  type AgentTimelineProps,
} from "./agent-timeline";
import type { ApprovalQuestionProps } from "./approval-question";
import type { TokenConfidenceProps } from "../patterns/token-confidence";
import type { JsonViewProps } from "./json-view";
import { ThinkingBlock, type ThinkingBlockLabels, type ThinkingBlockStep } from "./thinking-block";

// What only some threads draw is fetched when a thread first has it.
const MessageActions = fetched<MessageActionsProps>(() => import("../chat/message-actions").then((m) => m.MessageActions), <span aria-hidden className="inline-block h-6" />);
const ReplyNotice = fetched<ReplyNoticeProps>(() => import("../chat/reply-notice").then((m) => m.ReplyNotice));
const ChatMarker = fetched<ChatMarkerProps>(() => import("../chat/chat-marker").then((m) => m.ChatMarker), <div aria-hidden className="h-8" />);

const ApprovalQuestion = fetched<ApprovalQuestionProps>(() => import("./approval-question").then((m) => m.ApprovalQuestion));
const ArtifactCard = fetched<ArtifactCardProps>(() => import("./artifact-card").then((m) => m.ArtifactCard), <div aria-hidden className="h-12" />);
const AgentJobCard = fetched<AgentJobCardProps>(() => import("./agent-job-card").then((m) => m.AgentJobCard), <div aria-hidden className="h-12" />);
const JsonView = fetched<JsonViewProps>(() => import("./json-view").then((m) => m.JsonView));
const TokenConfidence = fetched<TokenConfidenceProps>(() => import("../patterns/token-confidence").then((m) => m.TokenConfidence));

/** The one activity the run is in now, shown beside the assistant's name. Host-owned; `elapsed` is a host-formatted string. */
export interface AgentChatStatus {
  label: string;
  phase?: AgentRunState;
  active?: boolean;
  elapsed?: string;
}

/** The model's reasoning for a reply. While it streams with no answer yet the block is open, then it folds; a click wins. */
export interface AgentChatReasoning {
  content: string;
  /** Reasoning text is still arriving. */
  streaming?: boolean;
  /** "Thought for 4 s", once reasoning has finished. */
  doneLabel?: string;
  steps?: readonly ThinkingBlockStep[];
  labels?: ThinkingBlockLabels;
  /** Set it to hold the block open or shut. Left out, it is open while it streams with no answer yet, and a click wins. */
  open?: boolean;
  /** A click asked for this state. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * One piece of a reply that alternates between words and work. `id` must be stable: it keeps a part's open state and
 * its streaming position. A part is redrawn only when one of its own fields changes, so keep the arrays and callbacks
 * of finished parts (and `renderContent`) identical between renders.
 */
export type AgentReplyPart = { id: string } & (
  | { type: "text"; content: string; streaming?: boolean }
  | ({ type: "reasoning" } & AgentChatReasoning)
  /** An `AgentTimeline`, with all its props. Its handlers win over the reply's, for this part's approvals. */
  | ({ type: "tools"; entries: AgentTimelineEntry[] } & Omit<AgentTimelineProps, "blocks">)
  | ({ type: "plan" } & AgentPlanProps)
  | ({ type: "question" } & ApprovalQuestionProps)
  | ({ type: "artifact" } & ArtifactCardProps)
  | ({ type: "job" } & AgentJobCardProps)
  | { type: "node"; node: React.ReactNode }
);

export interface AgentReplyProps {
  /** The message this reply belongs to; `renderContent` is given it, so one function serves every row. */
  messageId?: string;
  /**
   * The reply in order: say something, run tools, say more, show a file, ask, go on. When given, it is what the body is
   * made of, and `reasoning`, `tools`, `content` and `questions` are not drawn. `confidence`, `footer`, sources and
   * actions stay at the end.
   */
  parts?: readonly AgentReplyPart[];
  /** The answer text. Paced for display while `streaming`. */
  content?: string;
  /** The answer is still arriving. */
  streaming?: boolean;
  reasoning?: AgentChatReasoning;
  /** Tool calls, tasks and approvals as one AgentTimeline. */
  tools?: AgentTimelineEntry[];
  toolsLabels?: AgentTimelineLabels;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  /** The optional third approval answer (`alwaysLabel` on an approval block). */
  onApproveAlways?: (id: string) => void;
  /** A host-owned question flow (ApprovalQuestion) shown under the timeline. */
  questions?: ApprovalQuestionProps;
  /** Cited pages: they become the "N sources" control on the answer row. */
  sources?: readonly StreamingSource[];
  sourcesLabels?: ChatSourcesLabels;
  /** Answer actions (copy, retry, feedback) on the same row as the sources control. */
  actions?: React.ReactNode;
  /** The ready-made bar (`MessageActions`): copy, try again, rating, read aloud, share, more. It comes after `actions`. */
  actionBar?: MessageActionsProps;
  /** Why the reply is not there or not whole (`ReplyNotice`): a rate limit, a lost connection, stopped part way. */
  notice?: ReplyNoticeProps;
  /** Per-token probabilities for the answer (a `logprobs` reply): shaded text with the top alternatives on hover. */
  confidence?: Pick<TokenConfidenceProps, "tokens" | "labels">;
  /** The answer is structured JSON: once the reply has finished, show it as a collapsible tree with copy instead of text. */
  structured?: Pick<JsonViewProps, "labels" | "invalid" | "onCopy" | "defaultDepth">;
  /** Anything below the answer: notes, limits. */
  footer?: React.ReactNode;
  /** Shown instead of an empty answer once the reply has finished with no text. */
  emptyText?: React.ReactNode;
  /** Render the answer, e.g. with a MarkdownRenderer. Plain pre-wrapped text by default. */
  renderContent?: (text: string, context: { streaming: boolean; sources?: readonly StreamingSource[]; id?: string }) => React.ReactNode;
  /** Render the reasoning text. Plain by default. */
  renderReasoning?: (text: string) => React.ReactNode;
  className?: string;
}

type PartContext = Pick<AgentReplyProps, "messageId" | "renderContent" | "renderReasoning" | "sources" | "structured" | "onApprove" | "onReject" | "onApproveAlways">;

/**
 * What a host builds anew on every render and writes handlers into: the renderers, the actions, the chips and the
 * version switcher.
 * They travel past the row by context, so a row's answer, sources and frame stay as they are and these alone redraw,
 * with the latest ones. The chat's renderers are given once over the whole transcript, a message's own over its row.
 */
type Renderers = Pick<AgentReplyProps, "renderContent" | "renderReasoning">;
const ChatRenderers = React.createContext<Renderers>({});
const RowRenderers = React.createContext<Renderers>({});
const RowParts = React.createContext<{ actions?: React.ReactNode; badges?: React.ReactNode; actionBar?: MessageActionsProps }>({});
function RowActions() {
  return <>{React.useContext(RowParts).actions}</>;
}
function RowBadges() {
  return <>{React.useContext(RowParts).badges}</>;
}
function RowBar({ children }: { children?: React.ReactNode }) {
  const bar = React.useContext(RowParts).actionBar;
  return bar ? <MessageActions {...bar}>{bar.children}{children}</MessageActions> : <>{children}</>;
}

function Answer({ content, streaming, sources, structured, renderContent, messageId }: { content: string; streaming: boolean; messageId?: string } & Pick<PartContext, "sources" | "structured" | "renderContent">) {
  // Word chunks on a frame clock with catch-up: a burst never trails far behind and the renderer only appends.
  const shown = useStreamReveal(content, { active: streaming && !!content });
  const own = React.useContext(RowRenderers).renderContent;
  const chat = React.useContext(ChatRenderers).renderContent;
  const render = own ?? chat ?? renderContent;
  // A host writes `renderContent` inline and rebuilds the sources on every token of another reply. It is asked
  // again, which is cheap, and what it gives back is drawn again only where it differs from last time.
  const body = useSteady(
    structured && !streaming ? <JsonView value={content} {...structured} />
      : render ? <>{render(shown, { streaming, sources, id: messageId })}</>
        : <p className="whitespace-pre-wrap text-sm leading-7">{shown}</p>,
  );
  return body;
}

function Reasoning({ reasoning, defaultOpen, renderReasoning }: { reasoning: AgentChatReasoning; defaultOpen: boolean; renderReasoning?: PartContext["renderReasoning"] }) {
  // Open while it is the live thing, folded after; a click wins.
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const own = React.useContext(RowRenderers).renderReasoning;
  const chat = React.useContext(ChatRenderers).renderReasoning;
  const render = own ?? chat ?? renderReasoning;
  return (
    <ThinkingBlock
      content={reasoning.content}
      isStreaming={Boolean(reasoning.streaming)}
      doneLabel={reasoning.doneLabel}
      steps={reasoning.steps}
      labels={reasoning.labels}
      renderContent={render}
      open={reasoning.open ?? userOpen ?? defaultOpen}
      onOpenChange={(next) => { setUserOpen(next); reasoning.onOpenChange?.(next); }}
    />
  );
}

function PartView({ part, messageId, renderContent, renderReasoning, sources, structured, onApprove, onReject, onApproveAlways }: PartContext & { part: AgentReplyPart }) {
  switch (part.type) {
    case "text":
      return <Answer content={part.content} streaming={Boolean(part.streaming)} sources={sources} structured={structured} renderContent={renderContent} messageId={messageId} />;
    case "reasoning":
      return <Reasoning reasoning={part} defaultOpen={Boolean(part.streaming)} renderReasoning={renderReasoning} />;
    case "tools": {
      const { type: _type, id: _id, entries, ...timeline } = part;
      return (
        <AgentTimeline
          {...timeline}
          blocks={entries}
          onApprove={timeline.onApprove ?? onApprove}
          onReject={timeline.onReject ?? onReject}
          onApproveAlways={timeline.onApproveAlways ?? onApproveAlways}
        />
      );
    }
    case "plan": {
      const { type: _type, id: _id, className, ...plan } = part;
      return <AgentPlan {...plan} className={cn("max-w-md", className)} />;
    }
    case "question": {
      const { type: _type, id: _id, ...question } = part;
      return <ApprovalQuestion {...question} />;
    }
    case "artifact": {
      const { type: _type, id: _id, className, ...artifact } = part;
      return <ArtifactCard {...artifact} className={cn("max-w-md", className)} />;
    }
    case "job": {
      const { type: _type, id: _id, className, ...job } = part;
      return <AgentJobCard {...job} className={cn("max-w-md", className)} />;
    }
    case "node":
      return <>{part.node}</>;
  }
}

/** Two parts are the same drawing when their own fields are; a host that rebuilds its part objects still skips the unchanged ones. */
function sameFields(a: object, b: object) {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.is((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
}

const Part = React.memo(PartView, ({ part: a, ...rest }, { part: b, ...next }) => sameFields(a, b) && sameFields(rest, next));

/** A part with nothing to show must not leave a gap behind. */
function hasSomething(part: AgentReplyPart) {
  if (part.type === "text") return part.content !== "";
  if (part.type === "reasoning") return Boolean(part.content?.trim() || part.steps?.length);
  if (part.type === "tools") return part.entries.length > 0;
  if (part.type === "plan") return part.items.length > 0;
  if (part.type === "node") return part.node != null && part.node !== false;
  return true;
}

type Live = Pick<AgentReplyProps, "parts" | "tools" | "reasoning">;
const entryShows = (entry: AgentTimelineEntry) => entry.kind === "approval" ? !entry.decision
  : entry.kind === "task" ? entry.status === "running"
    : entry.kind === "reasoning" ? Boolean(entry.active)
      : entry.status === "running" || ("approval" in entry && Boolean(entry.approval && !entry.approval.decision));

/** Something in the reply already shows what is going on: reasoning, a tool row, a plan step or a job. */
function showsActivity({ parts, tools, reasoning }: Live) {
  if (!parts) return Boolean(reasoning?.streaming || tools?.some(entryShows));
  return parts.some((part) => part.type === "reasoning" ? Boolean(part.streaming)
    : part.type === "tools" ? part.entries.some(entryShows)
      : part.type === "plan" ? part.status !== "stopped" && part.status !== "failed" && part.status !== "done" && part.items.some((item) => item.status === "active")
        : part.type === "job" && (part.status === "running" || part.status === "stopping"));
}

/** A handler with one identity for the life of the reply, so a host's inline callback does not redraw every part. */
function useStableHandler(handler: ((id: string) => void) | undefined) {
  const latest = React.useRef(handler);
  React.useLayoutEffect(() => { latest.current = handler; });
  const stable = React.useCallback((id: string) => latest.current?.(id), []);
  return handler ? stable : undefined;
}

/** Rows whose line stands in the margin, so their marks line up with the text. */
const HANGS = new Set<AgentReplyPart["type"]>(["reasoning", "tools", "plan"]);

function Parts({ messageId, parts, renderContent, renderReasoning, sources, structured, onApprove, onReject, onApproveAlways }: PartContext & { parts: readonly AgentReplyPart[] }) {
  const approve = useStableHandler(onApprove);
  const reject = useStableHandler(onReject);
  const always = useStableHandler(onApproveAlways);
  const shown = parts.filter(hasSomething);
  return (
    <div data-yunui="agent-reply-parts">
      {shown.map((part, index) => {
        // 16 between words and work, 8 within one stretch of either.
        const turn = index > 0 && (part.type === "text") !== (shown[index - 1].type === "text");
        const text = part.type === "text";
        return (
          // Rows of work follow one another at the rows' own pitch.
          <div key={part.id} data-part={part.type} className={cn("min-w-0", index > 0 && (turn ? "mt-4" : HANGS.has(part.type) && HANGS.has(shown[index - 1].type) ? undefined : "mt-2"), HANGS.has(part.type) && "-ml-3")}>
            <Part
              part={part}
              messageId={text ? messageId : undefined}
              renderContent={text ? renderContent : undefined}
              sources={text ? sources : undefined}
              structured={text ? structured : undefined}
              renderReasoning={part.type === "reasoning" ? renderReasoning : undefined}
              onApprove={part.type === "tools" ? approve : undefined}
              onReject={part.type === "tools" ? reject : undefined}
              onApproveAlways={part.type === "tools" ? always : undefined}
            />
          </div>
        );
      })}
    </div>
  );
}

/**
 * The body of an assistant reply: reasoning, tool timeline, answer text (or ordered `parts`) and the answer row (actions plus "N sources").
 * Used by `AgentChat` for each message, and on its own wherever a reply is shown outside a transcript (a compare column).
 */
export function AgentReply({ actionBar, ...reply }: AgentReplyProps) {
  return <ReplyBody {...reply} bar={actionBar ? <MessageActions {...actionBar} /> : undefined} />;
}

/** `AgentReply` with its bar already drawn: a row of `AgentChat` hands the bar past its own memo. */
function ReplyBody({
  parts,
  content = "",
  streaming = false,
  reasoning,
  tools,
  toolsLabels,
  onApprove,
  onReject,
  onApproveAlways,
  questions,
  sources,
  sourcesLabels,
  actions,
  bar,
  notice,
  confidence,
  structured,
  footer,
  emptyText,
  renderContent,
  renderReasoning,
  messageId,
  className,
}: Omit<AgentReplyProps, "actionBar"> & { bar?: React.ReactNode }) {
  // a notice says why there is no answer: the empty words would say it twice
  const empty = notice ? undefined : emptyText;
  const showText = Boolean(content) || (!streaming && !reasoning && empty != null);
  return (
    <div data-yunui="agent-reply" className={cn("min-w-0 space-y-2", className)}>
      {parts ? (
        parts.some(hasSomething) ? (
          <Parts messageId={messageId} parts={parts} renderContent={renderContent} renderReasoning={renderReasoning} sources={sources} structured={structured} onApprove={onApprove} onReject={onReject} onApproveAlways={onApproveAlways} />
        ) : !streaming && empty != null ? (
          <p className="text-sm text-muted-foreground">{empty}</p>
        ) : null
      ) : (
        <>
          {reasoning?.content?.trim() || reasoning?.steps?.length ? (
            <Reasoning reasoning={reasoning} defaultOpen={streaming && !content} renderReasoning={renderReasoning} />
          ) : null}
          {tools && tools.length > 0 ? (
            <AgentTimeline blocks={tools} labels={toolsLabels} onApprove={onApprove} onReject={onReject} onApproveAlways={onApproveAlways} />
          ) : null}
          {showText ? (
            content ? (
              <Answer content={content} streaming={streaming} sources={sources} structured={structured} renderContent={renderContent} messageId={messageId} />
            ) : (
              <p className="text-sm text-muted-foreground">{empty}</p>
            )
          ) : null}
          {questions ? (
            <div data-yunui="agent-reply-questions">
              <ApprovalQuestion {...questions} />
            </div>
          ) : null}
        </>
      )}
      {confidence && confidence.tokens.length > 0 ? <TokenConfidence {...confidence} /> : null}
      {footer}
      {notice ? <ReplyNotice {...notice} /> : null}
      {sources && sources.length > 0 ? (
        <ChatSources sources={sources} labels={sourcesLabels} leading={actions} trailing={bar} data-testid="agent-reply-sources" />
      ) : actions || bar ? (
        <div className="-ml-[5px] flex flex-wrap items-center gap-1 text-xs text-muted-foreground">{actions}{bar}</div>
      ) : null}
    </div>
  );
}

/** A transcript row. An assistant row carries the same fields as `AgentReply`; its `renderContent` overrides the chat-wide one. */
export interface AgentChatMessage extends Omit<AgentReplyProps, "className"> {
  id: string;
  role: "user" | "assistant";
  /** When it was sent: a `Date` is written as a time in the page's language, anything else as given. */
  timestamp?: React.ReactNode | Date;
  /** Next things to ask, under the newest message once it has finished. */
  followUps?: readonly string[];
  onFollowUp?: (text: string, index: number) => void;
  name?: React.ReactNode;
  /** The speaker of the row above goes on: no avatar and no name again. `groupSpeakers` works this out by itself. */
  continued?: boolean;
  /** This row's avatar, for a thread with more than one assistant; wins over `assistantAvatar`. */
  avatar?: React.ReactNode;
  /** Chips after the name (generation stats, model, mode). */
  badges?: React.ReactNode;
  /** The run-status badge beside the name. */
  status?: AgentChatStatus;
  /** A user row only: the passage this message answers. */
  quote?: { text: string; messageId?: string };
  /** A user message's attachments (images, documents), above its text. */
  attachments?: React.ReactNode;
  /** A user row only: shows the edit pencil; saving calls `onSubmit` with the new text and the host resends. */
  edit?: AgentChatEdit;
  /** More than one version of this row (a regenerated reply, an edited prompt): shows the "2 / 3" switcher. */
  versions?: MessageVersionsProps;
  className?: string;
}

/**
 * A line between messages, in `messages` where it belongs: a day, another model, a checkpoint. See `ChatMarker`.
 * It names every field of a message as absent, so code that reads `messages[i].content` still compiles.
 */
export type AgentChatMarker = ChatMarkerProps & { id: string; role: "marker" } & {
  [Field in Exclude<keyof AgentChatMessage, keyof ChatMarkerProps | "id" | "role">]?: undefined;
};

export type AgentChatEntry = AgentChatMessage | AgentChatMarker;

export interface AgentChatEdit {
  onSubmit: (text: string) => void;
  /** Adds "Save" beside "Save and send": keep the text without resending. */
  onSaveOnly?: (text: string) => void;
  /** Disable the pencil, e.g. while a reply streams. */
  disabled?: boolean;
  labels?: MessageEditorLabels & { open?: string };
}

export interface AgentChatEmptyState {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  /** Starter prompts; picking one calls `onPick`. */
  suggestions?: readonly string[];
  onPick?: (text: string) => void;
  disabled?: boolean;
  groupLabel?: string;
  /** `data-testid` of the starter-prompt group. */
  testId?: string;
}

export interface AgentChatProps {
  /** The id of the user row whose editor is open; with `onEditingChange` the host controls it (Up Arrow in the composer). Leave both off to let rows manage it. */
  editingId?: string | null;
  onEditingChange?: (id: string | null) => void;
  /** A ChatHeader (or any node) above the transcript. */
  header?: React.ReactNode;
  messages: readonly AgentChatEntry[];
  /** More rows after the messages, or the whole transcript when the host lays it out itself (a compare grid). */
  children?: React.ReactNode;
  /** Shown while there is nothing to show. */
  empty?: AgentChatEmptyState | React.ReactNode;
  /** The composer; value, models, commands, sources and attachments are all host state. Leave it out to show a thread read-only. */
  composer?: ChatComposerProps;
  /** Notices pinned between the transcript and the composer. */
  notices?: React.ReactNode;
  /** A line under the composer. */
  footnote?: React.ReactNode;
  renderContent?: AgentReplyProps["renderContent"];
  renderReasoning?: AgentReplyProps["renderReasoning"];
  /** Actions of an assistant row, asked for by the row that draws them, for rows with none of their own. */
  renderActions?: (id: string) => React.ReactNode;
  /** The same for the chips after the name. */
  renderBadges?: (id: string) => React.ReactNode;
  /** The bar of an assistant row with no `actionBar` of its own. */
  renderActionBar?: (id: string) => MessageActionsProps | undefined;
  /**
   * Leave out the avatar and the name when the same speaker goes on: the row above has the same role, name and avatar,
   * with no marker in between. @defaultValue false
   */
  groupSpeakers?: boolean;
  /** A user message longer than this many lines is folded behind "Show more"; 0 folds nothing. @defaultValue 12 */
  foldUserAfter?: number;
  foldLabels?: { showMore?: string; showLess?: string };
  /** The language of times and days. Defaults to the page's `lang`. */
  locale?: string;
  /** The assistant's avatar; the default is YunUI's. */
  assistantAvatar?: React.ReactNode;
  jumpToLatestLabel?: string;
  /** Turn anchor, loading older, question steps: passed to the `ChatMessageList`. */
  list?: Omit<ChatMessageListProps, "children" | "empty" | "className" | "jumpToLatestLabel" | "ref">;
  /** `scrollToMessage`, `scrollToLatest`. */
  listRef?: React.Ref<ChatMessageListHandle>;
  /** A wider column for side-by-side replies. */
  wide?: boolean;
  /** Extra classes of the composer dock: a host with its own bottom bar adds the clearance it needs here. */
  dockClassName?: string;
  /** Sit the empty state a little above the middle (a full page); off inside a dialog. */
  liftEmpty?: boolean;
  className?: string;
  "data-testid"?: string;
}

function isEmptyState(value: unknown): value is AgentChatEmptyState {
  return typeof value === "object" && value !== null && !React.isValidElement(value) && "title" in value;
}

type RowProps = Omit<AgentChatMessage, "className" | "timestamp"> & {
  timestamp?: React.ReactNode;
  /** A `timestamp` that was a `Date`, as a number: two of the same moment are then the same. */
  at?: number;
  /** The last reply of the thread: its bar stays in view. */
  lastReply?: boolean;
  /** The newest message: follow-up suggestions are under it. */
  newest?: boolean;
  foldAfter?: number;
  foldLabels?: AgentChatProps["foldLabels"];
  messageClass?: string;
  editing: boolean;
  setEditing: (id: string | null) => void;
  assistantAvatar?: React.ReactNode;
  chatContent?: AgentReplyProps["renderContent"];
  chatReasoning?: AgentReplyProps["renderReasoning"];
};

/**
 * One transcript row, redrawn only when what it draws changes, so a streaming reply or a keystroke in the composer
 * leaves the finished rows alone, whatever the host writes inline. Compared field by field, so a host that changes a
 * message in place is still seen.
 */
const RowBody = React.memo(function RowBody({ id, role, name, avatar, badges, status, attachments, edit, content, messageClass, editing, setEditing, assistantAvatar, actions, actionBar: hasBar, timestamp, at, lastReply: _lastReply, newest, followUps, onFollowUp, foldAfter, foldLabels, quote, continued, ...reply }: Omit<RowProps, "versions" | "chatContent" | "chatReasoning" | "renderContent" | "renderReasoning" | "actionBar"> & { actionBar?: boolean }) {
  const time = at !== undefined ? <ChatTime at={at} /> : timestamp;
  if (role === "user") {
    const pencil = edit ? <MessageEditButton label={edit.labels?.open ?? "Edit message"} disabled={edit.disabled} onClick={() => setEditing(id)} /> : null;
    const userActions = actions || hasBar || pencil ? (
      <>
        {actions}
        {hasBar ? <RowBar>{pencil}</RowBar> : pencil ? <span className={QUIET} data-quiet="">{pencil}</span> : null}
      </>
    ) : undefined;
    // only a text that could be that long is watched
    const fold = foldAfter && !editing && (typeof content !== "string" || mayFold(content, foldAfter)) ? foldAfter : undefined;
    return (
      <ChatMessage role="user" density="compact" continued={continued} className={messageClass} name={name} avatar={avatar} badges={badges} timestamp={time} foldLines={fold} foldLabels={foldLabels} actions={editing ? undefined : userActions}>
        {editing && edit ? (
          <MessageEditor
            value={typeof content === "string" ? content : ""}
            labels={edit.labels}
            onCancel={() => setEditing(null)}
            onSubmit={(text) => { setEditing(null); edit.onSubmit(text); }}
            onSaveOnly={edit.onSaveOnly && ((text) => { setEditing(null); edit.onSaveOnly?.(text); })}
          />
        ) : (
          <>
            {quote ? <ChatQuote {...quote} /> : null}
            {attachments}
            {/* as it was typed: a prompt of several lines stays one */}
            {typeof content === "string" ? <div className="whitespace-pre-wrap break-words">{content}</div> : content}
          </>
        )}
      </ChatMessage>
    );
  }
  return (
    <ChatMessage
      role="assistant"
      density="compact"
      continued={continued}
      name={name}
      avatar={avatar ?? assistantAvatar}
      timestamp={time}
      // On a phone the avatar gutter is dropped: 38 px of the width is worth more as text.
      className={cn("max-sm:gap-0 max-sm:[&>div:first-child:not(:only-child)]:hidden", messageClass)}
      badges={
        status || badges ? (
          <>
            {status ? (
              // Said once: while the reply itself shows the activity, this one is only heard.
              <span className={showsActivity(reply) ? "sr-only" : "contents"}>
                <AgentRunStatus label={status.label} phase={status.phase} active={status.active} elapsed={status.elapsed} className="min-h-6 py-0" />
              </span>
            ) : null}
            {badges}
          </>
        ) : undefined
      }
    >
      <ReplyBody {...reply} messageId={id} actions={actions} bar={hasBar ? <RowBar /> : undefined} content={content} />
      {newest && !reply.streaming && followUps?.length ? (
        <div data-yunui="agent-chat-follow-ups">
          <SuggestionList className="mt-2" items={followUps} onPick={onFollowUp} idBase={`${id}-follow-up`} />
        </div>
      ) : null}
    </ChatMessage>
  );
}, (before, after) => sameNode(before, after));

/** The pencil waits for the pointer or the keyboard, as the bar does; where there is no hover it is simply there. */
const QUIET = "inline-flex transition-opacity duration-(--dur-fast) motion-reduce:transition-none [@media(hover:hover)]:data-quiet:opacity-0 [@media(hover:hover)]:data-quiet:group-hover:opacity-100 data-quiet:group-focus-within:opacity-100";

/** Whether a text could take more than `lines` lines: its own breaks, and a narrow phone's worth of characters a line. */
function mayFold(text: string, lines: number) {
  let count = text.length / 18;
  for (let at = text.indexOf("\n"); at !== -1 && count <= lines; at = text.indexOf("\n", at + 1)) count += 1;
  return count > lines;
}

type ShellProps = Omit<RowProps, "chatContent" | "chatReasoning">;

function Row({ actions, badges, actionBar, versions, renderContent, renderReasoning, ...row }: ShellProps) {
  const switcher = versions && versions.count > 1 ? <MessageVersions {...versions} /> : null;
  // held while they would draw the same, so their readers run only for something new
  const parts = useSteady({ actions: switcher || actions ? <>{switcher}{actions}</> : undefined, badges, actionBar });
  const renderers = useSteady({ renderContent, renderReasoning });
  // a user row's bar is always quiet; a reply's stays in view while it is the last
  const bar = BAR[row.streaming ? "arriving" : row.role === "assistant" && row.lastReply ? "shown" : "quiet"];
  return (
    <RowRenderers.Provider value={renderers}>
    <RowParts.Provider value={parts}>
    <MessageActionsContext.Provider value={bar}>
      <RowBody {...row} actions={parts.actions ? <RowActions /> : undefined} badges={badges ? <RowBadges /> : undefined} actionBar={Boolean(actionBar)} />
    </MessageActionsContext.Provider>
    </RowParts.Provider>
    </RowRenderers.Provider>
  );
}

const BAR = { arriving: { hidden: true }, shown: { quiet: false }, quiet: { quiet: true } };

/** A marker's row: its own memo, as the handler on it is the host's. */
type MarkerShell = AgentChatMarker & { messageClass?: string };
type AnyRow = ShellProps | MarkerShell;
const Marker = React.memo(function Marker({ id: _id, role: _role, messageClass, className, ...marker }: MarkerShell) {
  return <ChatMarker {...marker} className={cn(className, messageClass)} />;
}, (before, after) => sameNode(before, after));

/** Rows are walked in runs of this many: a run none of whose rows changed costs one comparison a row. */
const RUN = 20;

/**
 * A run of rows, drawn again only when one of them would draw something else, so a streamed word or a keystroke in
 * the composer reaches the last run and React does not walk the hundreds before it. Every row is a fresh copy of its
 * message's fields, so a message changed in place is still seen.
 */
const Run = React.memo(function Run({ rows }: { rows: AnyRow[] }) {
  return rows.map((row) => (
    // The box the list stops drawing while it is far away. It reaches out over the list's padding, so
    // what hangs out of a row (the lines beside a phone's work rows, focus rings) is not clipped.
    <div key={row.id} data-message-id={row.id} className="yunui-chat-row -mx-4 px-4 [contain-intrinsic-size:auto_120px] md:-mx-6 md:px-6">
      {row.role === "marker" ? <Marker {...row} /> : <Row {...row} />}
    </div>
  ));
}, (before, after) => before.rows.length === after.rows.length && before.rows.every((row, i) => sameNode(row, after.rows[i])));

type RunProps = { rows: AnyRow[]; renderers: React.ContextType<typeof ChatRenderers> };
/** How long after the last render a run out of sight is brought up to date all the same. */
const CATCH_UP_MS = 400;

/**
 * A run and its box. A host writes its handlers inline, so every row has new ones on every render, and a long thread
 * was drawn whole for each streamed word. Far from the screen a run that looks the same keeps its old handlers. It
 * takes the new ones when it comes within a screen of view, when it is touched or gets the focus, and in any case as
 * soon as the renders pause.
 */
function HeldRun({ rows, renderers }: RunProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const [kept] = useState(() => ({ rows, renderers, near: true, due: false }));
  const [, refresh] = React.useReducer((n: number) => n + 1, 0);
  const same = kept.renderers === renderers && kept.rows.length === rows.length && kept.rows.every((row, i) => sameNode(row, rows[i]));
  if (!same && (kept.near || kept.due || kept.rows.length !== rows.length || !kept.rows.every((row, i) => sameNode(row, rows[i], 0, true)))) {
    kept.rows = rows;
    kept.renderers = renderers;
  }
  kept.due = false;
  const behind = kept.rows !== rows && !same;
  const latest = React.useRef(behind);
  const catchUp = () => {
    kept.due = true;
    refresh();
  };
  React.useEffect(() => {
    latest.current = behind;
    if (!behind) return;
    const wait = setTimeout(catchUp, CATCH_UP_MS);
    return () => clearTimeout(wait);
  });
  React.useEffect(() => {
    if (!box.current || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver((entries) => {
      kept.near = entries[entries.length - 1]!.isIntersecting;
      if (kept.near && latest.current) catchUp();
    }, { root: box.current.closest("[data-scroll-container]"), rootMargin: "100% 0px" });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  // before the press or key that follows is handled
  const reach = () => { if (latest.current) flushSync(catchUp); };
  return (
    <div ref={box} onPointerDownCapture={reach} onFocusCapture={reach}>
      <ChatRenderers.Provider value={kept.renderers}>
        <Run rows={kept.rows} />
      </ChatRenderers.Provider>
    </div>
  );
}

/** Cuts the rows into runs. A row keeps its run for as long as it is shown, so messages loaded above or put in between move none. */
function useRuns(rows: AnyRow[]) {
  const [kept] = useState(() => ({ run: new Map<string, number>(), next: 0 }));
  const runs: { key: number; rows: AnyRow[] }[] = [];
  const used = new Set<number>();
  rows.forEach((row, i) => {
    const last = runs[runs.length - 1];
    let key = kept.run.get(row.id);
    if (key === undefined) {
      // a message put in the middle of a run joins it, however full: splitting it would remount the rows after it
      const after = rows.slice(i + 1).find((next) => kept.run.has(next.id));
      const inside = last && after && kept.run.get(after.id) === last.key;
      key = last && (inside || last.rows.length < RUN) ? last.key : kept.next++;
    } else if (key !== last?.key && used.has(key)) key = kept.next++;
    kept.run.set(row.id, key);
    used.add(key);
    if (last?.key === key) last.rows.push(row);
    else runs.push({ key, rows: [row] });
  });
  return runs;
}

/** What the transcript is drawn from. */
type TranscriptProps = Pick<AgentChatProps, "messages" | "renderContent" | "renderReasoning" | "renderActions" | "renderBadges" | "renderActionBar" | "assistantAvatar" | "groupSpeakers" | "foldUserAfter" | "foldLabels"> & { editingId: string | null; setEditing: (id: string | null) => void };

/** Things that happen between two messages and can be said on one line. A date and "New messages" stand alone. */
const SHARES_A_LINE = new Set(["model", "compacted", "checkpoint"]);
function shareLines(messages: readonly AgentChatEntry[]) {
  const entries: AgentChatEntry[] = [];
  for (const entry of messages) {
    const above = entries[entries.length - 1];
    if (entry.role === "marker" && above?.role === "marker" && SHARES_A_LINE.has(entry.kind) && SHARES_A_LINE.has(above.kind)) {
      const { role: _role, ...marker } = entry;
      entries[entries.length - 1] = { ...above, also: [...(above.also ?? []), marker] };
    } else entries.push(entry);
  }
  return entries;
}

/** Whether the reader's side has more than one author: with one, their name beside every message says nothing. */
function severalAuthors(messages: readonly AgentChatEntry[]) {
  let author: React.ReactNode;
  for (const entry of messages) {
    if (entry.role !== "user" || entry.name == null) continue;
    if (author === undefined) author = entry.name;
    else if (!sameNode(author, entry.name, 0, true)) return true;
  }
  return false;
}

function Transcript({ messages: given, renderContent, renderReasoning, renderActions, renderBadges, renderActionBar, assistantAvatar, groupSpeakers = false, foldUserAfter = 12, foldLabels, editingId, setEditing }: TranscriptProps) {
  const chatRenderers = useSteady({ renderContent, renderReasoning });
  const messages = shareLines(given);
  const named = severalAuthors(given);
  let lastReply = messages.length - 1, newest = messages.length - 1;
  while (lastReply >= 0 && messages[lastReply]!.role !== "assistant") lastReply -= 1;
  while (newest >= 0 && messages[newest]!.role === "marker") newest -= 1;
  const runs = useRuns(messages.map((entry, index): AnyRow => {
    if (entry.role === "marker") {
      return entry.date instanceof Date ? { ...entry, date: entry.date.getTime() } : { ...entry };
    }
    const assistant = entry.role === "assistant";
    // This runs for every message on every streamed word: one spread, and a field is added only where it says
    // something. Rest and conditional spreads made it half again as slow over a long thread.
    const row = {
      ...entry,
      actions: entry.actions ?? (assistant ? renderActions?.(entry.id) : undefined),
      badges: entry.badges ?? (assistant ? renderBadges?.(entry.id) : undefined),
      editing: Boolean(entry.edit) && editingId === entry.id,
      setEditing,
      assistantAvatar,
    } as unknown as ShellProps & { className?: string };
    if (row.className !== undefined) { row.messageClass = row.className; delete row.className; }
    if (entry.timestamp instanceof Date) { row.at = entry.timestamp.getTime(); row.timestamp = undefined; }
    if (assistant) {
      const bar = entry.actionBar ?? renderActionBar?.(entry.id);
      if (bar) row.actionBar = bar;
      if (index === lastReply) row.lastReply = true;
    } else {
      if (!named && row.name != null) row.name = undefined;
      if (foldUserAfter) { row.foldAfter = foldUserAfter; if (foldLabels) row.foldLabels = foldLabels; }
    }
    if (index === newest) row.newest = true;
    const above = groupSpeakers ? messages[index - 1] : undefined;
    if (entry.continued === undefined && above?.role === entry.role && sameNode(above.name, entry.name, 0, true) && sameNode(above.avatar, entry.avatar, 0, true)) row.continued = true;
    return row;
  }));
  return runs.map((run) => <HeldRun key={run.key} rows={run.rows} renderers={chatRenderers} />);
}
const DrawnTranscript = React.memo(Transcript);

const arriving = (m: AgentChatEntry) => m.role !== "marker" && Boolean(m.streaming || m.status?.active || m.reasoning?.streaming || m.parts?.some((part) => "streaming" in part && part.streaming));

/**
 * Whether two versions of a message differ in nothing but words still arriving (`content`): every other field, however
 * deep, is the same. All of them, so that a decision, a status or a new step is never one the list here forgot.
 * A handler is new on every render and counts as the same, and so does an element of the same type and key: a host
 * writes both inline.
 */
function sameShape(a: unknown, b: unknown, depth = 0): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a === "function") return typeof b === "function";
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null || depth > 8) return false;
  if (a instanceof Date) return b instanceof Date && a.getTime() === b.getTime();
  if (React.isValidElement(a) || React.isValidElement(b)) return React.isValidElement(a) && React.isValidElement(b) && a.type === b.type && a.key === b.key;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameShape(item, b[i], depth + 1));
  const proto = Object.getPrototypeOf(a);
  if (proto !== Object.prototype && proto !== null) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => {
    const was = (a as Record<string, unknown>)[key], is = (b as Record<string, unknown>)[key];
    return (key === "content" && typeof was === "string" && typeof is === "string") || (key in b && sameShape(was, is, depth + 1));
  });
}

/** How much text has arrived in the messages that are still arriving. */
function written(messages: readonly AgentChatEntry[]) {
  let total = 0;
  for (const m of messages) {
    if (m.role === "marker" || !arriving(m)) continue;
    total += (m.content?.length ?? 0) + (m.reasoning?.content.length ?? 0);
    for (const part of m.parts ?? []) if ("content" in part && typeof part.content === "string") total += part.content.length;
  }
  return total;
}

/** How long after a click or typing in the transcript its changes are drawn at once. A scroll gesture is neither. */
const HANDLED_MS = 1000;

/**
 * What the transcript draws now. While words stream in, drawing them may wait for the composer, the scrolling and
 * the buttons, and a newer word replaces one not yet drawn: a long thread then takes what it can draw instead of
 * queueing a render a token. Only words wait. A message sent or finished, a step or a status that changed, an edit
 * opened and whatever follows a click or typing in the transcript are drawn with the render that brought them.
 */
function useDrawn(wanted: TranscriptProps) {
  const later = React.useDeferredValue(wanted);
  const [kept] = useState(() => ({ drawn: wanted, pressed: -Infinity }));
  const now = () => (typeof performance === "undefined" ? 0 : performance.now());
  const wait =
    later !== wanted &&
    wanted.messages.some(arriving) &&
    now() - kept.pressed > HANDLED_MS &&
    later.editingId === wanted.editingId &&
    later.messages.length === wanted.messages.length &&
    wanted.messages.every((m, i) => sameShape(m, later.messages[i])) &&
    // never back to fewer words than are on screen
    written(later.messages) >= written(kept.drawn.messages);
  const shown = wait ? later : wanted;
  React.useLayoutEffect(() => { kept.drawn = shown; });
  return { shown, press: () => { kept.pressed = now(); } };
}

/**
 * A complete agent chat workspace: header, a smart-scrolling transcript in one centred column, and the composer pinned under it.
 * It is fully host-driven. The host maps its own stream and state to messages (streamed text, reasoning, tool entries, sources,
 * run status, questions), composer props and callbacks; the component holds no data, requests nothing and runs no model.
 * Compose it from public pieces: ChatHeader, ChatMessageList, ChatMessage, ChatComposer, AgentRunStatus, ThinkingBlock,
 * AgentTimeline, ApprovalQuestion, ChatSources.
 */
export function AgentChat({
  header,
  messages,
  children,
  empty,
  composer,
  notices,
  footnote,
  renderContent,
  renderReasoning,
  renderActions,
  renderBadges,
  renderActionBar,
  groupSpeakers,
  foldUserAfter,
  foldLabels,
  locale,
  assistantAvatar,
  jumpToLatestLabel,
  list,
  listRef,
  wide = false,
  liftEmpty = true,
  dockClassName,
  editingId: editingControlled,
  onEditingChange,
  className,
  "data-testid": testId,
}: AgentChatProps) {
  const [editingLocal, setEditingLocal] = React.useState<string | null>(null);
  const editingId = editingControlled !== undefined ? editingControlled : editingLocal;
  // One identity for the life of the chat, so an inline `onEditingChange` does not redraw every row.
  const notify = React.useRef(onEditingChange);
  React.useLayoutEffect(() => { notify.current = onEditingChange; });
  const setEditing = React.useCallback((id: string | null) => { setEditingLocal(id); notify.current?.(id); }, []);
  const scroll = React.useRef<ChatMessageListHandle>(null);
  React.useImperativeHandle(listRef, () => scroll.current!, []);
  const hasTurns = messages.length > 0 || Boolean(children);
  const { shown, press } = useDrawn({ messages, renderContent, renderReasoning, renderActions, renderBadges, renderActionBar, assistantAvatar, groupSpeakers, foldUserAfter, foldLabels, editingId, setEditing });
  const language = useCalendarLocale(locale);
  const emptyNode = isEmptyState(empty) ? (
    <ChatEmptyState
      avatar={empty.icon ?? null}
      title={empty.title}
      subtitle={empty.description}
      suggestions={empty.suggestions}
      onSuggest={empty.onPick && ((text) => empty.onPick?.(text))}
      disabled={empty.disabled}
      labels={{ suggestions: empty.groupLabel }}
      suggestionsTestId={empty.testId}
    />
  ) : empty;
  return (
    <div data-yunui="agent-chat" className={cn("flex min-h-0 flex-1 flex-col", className)} data-testid={testId} data-empty={hasTurns ? undefined : ""}>
      {header}
      <div className={cn("flex min-h-0 flex-1 flex-col", !hasTurns && "justify-center", !hasTurns && liftEmpty && "pb-[6vh]")}>
        <div className={cn("flex min-h-0 flex-col", hasTurns ? "flex-1" : "shrink")}>
          <ChatMessageList
            {...list}
            ref={scroll}
            jumpToLatestLabel={jumpToLatestLabel}
            className="px-4 md:px-6"
            empty={emptyNode ? <div className="w-full max-w-xl px-1 py-6">{emptyNode}</div> : undefined}
          >
            {hasTurns ? (
              <div className={cn("mx-auto w-full pb-6 pt-2", wide && "max-w-5xl")} data-chat-column="" onClickCapture={press} onInputCapture={press}>
                <ChatLocaleContext.Provider value={language}>
                  <DrawnTranscript {...shown} />
                </ChatLocaleContext.Provider>
                {children}
              </div>
            ) : null}
          </ChatMessageList>
        </div>
        {composer || notices || footnote ? (
          <div className={cn("shrink-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6", dockClassName)} data-chat-dock="">
            <div className="mx-auto w-full max-w-[820px]">
              {notices}
              {composer ? (
                // a message sent now becomes a turn of its own; one sent while a reply runs waits in the queue
                <ChatComposer {...composer} onSend={() => { if (!composer.loading) scroll.current?.pinNextTurn(); composer.onSend(); }} />
              ) : null}
              {footnote}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
