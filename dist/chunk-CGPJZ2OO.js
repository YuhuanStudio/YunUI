"use client";
import { ThinkingBlock } from './chunk-Z3BWP6RY.js';
import { JsonView } from './chunk-KGIIH7JT.js';
import { ApprovalQuestion } from './chunk-T6XRRE25.js';
import { ArtifactCard } from './chunk-O5LN3MOD.js';
import { AgentJobCard } from './chunk-AFFB5CAT.js';
import { AgentRunStatus } from './chunk-THXATUME.js';
import { AgentTimeline } from './chunk-O2FHPRTX.js';
import { AgentPlan } from './chunk-TGSSZI4G.js';
import { useStreamReveal } from './chunk-RWPYSXVN.js';
import { ChatSources } from './chunk-FKPW7MVL.js';
import { MessageEditButton, MessageEditor, MessageVersions } from './chunk-QCJQPYAQ.js';
import { ChatComposer } from './chunk-34NZVSAG.js';
import { ChatEmptyState } from './chunk-W4QQWENF.js';
import { ChatMessageList } from './chunk-OBCN7DYJ.js';
import { ChatMessage } from './chunk-OWDGFPOL.js';
import { TokenConfidence } from './chunk-E3LVGX5N.js';
import { sameNode, useSteady } from './chunk-SPWF3RB2.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var ChatRenderers = /* @__PURE__ */ React.createContext({});
var RowRenderers = /* @__PURE__ */ React.createContext({});
var RowParts = /* @__PURE__ */ React.createContext({});
function RowActions() {
  return /* @__PURE__ */ jsx(Fragment, { children: React.useContext(RowParts).actions });
}
function RowBadges() {
  return /* @__PURE__ */ jsx(Fragment, { children: React.useContext(RowParts).badges });
}
function Answer({ content, streaming, sources, structured, renderContent, messageId }) {
  const shown = useStreamReveal(content, { active: streaming && !!content });
  const own = React.useContext(RowRenderers).renderContent;
  const chat = React.useContext(ChatRenderers).renderContent;
  const render = own ?? chat ?? renderContent;
  const body = useSteady(
    structured && !streaming ? /* @__PURE__ */ jsx(JsonView, { value: content, ...structured }) : render ? /* @__PURE__ */ jsx(Fragment, { children: render(shown, { streaming, sources, id: messageId }) }) : /* @__PURE__ */ jsx("p", { className: "whitespace-pre-wrap text-sm leading-7", children: shown })
  );
  return body;
}
function Reasoning({ reasoning, defaultOpen, renderReasoning }) {
  const [userOpen, setUserOpen] = useState(null);
  const own = React.useContext(RowRenderers).renderReasoning;
  const chat = React.useContext(ChatRenderers).renderReasoning;
  const render = own ?? chat ?? renderReasoning;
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
      typeof content === "string" ? /* @__PURE__ */ jsx("div", { className: "whitespace-pre-wrap break-words", children: content }) : content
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
function Row({ actions, badges, versions, renderContent, renderReasoning, ...row }) {
  const switcher = versions && versions.count > 1 ? /* @__PURE__ */ jsx(MessageVersions, { ...versions }) : null;
  const parts = useSteady({ actions: switcher || actions ? /* @__PURE__ */ jsxs(Fragment, { children: [
    switcher,
    actions
  ] }) : void 0, badges });
  const renderers = useSteady({ renderContent, renderReasoning });
  return /* @__PURE__ */ jsx(RowRenderers.Provider, { value: renderers, children: /* @__PURE__ */ jsx(RowParts.Provider, { value: parts, children: /* @__PURE__ */ jsx(RowBody, { ...row, actions: parts.actions ? /* @__PURE__ */ jsx(RowActions, {}) : void 0, badges: badges ? /* @__PURE__ */ jsx(RowBadges, {}) : void 0 }) }) });
}
var RUN = 20;
var Run = /* @__PURE__ */ React.memo(function Run2({ rows }) {
  return rows.map((row) => (
    // The box the list stops drawing while it is far away. It reaches out over the list's padding, so
    // what hangs out of a row (the lines beside a phone's work rows, focus rings) is not clipped.
    /* @__PURE__ */ jsx("div", { className: "yunui-chat-row -mx-4 px-4 [contain-intrinsic-size:auto_120px] md:-mx-6 md:px-6", children: /* @__PURE__ */ jsx(Row, { ...row }) }, row.id)
  ));
}, (before, after) => before.rows.length === after.rows.length && before.rows.every((row, i) => sameNode(row, after.rows[i])));
var CATCH_UP_MS = 400;
function HeldRun({ rows, renderers }) {
  const box = React.useRef(null);
  const [kept] = useState(() => ({ rows, renderers, near: true, due: false }));
  const [, refresh] = React.useReducer((n) => n + 1, 0);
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
      kept.near = entries[entries.length - 1].isIntersecting;
      if (kept.near && latest.current) catchUp();
    }, { root: box.current.closest("[data-scroll-container]"), rootMargin: "100% 0px" });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const reach = () => {
    if (latest.current) flushSync(catchUp);
  };
  return /* @__PURE__ */ jsx("div", { ref: box, onPointerDownCapture: reach, onFocusCapture: reach, children: /* @__PURE__ */ jsx(ChatRenderers.Provider, { value: kept.renderers, children: /* @__PURE__ */ jsx(Run, { rows: kept.rows }) }) });
}
function useRuns(rows) {
  const [kept] = useState(() => ({ run: /* @__PURE__ */ new Map(), next: 0 }));
  const runs = [];
  const used = /* @__PURE__ */ new Set();
  rows.forEach((row, i) => {
    const last = runs[runs.length - 1];
    let key = kept.run.get(row.id);
    if (key === void 0) {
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
function Transcript({ messages, renderContent, renderReasoning, renderActions, renderBadges, assistantAvatar, editingId, setEditing }) {
  const chatRenderers = useSteady({ renderContent, renderReasoning });
  const runs = useRuns(messages.map(({ className: messageClass, ...message }) => {
    const assistant = message.role === "assistant";
    return {
      ...message,
      actions: message.actions ?? (assistant ? renderActions?.(message.id) : void 0),
      badges: message.badges ?? (assistant ? renderBadges?.(message.id) : void 0),
      messageClass,
      editing: Boolean(message.edit) && editingId === message.id,
      setEditing,
      assistantAvatar
    };
  }));
  return runs.map((run) => /* @__PURE__ */ jsx(HeldRun, { rows: run.rows, renderers: chatRenderers }, run.key));
}
var DrawnTranscript = /* @__PURE__ */ React.memo(Transcript);
var arriving = (m) => Boolean(m.streaming || m.status?.active || m.reasoning?.streaming || m.parts?.some((part) => "streaming" in part && part.streaming));
function sameShape(a, b, depth = 0) {
  if (Object.is(a, b)) return true;
  if (typeof a === "function") return typeof b === "function";
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null || depth > 8) return false;
  if (React.isValidElement(a) || React.isValidElement(b)) return React.isValidElement(a) && React.isValidElement(b) && a.type === b.type && a.key === b.key;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameShape(item, b[i], depth + 1));
  const proto = Object.getPrototypeOf(a);
  if (proto !== Object.prototype && proto !== null) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => {
    const was = a[key], is = b[key];
    return key === "content" && typeof was === "string" && typeof is === "string" || key in b && sameShape(was, is, depth + 1);
  });
}
function written(messages) {
  let total = 0;
  for (const m of messages) {
    if (!arriving(m)) continue;
    total += (m.content?.length ?? 0) + (m.reasoning?.content.length ?? 0);
    for (const part of m.parts ?? []) if ("content" in part && typeof part.content === "string") total += part.content.length;
  }
  return total;
}
var HANDLED_MS = 1e3;
function useDrawn(wanted) {
  const later = React.useDeferredValue(wanted);
  const [kept] = useState(() => ({ drawn: wanted, pressed: -Infinity }));
  const now = () => typeof performance === "undefined" ? 0 : performance.now();
  const wait = later !== wanted && wanted.messages.some(arriving) && now() - kept.pressed > HANDLED_MS && later.editingId === wanted.editingId && later.messages.length === wanted.messages.length && wanted.messages.every((m, i) => sameShape(m, later.messages[i])) && // never back to fewer words than are on screen
  written(later.messages) >= written(kept.drawn.messages);
  const shown = wait ? later : wanted;
  React.useLayoutEffect(() => {
    kept.drawn = shown;
  });
  return { shown, press: () => {
    kept.pressed = now();
  } };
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
  const { shown, press } = useDrawn({ messages, renderContent, renderReasoning, renderActions, renderBadges, assistantAvatar, editingId, setEditing });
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
          children: hasTurns ? /* @__PURE__ */ jsxs("div", { className: cn("mx-auto w-full pb-6 pt-2", wide && "max-w-5xl"), "data-chat-column": "", onClickCapture: press, onInputCapture: press, children: [
            /* @__PURE__ */ jsx(DrawnTranscript, { ...shown }),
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
//# sourceMappingURL=chunk-CGPJZ2OO.js.map
//# sourceMappingURL=chunk-CGPJZ2OO.js.map