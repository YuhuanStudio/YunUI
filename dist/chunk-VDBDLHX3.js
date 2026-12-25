"use client";
import { ThinkingBlock } from './chunk-QETQ75G2.js';
import { JsonView } from './chunk-KGIIH7JT.js';
import { ApprovalQuestion } from './chunk-DQ4EJLN7.js';
import { ArtifactCard } from './chunk-O5LN3MOD.js';
import { AgentJobCard } from './chunk-AZ62SETO.js';
import { AgentRunStatus } from './chunk-A3F3JPVT.js';
import { AgentTimeline } from './chunk-XEYN7I66.js';
import { sameNode, useSteady } from './chunk-63FW45B6.js';
import { AgentPlan } from './chunk-V5OBMD5R.js';
import { useStreamReveal } from './chunk-RWPYSXVN.js';
import { ChatSources } from './chunk-FKPW7MVL.js';
import { MessageEditButton, MessageEditor, MessageVersions } from './chunk-QCJQPYAQ.js';
import { ChatComposer } from './chunk-OPLY7E3L.js';
import { ChatEmptyState } from './chunk-W4QQWENF.js';
import { ChatMessageList } from './chunk-ENFZUYVF.js';
import { ChatMessage } from './chunk-OWDGFPOL.js';
import { TokenConfidence } from './chunk-E3LVGX5N.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { useState } from 'react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

function useCell(value) {
  const [cell] = useState(() => ({ value, listeners: /* @__PURE__ */ new Set() }));
  cell.value = value;
  React.useLayoutEffect(() => {
    cell.listeners.forEach((tell) => tell());
  }, [cell, value]);
  return cell;
}
function useCellValue(context, pick) {
  const cell = React.useContext(context);
  const subscribe = React.useCallback((tell) => {
    cell.listeners.add(tell);
    return () => {
      cell.listeners.delete(tell);
    };
  }, [cell]);
  const read = () => pick(cell.value);
  return React.useSyncExternalStore(subscribe, read, read);
}
var RowParts = /* @__PURE__ */ React.createContext({ value: {}, listeners: /* @__PURE__ */ new Set() });
var RowRenderers = /* @__PURE__ */ React.createContext({ value: {}, listeners: /* @__PURE__ */ new Set() });
function RowActions() {
  return /* @__PURE__ */ jsx(Fragment, { children: useCellValue(RowParts, (parts) => parts.actions) });
}
function RowBadges() {
  return /* @__PURE__ */ jsx(Fragment, { children: useCellValue(RowParts, (parts) => parts.badges) });
}
function Answer({ content, streaming, sources, structured, renderContent, messageId }) {
  const shown = useStreamReveal(content, { active: streaming && !!content });
  const render = useCellValue(RowRenderers, (renderers) => renderers.renderContent) ?? renderContent;
  const body = useSteady(
    structured && !streaming ? /* @__PURE__ */ jsx(JsonView, { value: content, ...structured }) : render ? /* @__PURE__ */ jsx(Fragment, { children: render(shown, { streaming, sources, id: messageId }) }) : /* @__PURE__ */ jsx("p", { className: "whitespace-pre-wrap text-sm leading-7", children: shown })
  );
  return body;
}
function Reasoning({ reasoning, defaultOpen, renderReasoning }) {
  const [userOpen, setUserOpen] = useState(null);
  const render = useCellValue(RowRenderers, (renderers) => renderers.renderReasoning) ?? renderReasoning;
  return /* @__PURE__ */ jsx(
    ThinkingBlock,
    {
      content: reasoning.content,
      isStreaming: Boolean(reasoning.streaming),
      doneLabel: reasoning.doneLabel,
      steps: reasoning.steps,
      labels: reasoning.labels,
      renderContent: render,
      open: userOpen ?? defaultOpen,
      onOpenChange: setUserOpen
    }
  );
}
function PartView({ part, messageId, renderContent, renderReasoning, sources, structured, onApprove, onReject, onApproveAlways }) {
  switch (part.type) {
    case "text":
      return /* @__PURE__ */ jsx(Answer, { content: part.content, streaming: Boolean(part.streaming), sources, structured, renderContent, messageId });
    case "reasoning":
      return /* @__PURE__ */ jsx(Reasoning, { reasoning: part, defaultOpen: Boolean(part.streaming), renderReasoning });
    case "tools": {
      const { type: _type, id: _id, entries, ...timeline } = part;
      return /* @__PURE__ */ jsx(
        AgentTimeline,
        {
          ...timeline,
          blocks: entries,
          onApprove: timeline.onApprove ?? onApprove,
          onReject: timeline.onReject ?? onReject,
          onApproveAlways: timeline.onApproveAlways ?? onApproveAlways
        }
      );
    }
    case "plan": {
      const { type: _type, id: _id, className, ...plan } = part;
      return /* @__PURE__ */ jsx(AgentPlan, { ...plan, className: cn("max-w-md", className) });
    }
    case "question": {
      const { type: _type, id: _id, ...question } = part;
      return /* @__PURE__ */ jsx(ApprovalQuestion, { ...question });
    }
    case "artifact": {
      const { type: _type, id: _id, className, ...artifact } = part;
      return /* @__PURE__ */ jsx(ArtifactCard, { ...artifact, className: cn("max-w-md", className) });
    }
    case "job": {
      const { type: _type, id: _id, className, ...job } = part;
      return /* @__PURE__ */ jsx(AgentJobCard, { ...job, className: cn("max-w-md", className) });
    }
    case "node":
      return /* @__PURE__ */ jsx(Fragment, { children: part.node });
  }
}
function sameFields(a, b) {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => Object.is(a[key], b[key]));
}
var Part = /* @__PURE__ */ React.memo(PartView, ({ part: a, ...rest }, { part: b, ...next }) => sameFields(a, b) && sameFields(rest, next));
function hasSomething(part) {
  if (part.type === "text") return part.content !== "";
  if (part.type === "reasoning") return Boolean(part.content?.trim() || part.steps?.length);
  if (part.type === "tools") return part.entries.length > 0;
  if (part.type === "plan") return part.items.length > 0;
  if (part.type === "node") return part.node != null && part.node !== false;
  return true;
}
var entryShows = (entry) => entry.kind === "approval" ? !entry.decision : entry.kind === "task" ? entry.status === "running" : entry.kind === "reasoning" ? Boolean(entry.active) : entry.status === "running" || "approval" in entry && Boolean(entry.approval && !entry.approval.decision);
function showsActivity({ parts, tools, reasoning }) {
  if (!parts) return Boolean(reasoning?.streaming || tools?.some(entryShows));
  return parts.some((part) => part.type === "reasoning" ? Boolean(part.streaming) : part.type === "tools" ? part.entries.some(entryShows) : part.type === "plan" ? part.status !== "stopped" && part.status !== "failed" && part.status !== "done" && part.items.some((item) => item.status === "active") : part.type === "job" && (part.status === "running" || part.status === "stopping"));
}
function useStableHandler(handler) {
  const latest = React.useRef(handler);
  React.useLayoutEffect(() => {
    latest.current = handler;
  });
  const stable = React.useCallback((id) => latest.current?.(id), []);
  return handler ? stable : void 0;
}
var HANGS = /* @__PURE__ */ new Set(["reasoning", "tools", "plan"]);
function Parts({ messageId, parts, renderContent, renderReasoning, sources, structured, onApprove, onReject, onApproveAlways }) {
  const approve = useStableHandler(onApprove);
  const reject = useStableHandler(onReject);
  const always = useStableHandler(onApproveAlways);
  const shown = parts.filter(hasSomething);
  return /* @__PURE__ */ jsx("div", { "data-yunui": "agent-reply-parts", children: shown.map((part, index) => {
    const turn = index > 0 && part.type === "text" !== (shown[index - 1].type === "text");
    const text = part.type === "text";
    return (
      // Rows of work follow one another at the rows' own pitch.
      /* @__PURE__ */ jsx("div", { "data-part": part.type, className: cn("min-w-0", index > 0 && (turn ? "mt-4" : HANGS.has(part.type) && HANGS.has(shown[index - 1].type) ? void 0 : "mt-2"), HANGS.has(part.type) && "-ml-3"), children: /* @__PURE__ */ jsx(
        Part,
        {
          part,
          messageId: text ? messageId : void 0,
          renderContent: text ? renderContent : void 0,
          sources: text ? sources : void 0,
          structured: text ? structured : void 0,
          renderReasoning: part.type === "reasoning" ? renderReasoning : void 0,
          onApprove: part.type === "tools" ? approve : void 0,
          onReject: part.type === "tools" ? reject : void 0,
          onApproveAlways: part.type === "tools" ? always : void 0
        }
      ) }, part.id)
    );
  }) });
}
function AgentReply({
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
  className
}) {
  const showText = Boolean(content) || !streaming && !reasoning && emptyText != null;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-reply", className: cn("min-w-0 space-y-2", className), children: [
    parts ? parts.some(hasSomething) ? /* @__PURE__ */ jsx(Parts, { messageId, parts, renderContent, renderReasoning, sources, structured, onApprove, onReject, onApproveAlways }) : !streaming && emptyText != null ? /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: emptyText }) : null : /* @__PURE__ */ jsxs(Fragment, { children: [
      reasoning?.content?.trim() || reasoning?.steps?.length ? /* @__PURE__ */ jsx(Reasoning, { reasoning, defaultOpen: streaming && !content, renderReasoning }) : null,
      tools && tools.length > 0 ? /* @__PURE__ */ jsx(AgentTimeline, { blocks: tools, labels: toolsLabels, onApprove, onReject, onApproveAlways }) : null,
      showText ? content ? /* @__PURE__ */ jsx(Answer, { content, streaming, sources, structured, renderContent, messageId }) : /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: emptyText }) : null,
      questions ? /* @__PURE__ */ jsx("div", { "data-yunui": "agent-reply-questions", children: /* @__PURE__ */ jsx(ApprovalQuestion, { ...questions }) }) : null
    ] }),
    confidence && confidence.tokens.length > 0 ? /* @__PURE__ */ jsx(TokenConfidence, { ...confidence }) : null,
    footer,
    sources && sources.length > 0 ? /* @__PURE__ */ jsx(ChatSources, { sources, labels: sourcesLabels, leading: actions, "data-testid": "agent-reply-sources" }) : actions ? /* @__PURE__ */ jsx("div", { className: "-ml-[5px] flex flex-wrap items-center gap-1 text-xs text-muted-foreground", children: actions }) : null
  ] });
}
function isEmptyState(value) {
  return typeof value === "object" && value !== null && !React.isValidElement(value) && "title" in value;
}
var RowBody = /* @__PURE__ */ React.memo(function RowBody2({ id, role, name, avatar, badges, status, attachments, edit, content, messageClass, editing, setEditing, assistantAvatar, actions, ...reply }) {
  if (role === "user") {
    const userActions = actions || edit ? /* @__PURE__ */ jsxs(Fragment, { children: [
      actions,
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
        },
        onSaveOnly: edit.onSaveOnly && ((text) => {
          setEditing(null);
          edit.onSaveOnly?.(text);
        })
      }
    ) : /* @__PURE__ */ jsxs(Fragment, { children: [
      attachments,
      content
    ] }) });
  }
  return /* @__PURE__ */ jsx(
    ChatMessage,
    {
      role: "assistant",
      density: "compact",
      name,
      avatar: avatar ?? assistantAvatar,
      className: cn("max-sm:gap-0 max-sm:[&>div:first-child:not(:only-child)]:hidden", messageClass),
      badges: status || badges ? /* @__PURE__ */ jsxs(Fragment, { children: [
        status ? (
          // Said once: while the reply itself shows the activity, this one is only heard.
          /* @__PURE__ */ jsx("span", { className: showsActivity(reply) ? "sr-only" : "contents", children: /* @__PURE__ */ jsx(AgentRunStatus, { label: status.label, phase: status.phase, active: status.active, elapsed: status.elapsed, className: "min-h-6 py-0" }) })
        ) : null,
        badges
      ] }) : void 0,
      children: /* @__PURE__ */ jsx(AgentReply, { ...reply, messageId: id, actions, content })
    }
  );
}, (before, after) => sameNode(before, after));
function Row({ actions: ownActions, badges: ownBadges, versions, renderActions, renderBadges, chatContent, chatReasoning, renderContent, renderReasoning, ...row }) {
  const assistant = row.role === "assistant";
  const actions = ownActions ?? (assistant ? renderActions?.(row.id) : void 0);
  const badges = ownBadges ?? (assistant ? renderBadges?.(row.id) : void 0);
  const switcher = versions && versions.count > 1 ? /* @__PURE__ */ jsx(MessageVersions, { ...versions }) : null;
  const parts = useSteady({ actions: switcher || actions ? /* @__PURE__ */ jsxs(Fragment, { children: [
    switcher,
    actions
  ] }) : void 0, badges });
  const renderers = useSteady({ renderContent: renderContent ?? chatContent, renderReasoning: renderReasoning ?? chatReasoning });
  const partsCell = useCell(parts);
  const renderersCell = useCell(renderers);
  return /* @__PURE__ */ jsx(RowRenderers.Provider, { value: renderersCell, children: /* @__PURE__ */ jsx(RowParts.Provider, { value: partsCell, children: /* @__PURE__ */ jsx(RowBody, { ...row, actions: parts.actions ? /* @__PURE__ */ jsx(RowActions, {}) : void 0, badges: badges ? /* @__PURE__ */ jsx(RowBadges, {}) : void 0 }) }) });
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
  "data-testid": testId
}) {
  const [editingLocal, setEditingLocal] = React.useState(null);
  const editingId = editingControlled !== void 0 ? editingControlled : editingLocal;
  const notify = React.useRef(onEditingChange);
  React.useLayoutEffect(() => {
    notify.current = onEditingChange;
  });
  const setEditing = React.useCallback((id) => {
    setEditingLocal(id);
    notify.current?.(id);
  }, []);
  const hasTurns = messages.length > 0 || Boolean(children);
  const emptyNode = isEmptyState(empty) ? /* @__PURE__ */ jsx(
    ChatEmptyState,
    {
      avatar: empty.icon ?? null,
      title: empty.title,
      subtitle: empty.description,
      suggestions: empty.suggestions,
      onSuggest: empty.onPick && ((text) => empty.onPick?.(text)),
      disabled: empty.disabled,
      labels: { suggestions: empty.groupLabel },
      suggestionsTestId: empty.testId
    }
  ) : empty;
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
            messages.map(({ className: messageClass, ...message }) => /* @__PURE__ */ jsx(
              Row,
              {
                ...message,
                messageClass,
                editing: Boolean(message.edit) && editingId === message.id,
                setEditing,
                assistantAvatar,
                chatContent: renderContent,
                chatReasoning: renderReasoning,
                renderActions,
                renderBadges
              },
              message.id
            )),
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
//# sourceMappingURL=chunk-VDBDLHX3.js.map
//# sourceMappingURL=chunk-VDBDLHX3.js.map