"use client";

import * as React from "react";
import { useState } from "react";
import { cn } from "../lib/cn";
import { sameNode, useSteady } from "../lib/unchanged";
import {
  ChatComposer,
  type ChatComposerProps,
} from "../chat/chat-composer";
import { ChatEmptyState } from "../chat/chat-empty-state";
import { ChatMessage } from "../chat/chat-message";
import { MessageEditButton, MessageEditor, MessageVersions, type MessageEditorLabels, type MessageVersionsProps } from "../chat/message-edit";
import { ChatMessageList } from "../chat/chat-message-list";
import { ChatSources, type ChatSourcesLabels } from "../chat/chat-sources";
import type { StreamingSource } from "../chat/chat-streaming-text";
import { useStreamReveal } from "../chat/use-stream-reveal";
import { AgentJobCard, type AgentJobCardProps } from "./agent-job-card";
import { AgentPlan, type AgentPlanProps } from "./agent-plan";
import { AgentRunStatus, type AgentRunState } from "./agent-run-status";
import { ArtifactCard, type ArtifactCardProps } from "./artifact-card";
import {
  AgentTimeline,
  type AgentTimelineEntry,
  type AgentTimelineLabels,
  type AgentTimelineProps,
} from "./agent-timeline";
import {
  ApprovalQuestion,
  type ApprovalQuestionProps,
} from "./approval-question";
import { TokenConfidence, type TokenConfidenceProps } from "../patterns/token-confidence";
import { JsonView, type JsonViewProps } from "./json-view";
import { ThinkingBlock, type ThinkingBlockLabels, type ThinkingBlockStep } from "./thinking-block";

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
 * with the latest ones.
 */
interface Cell<T> { value: T; listeners: Set<() => void> }

/**
 * A row's changing parts, held beside React's tree: the context value never changes, so nothing walks a finished
 * reply looking for readers (with a context that did, every row's whole subtree was walked on every streamed token).
 * Readers drawn in the same pass read the new value; the others are told after it.
 */
function useCell<T>(value: T): Cell<T> {
  const [cell] = useState<Cell<T>>(() => ({ value, listeners: new Set() }));
  cell.value = value;
  React.useLayoutEffect(() => { cell.listeners.forEach((tell) => tell()); }, [cell, value]);
  return cell;
}

function useCellValue<T, V>(context: React.Context<Cell<T>>, pick: (value: T) => V): V {
  const cell = React.useContext(context);
  const subscribe = React.useCallback((tell: () => void) => { cell.listeners.add(tell); return () => { cell.listeners.delete(tell); }; }, [cell]);
  const read = () => pick(cell.value);
  return React.useSyncExternalStore(subscribe, read, read);
}

type RowPartsValue = { actions?: React.ReactNode; badges?: React.ReactNode };
type RowRenderersValue = Pick<AgentReplyProps, "renderContent" | "renderReasoning">;
const RowParts = React.createContext<Cell<RowPartsValue>>({ value: {}, listeners: new Set() });
const RowRenderers = React.createContext<Cell<RowRenderersValue>>({ value: {}, listeners: new Set() });
function RowActions() {
  return <>{useCellValue(RowParts, (parts) => parts.actions)}</>;
}
function RowBadges() {
  return <>{useCellValue(RowParts, (parts) => parts.badges)}</>;
}

function Answer({ content, streaming, sources, structured, renderContent, messageId }: { content: string; streaming: boolean; messageId?: string } & Pick<PartContext, "sources" | "structured" | "renderContent">) {
  // Word chunks on a frame clock with catch-up: a burst never trails far behind and the renderer only appends.
  const shown = useStreamReveal(content, { active: streaming && !!content });
  const render = useCellValue(RowRenderers, (renderers) => renderers.renderContent) ?? renderContent;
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
  const render = useCellValue(RowRenderers, (renderers) => renderers.renderReasoning) ?? renderReasoning;
  return (
    <ThinkingBlock
      content={reasoning.content}
      isStreaming={Boolean(reasoning.streaming)}
      doneLabel={reasoning.doneLabel}
      steps={reasoning.steps}
      labels={reasoning.labels}
      renderContent={render}
      open={userOpen ?? defaultOpen}
      onOpenChange={setUserOpen}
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
export function AgentReply({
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
  confidence,
  structured,
  footer,
  emptyText,
  renderContent,
  renderReasoning,
  messageId,
  className,
}: AgentReplyProps) {
  const showText = Boolean(content) || (!streaming && !reasoning && emptyText != null);
  return (
    <div data-yunui="agent-reply" className={cn("min-w-0 space-y-2", className)}>
      {parts ? (
        parts.some(hasSomething) ? (
          <Parts messageId={messageId} parts={parts} renderContent={renderContent} renderReasoning={renderReasoning} sources={sources} structured={structured} onApprove={onApprove} onReject={onReject} onApproveAlways={onApproveAlways} />
        ) : !streaming && emptyText != null ? (
          <p className="text-sm text-muted-foreground">{emptyText}</p>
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
              <p className="text-sm text-muted-foreground">{emptyText}</p>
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
      {sources && sources.length > 0 ? (
        <ChatSources sources={sources} labels={sourcesLabels} leading={actions} data-testid="agent-reply-sources" />
      ) : actions ? (
        <div className="-ml-[5px] flex flex-wrap items-center gap-1 text-xs text-muted-foreground">{actions}</div>
      ) : null}
    </div>
  );
}

/** A transcript row. An assistant row carries the same fields as `AgentReply`; its `renderContent` overrides the chat-wide one. */
export interface AgentChatMessage extends Omit<AgentReplyProps, "className"> {
  id: string;
  role: "user" | "assistant";
  name?: React.ReactNode;
  /** This row's avatar, for a thread with more than one assistant; wins over `assistantAvatar`. */
  avatar?: React.ReactNode;
  /** Chips after the name (generation stats, model, mode). */
  badges?: React.ReactNode;
  /** The run-status badge beside the name. */
  status?: AgentChatStatus;
  /** A user message's attachments (images, documents), above its text. */
  attachments?: React.ReactNode;
  /** A user row only: shows the edit pencil; saving calls `onSubmit` with the new text and the host resends. */
  edit?: AgentChatEdit;
  /** More than one version of this row (a regenerated reply, an edited prompt): shows the "2 / 3" switcher. */
  versions?: MessageVersionsProps;
  className?: string;
}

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
  messages: readonly AgentChatMessage[];
  /** More rows after the messages, or the whole transcript when the host lays it out itself (a compare grid). */
  children?: React.ReactNode;
  /** Shown while there is nothing to show. */
  empty?: AgentChatEmptyState | React.ReactNode;
  /** The composer; value, models, commands, sources and attachments are all host state. */
  composer: ChatComposerProps;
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
  /** The assistant's avatar; the default is YunUI's. */
  assistantAvatar?: React.ReactNode;
  jumpToLatestLabel?: string;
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

type RowProps = Omit<AgentChatMessage, "className"> & {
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
const RowBody = React.memo(function RowBody({ id, role, name, avatar, badges, status, attachments, edit, content, messageClass, editing, setEditing, assistantAvatar, actions, ...reply }: Omit<RowProps, "versions" | "chatContent" | "chatReasoning" | "renderContent" | "renderReasoning">) {
  if (role === "user") {
    const userActions = actions || edit ? (
      <>
        {actions}
        {edit ? <MessageEditButton label={edit.labels?.open ?? "Edit message"} disabled={edit.disabled} onClick={() => setEditing(id)} /> : null}
      </>
    ) : undefined;
    return (
      <ChatMessage role="user" density="compact" className={messageClass} actions={editing ? undefined : userActions}>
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
            {attachments}
            {content}
          </>
        )}
      </ChatMessage>
    );
  }
  return (
    <ChatMessage
      role="assistant"
      density="compact"
      name={name}
      avatar={avatar ?? assistantAvatar}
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
      <AgentReply {...reply} messageId={id} actions={actions} content={content} />
    </ChatMessage>
  );
}, (before, after) => sameNode(before, after));

function Row({ actions: ownActions, badges: ownBadges, versions, renderActions, renderBadges, chatContent, chatReasoning, renderContent, renderReasoning, ...row }: RowProps & { renderActions?: (id: string) => React.ReactNode; renderBadges?: (id: string) => React.ReactNode }) {
  const assistant = row.role === "assistant";
  const actions = ownActions ?? (assistant ? renderActions?.(row.id) : undefined);
  const badges = ownBadges ?? (assistant ? renderBadges?.(row.id) : undefined);
  const switcher = versions && versions.count > 1 ? <MessageVersions {...versions} /> : null;
  // held while they would draw the same, so their readers run only for something new
  const parts = useSteady({ actions: switcher || actions ? <>{switcher}{actions}</> : undefined, badges });
  const renderers = useSteady({ renderContent: renderContent ?? chatContent, renderReasoning: renderReasoning ?? chatReasoning });
  const partsCell = useCell(parts);
  const renderersCell = useCell(renderers);
  return (
    <RowRenderers.Provider value={renderersCell}>
    <RowParts.Provider value={partsCell}>
      <RowBody {...row} actions={parts.actions ? <RowActions /> : undefined} badges={badges ? <RowBadges /> : undefined} />
    </RowParts.Provider>
    </RowRenderers.Provider>
  );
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
  assistantAvatar,
  jumpToLatestLabel,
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
  const hasTurns = messages.length > 0 || Boolean(children);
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
            jumpToLatestLabel={jumpToLatestLabel}
            className="px-4 md:px-6"
            empty={emptyNode ? <div className="w-full max-w-xl px-1 py-6">{emptyNode}</div> : undefined}
          >
            {hasTurns ? (
              <div className={cn("mx-auto w-full pb-6 pt-2", wide && "max-w-5xl")} data-chat-column="">
                {messages.map(({ className: messageClass, ...message }) => (
                  <Row
                    key={message.id}
                    {...message}
                    messageClass={messageClass}
                    editing={Boolean(message.edit) && editingId === message.id}
                    setEditing={setEditing}
                    assistantAvatar={assistantAvatar}
                    chatContent={renderContent}
                    chatReasoning={renderReasoning}
                    renderActions={renderActions}
                    renderBadges={renderBadges}
                  />
                ))}
                {children}
              </div>
            ) : null}
          </ChatMessageList>
        </div>
        <div className={cn("shrink-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6", dockClassName)} data-chat-dock="">
          <div className="mx-auto w-full max-w-[820px]">
            {notices}
            <ChatComposer {...composer} />
            {footnote}
          </div>
        </div>
      </div>
    </div>
  );
}
