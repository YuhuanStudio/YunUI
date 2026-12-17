"use client";

import * as React from "react";
import { useState } from "react";
import { cn } from "../lib/cn";
import { Button, EmptyState } from "../primitives";
import {
  ChatComposer,
  type ChatComposerProps,
} from "../chat/chat-composer";
import { ChatMessage } from "../chat/chat-message";
import { MessageEditButton, MessageEditor, MessageVersions, type MessageEditorLabels, type MessageVersionsProps } from "../chat/message-edit";
import { ChatMessageList } from "../chat/chat-message-list";
import { ChatSources, type ChatSourcesLabels } from "../chat/chat-sources";
import type { StreamingSource } from "../chat/chat-streaming-text";
import { useStreamReveal } from "../chat/use-stream-reveal";
import { AgentRunStatus, type AgentRunState } from "./agent-run-status";
import {
  AgentTimeline,
  type AgentTimelineEntry,
  type AgentTimelineLabels,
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

export interface AgentReplyProps {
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
  renderContent?: (text: string, context: { streaming: boolean; sources?: readonly StreamingSource[] }) => React.ReactNode;
  /** Render the reasoning text. Plain by default. */
  renderReasoning?: (text: string) => React.ReactNode;
  className?: string;
}

/**
 * The body of an assistant reply: reasoning, tool timeline, answer text and the answer row (actions plus "N sources").
 * Used by `AgentChat` for each message, and on its own wherever a reply is shown outside a transcript (a compare column).
 */
export function AgentReply({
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
  className,
}: AgentReplyProps) {
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  // Word chunks on a frame clock with catch-up: a burst never trails far behind and the renderer only appends.
  const shown = useStreamReveal(content, { active: streaming && !!content });
  const reasoningOpen = userOpen ?? (streaming && !content);
  const showText = Boolean(content) || (!streaming && !reasoning && emptyText != null);
  return (
    <div data-yunui="agent-reply" className={cn("min-w-0 space-y-2", className)}>
      {reasoning?.content?.trim() || reasoning?.steps?.length ? (
        <ThinkingBlock
          content={reasoning.content}
          isStreaming={Boolean(reasoning.streaming)}
          doneLabel={reasoning.doneLabel}
          steps={reasoning.steps}
          labels={reasoning.labels}
          renderContent={renderReasoning}
          open={reasoningOpen}
          onOpenChange={setUserOpen}
        />
      ) : null}
      {tools && tools.length > 0 ? (
        <AgentTimeline blocks={tools} labels={toolsLabels} onApprove={onApprove} onReject={onReject} onApproveAlways={onApproveAlways} />
      ) : null}
      {showText ? (
        content && structured && !streaming ? (
          <JsonView value={content} {...structured} />
        ) : content ? (
          renderContent ? (
            renderContent(shown, { streaming: streaming && !!content, sources })
          ) : (
            <p className="whitespace-pre-wrap text-sm leading-7">{shown}</p>
          )
        ) : (
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        )
      ) : null}
      {questions ? (
        <div data-yunui="agent-reply-questions">
          <ApprovalQuestion {...questions} />
        </div>
      ) : null}
      {confidence && confidence.tokens.length > 0 ? <TokenConfidence {...confidence} /> : null}
      {footer}
      {sources && sources.length > 0 ? (
        <ChatSources sources={sources} labels={sourcesLabels} leading={actions} data-testid="agent-reply-sources" />
      ) : actions ? (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">{actions}</div>
      ) : null}
    </div>
  );
}

/** A transcript row. An assistant row carries the same fields as `AgentReply`; its `renderContent` overrides the chat-wide one. */
export interface AgentChatMessage extends Omit<AgentReplyProps, "className"> {
  id: string;
  role: "user" | "assistant";
  name?: React.ReactNode;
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

function ChatEmptyState({ icon, title, description, suggestions = [], onPick, disabled, groupLabel, testId }: AgentChatEmptyState) {
  return (
    <EmptyState
      className="py-6"
      icon={icon}
      title={title}
      description={description}
      action={
        suggestions.length > 0 ? (
          <div className="flex w-full flex-col items-stretch gap-1.5 sm:items-center" role="group" aria-label={groupLabel} data-testid={testId}>
            {suggestions.map((text) => (
              <Button
                key={text}
                size="sm"
                variant="secondary"
                className="h-auto max-w-full justify-start whitespace-normal py-1.5 text-left sm:justify-center sm:text-center"
                disabled={disabled}
                onClick={() => onPick?.(text)}
              >
                {text}
              </Button>
            ))}
          </div>
        ) : undefined
      }
    />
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
  const setEditing = (id: string | null) => { setEditingLocal(id); onEditingChange?.(id); };
  const hasTurns = messages.length > 0 || Boolean(children);
  const emptyNode = isEmptyState(empty) ? <ChatEmptyState {...empty} /> : empty;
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
                {messages.map((message) => {
                  const { id, role, name, badges, status, attachments, edit, versions, className: messageClass, content, ...reply } = message;
                  const versionsNode = versions && versions.count > 1 ? <MessageVersions {...versions} /> : null;
                  if (role === "user") {
                    const editing = Boolean(edit) && editingId === id;
                    const userActions = versionsNode || edit ? (
                      <>
                        {versionsNode}
                        {edit ? <MessageEditButton label={edit.labels?.open ?? "Edit message"} disabled={edit.disabled} onClick={() => setEditing(id)} /> : null}
                      </>
                    ) : undefined;
                    return (
                      <ChatMessage key={id} role="user" density="compact" className={messageClass} actions={editing ? undefined : userActions}>
                        {editing && edit ? (
                          <MessageEditor
                            value={typeof content === "string" ? content : ""}
                            labels={edit.labels}
                            onCancel={() => setEditing(null)}
                            onSubmit={(text) => { setEditing(null); edit.onSubmit(text); }}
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
                      key={id}
                      role="assistant"
                      density="compact"
                      name={name}
                      avatar={assistantAvatar}
                      // On a phone the avatar gutter is dropped: 38 px of the width is worth more as text.
                      className={cn("max-sm:gap-0 max-sm:[&>div:first-child:not(:only-child)]:hidden", messageClass)}
                      badges={
                        status || badges ? (
                          <>
                            {status ? <AgentRunStatus label={status.label} phase={status.phase} active={status.active} elapsed={status.elapsed} /> : null}
                            {badges}
                          </>
                        ) : undefined
                      }
                    >
                      <AgentReply {...reply} actions={versionsNode || reply.actions ? <>{versionsNode}{reply.actions}</> : undefined} content={content} renderContent={reply.renderContent ?? renderContent} renderReasoning={reply.renderReasoning ?? renderReasoning} />
                    </ChatMessage>
                  );
                })}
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
