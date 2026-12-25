"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  ChatHeader,
  type ChatComposerCommand,
  type ChatComposerLabels,
  type ChatComposerMenuItem,
  type ChatComposerModel,
  type ChatRole,
} from "@yuhuanowo/yunui/chat";
import {
  AgentChat,
  type AgentChatEmptyState,
  type AgentChatMessage,
  type AgentRunState,
  type AgentTimelineEntry,
} from "@yuhuanowo/yunui/ai";
import { MarkdownRenderer } from "@yuhuanowo/yunui/content";

export interface ConversationMessage {
  id: string;
  role: ChatRole;
  content: string;
}

export interface YunUIConversationProps {
  messages: ConversationMessage[];
  /** Legacy reasoning/tool/approval rows and additive task/cancelled rows. */
  blocks: AgentTimelineEntry[];
  /** Retained boolean for simple consumers; map richer runtime phases with runPhase. */
  running: boolean;
  runPhase?: AgentRunState;
  runLabel?: string;
  /** Resolve after host acceptance; return false or reject to retain the draft. */
  onSend: (text: string) => void | boolean | Promise<void | boolean>;
  onSendError?: (error: unknown) => void;
  onStop: () => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  sourceItems?: readonly ChatComposerMenuItem[];
  selectedSourceIds?: readonly string[];
  onSourceToggle?: (id: string, selected: boolean) => void;
  commandItems?: readonly ChatComposerCommand[];
  onCommandSelect?: (item: ChatComposerCommand) => void;
  modelItems?: readonly ChatComposerModel[];
  selectedModelId?: string;
  onModelChange?: (id: string) => void;
  composerLabels?: ChatComposerLabels;
  attachments?: ReactNode;
  toolbar?: ReactNode;
  title?: ReactNode;
  /** Host-composed ApprovalQuestion, AgentJobCard, ArtifactCard, QuizCard or other public blocks, under the latest reply. */
  approval?: ReactNode;
  /** The first screen: a greeting and starter prompts. */
  empty?: AgentChatEmptyState;
}

/**
 * A chat on `AgentChat`, which already lays out the header, transcript, empty screen and composer:
 * do not assemble those by hand. The host owns message history, menu data, runtime phases and every
 * side effect; this recipe adds no transport, model call or simulated reply.
 */
export function YunUIConversation({
  messages,
  blocks,
  running,
  runPhase,
  runLabel,
  onSend,
  onSendError,
  onStop,
  onApprove,
  onReject,
  sourceItems,
  selectedSourceIds,
  onSourceToggle,
  commandItems,
  onCommandSelect,
  modelItems,
  selectedModelId,
  onModelChange,
  composerLabels,
  attachments,
  toolbar,
  title,
  approval,
  empty,
}: YunUIConversationProps) {
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const pending = useRef(false);
  const phase = runPhase ?? (running ? "acting" : "waiting");
  const label = runLabel ?? (running ? "Working" : "Ready");
  const lastAssistant = [...messages].reverse().find((message) => message.role === "assistant")?.id;
  const live = { status: { label, phase }, tools: blocks, onApprove, onReject, footer: approval };
  const rows: AgentChatMessage[] = messages.map(({ id, role, content }) => (
    role === "user" ? { id, role, content } : { id, role: "assistant", content, ...(id === lastAssistant ? live : undefined) }
  ));
  // Work that starts before the first words of a reply still needs a row to live in.
  if (!lastAssistant && (blocks.length > 0 || approval)) rows.push({ id: "pending-reply", role: "assistant", ...live });

  const send = async () => {
    if (pending.current || running || !draft.trim()) return;
    const captured = draft;
    pending.current = true;
    setSubmitting(true);
    try {
      const accepted = await onSend(captured);
      if (accepted !== false) setDraft(current => current === captured ? "" : current);
    } catch (error) {
      onSendError?.(error);
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="flex h-dvh flex-col bg-background">
      <AgentChat
        header={<ChatHeader left={title ?? "Conversation"} />}
        messages={rows}
        empty={empty ?? { title: "Start a conversation." }}
        renderContent={(text, { streaming }) => <MarkdownRenderer content={text} streaming={streaming} />}
        composer={{
          value: draft,
          onChange: setDraft,
          loading: running,
          onStop,
          onSend: () => { void send(); },
          sendDisabled: submitting,
          sourceItems,
          selectedSourceIds,
          onSourceToggle,
          commandItems,
          onCommandSelect,
          modelItems,
          selectedModelId,
          onModelChange,
          labels: composerLabels,
          attachments,
          toolbar,
        }}
      />
    </div>
  );
}
