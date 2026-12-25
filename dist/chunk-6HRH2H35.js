"use client";
import { ThinkingBlock } from './chunk-Y5TTVTPU.js';
import { JsonView } from './chunk-DALXSN4K.js';
import { AgentRunStatus } from './chunk-QC3KSVHL.js';
import { AgentTimeline } from './chunk-47SKNKMU.js';
import { ApprovalQuestion } from './chunk-7RVXAXT6.js';
import { MessageVersions, MessageEditButton, MessageEditor } from './chunk-ZGCJ5C2K.js';
import { useStreamReveal } from './chunk-RWPYSXVN.js';
import { ChatComposer } from './chunk-H5TRMOZK.js';
import { ChatMessageList } from './chunk-3CRLF7WJ.js';
import { ChatMessage } from './chunk-CFBZV7DK.js';
import { ChatSources } from './chunk-ZUNJ7FKA.js';
import { TokenConfidence } from './chunk-GBMZJBH7.js';
import { EmptyState } from './chunk-57KLAU22.js';
import { Button } from './chunk-FPLQ3UT3.js';
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { useState } from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function AgentReply({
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
  className
}) {
  const [userOpen, setUserOpen] = useState(null);
  const shown = useStreamReveal(content, { active: streaming && !!content });
  const reasoningOpen = userOpen ?? (streaming && !content);
  const showText = Boolean(content) || !streaming && !reasoning && emptyText != null;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-reply", className: cn("min-w-0 space-y-2", className), children: [
    reasoning?.content?.trim() || reasoning?.steps?.length ? /* @__PURE__ */ jsx(
      ThinkingBlock,
      {
        content: reasoning.content,
        isStreaming: Boolean(reasoning.streaming),
        doneLabel: reasoning.doneLabel,
        steps: reasoning.steps,
        labels: reasoning.labels,
        renderContent: renderReasoning,
        open: reasoningOpen,
        onOpenChange: setUserOpen
      }
    ) : null,
    tools && tools.length > 0 ? /* @__PURE__ */ jsx(AgentTimeline, { blocks: tools, labels: toolsLabels, onApprove, onReject, onApproveAlways }) : null,
    showText ? content && structured && !streaming ? /* @__PURE__ */ jsx(JsonView, { value: content, ...structured }) : content ? renderContent ? renderContent(shown, { streaming: streaming && !!content, sources }) : /* @__PURE__ */ jsx("p", { className: "whitespace-pre-wrap text-sm leading-7", children: shown }) : /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: emptyText }) : null,
    questions ? /* @__PURE__ */ jsx("div", { "data-yunui": "agent-reply-questions", children: /* @__PURE__ */ jsx(ApprovalQuestion, { ...questions }) }) : null,
    confidence && confidence.tokens.length > 0 ? /* @__PURE__ */ jsx(TokenConfidence, { ...confidence }) : null,
    footer,
    sources && sources.length > 0 ? /* @__PURE__ */ jsx(ChatSources, { sources, labels: sourcesLabels, leading: actions, "data-testid": "agent-reply-sources" }) : actions ? /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground", children: actions }) : null
  ] });
}
function isEmptyState(value) {
  return typeof value === "object" && value !== null && !React.isValidElement(value) && "title" in value;
}
function ChatEmptyState({ icon, title, description, suggestions = [], onPick, disabled, groupLabel, testId }) {
  return /* @__PURE__ */ jsx(
    EmptyState,
    {
      className: "py-6",
      icon,
      title,
      description,
      action: suggestions.length > 0 ? /* @__PURE__ */ jsx("div", { className: "flex w-full flex-col items-stretch gap-1.5 sm:items-center", role: "group", "aria-label": groupLabel, "data-testid": testId, children: suggestions.map((text) => /* @__PURE__ */ jsx(
        Button,
        {
          size: "sm",
          variant: "secondary",
          className: "h-auto max-w-full justify-start whitespace-normal py-1.5 text-left sm:justify-center sm:text-center",
          disabled,
          onClick: () => onPick?.(text),
          children: text
        },
        text
      )) }) : void 0
    }
  );
}
function AgentChat({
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
  "data-testid": testId
}) {
  const [editingLocal, setEditingLocal] = React.useState(null);
  const editingId = editingControlled !== void 0 ? editingControlled : editingLocal;
  const setEditing = (id) => {
    setEditingLocal(id);
    onEditingChange?.(id);
  };
  const hasTurns = messages.length > 0 || Boolean(children);
  const emptyNode = isEmptyState(empty) ? /* @__PURE__ */ jsx(ChatEmptyState, { ...empty }) : empty;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-chat", className: cn("flex min-h-0 flex-1 flex-col", className), "data-testid": testId, "data-empty": hasTurns ? void 0 : "", children: [
    header,
    /* @__PURE__ */ jsxs("div", { className: cn("flex min-h-0 flex-1 flex-col", !hasTurns && "justify-center", !hasTurns && liftEmpty && "pb-[6vh]"), children: [
      /* @__PURE__ */ jsx("div", { className: cn("flex min-h-0 flex-col", hasTurns ? "flex-1" : "shrink"), children: /* @__PURE__ */ jsx(
        ChatMessageList,
        {
          jumpToLatestLabel,
          className: "px-4 md:px-6",
          empty: emptyNode ? /* @__PURE__ */ jsx("div", { className: "w-full max-w-xl px-1 py-6", children: emptyNode }) : void 0,
          children: hasTurns ? /* @__PURE__ */ jsxs("div", { className: cn("mx-auto w-full pb-6 pt-2", wide && "max-w-5xl"), "data-chat-column": "", children: [
            messages.map((message) => {
              const { id, role, name, badges, status, attachments, edit, versions, className: messageClass, content, ...reply } = message;
              const versionsNode = versions && versions.count > 1 ? /* @__PURE__ */ jsx(MessageVersions, { ...versions }) : null;
              if (role === "user") {
                const editing = Boolean(edit) && editingId === id;
                const userActions = versionsNode || edit ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  versionsNode,
                  edit ? /* @__PURE__ */ jsx(MessageEditButton, { label: edit.labels?.open ?? "Edit message", disabled: edit.disabled, onClick: () => setEditing(id) }) : null
                ] }) : void 0;
                return /* @__PURE__ */ jsx(ChatMessage, { role: "user", density: "compact", className: messageClass, actions: editing ? void 0 : userActions, children: editing && edit ? /* @__PURE__ */ jsx(
                  MessageEditor,
                  {
                    value: typeof content === "string" ? content : "",
                    labels: edit.labels,
                    onCancel: () => setEditing(null),
                    onSubmit: (text) => {
                      setEditing(null);
                      edit.onSubmit(text);
                    }
                  }
                ) : /* @__PURE__ */ jsxs(Fragment, { children: [
                  attachments,
                  content
                ] }) }, id);
              }
              return /* @__PURE__ */ jsx(
                ChatMessage,
                {
                  role: "assistant",
                  density: "compact",
                  name,
                  avatar: assistantAvatar,
                  className: cn("max-sm:gap-0 max-sm:[&>div:first-child:not(:only-child)]:hidden", messageClass),
                  badges: status || badges ? /* @__PURE__ */ jsxs(Fragment, { children: [
                    status ? /* @__PURE__ */ jsx(AgentRunStatus, { label: status.label, phase: status.phase, active: status.active, elapsed: status.elapsed }) : null,
                    badges
                  ] }) : void 0,
                  children: /* @__PURE__ */ jsx(AgentReply, { ...reply, actions: versionsNode || reply.actions ? /* @__PURE__ */ jsxs(Fragment, { children: [
                    versionsNode,
                    reply.actions
                  ] }) : void 0, content, renderContent: reply.renderContent ?? renderContent, renderReasoning: reply.renderReasoning ?? renderReasoning })
                },
                id
              );
            }),
            children
          ] }) : null
        }
      ) }),
      /* @__PURE__ */ jsx("div", { className: cn("shrink-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6", dockClassName), "data-chat-dock": "", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto w-full max-w-[820px]", children: [
        notices,
        /* @__PURE__ */ jsx(ChatComposer, { ...composer }),
        footnote
      ] }) })
    ] })
  ] });
}

export { AgentChat, AgentReply };
//# sourceMappingURL=chunk-6HRH2H35.js.map
//# sourceMappingURL=chunk-6HRH2H35.js.map