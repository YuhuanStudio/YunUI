"use client";
import { ThinkingBlock } from './chunk-QJTNVHKI.js';
import { AgentPlan } from './chunk-MEHJHEXB.js';
import { AgentRunStatus } from './chunk-6EWFA2NX.js';
import { AgentTimeline } from './chunk-JMEE2GI7.js';
import { useStreamReveal } from './chunk-RWPYSXVN.js';
import { MessageActionsContext } from './chunk-66WCAGHZ.js';
import { MessageEditButton, MessageEditor, MessageVersions } from './chunk-ODNQL7DP.js';
import { ChatSources } from './chunk-5ROYQ27F.js';
import { ChatComposer } from './chunk-LMIFCEQ5.js';
import { ChatEmptyState } from './chunk-XU2E4SJ4.js';
import { SuggestionList } from './chunk-KLCQ47Z3.js';
import { ChatTime, ChatLocaleContext } from './chunk-GM6BI7IP.js';
import { ChatMessageList } from './chunk-XBY3DYTR.js';
import { ChatQuote } from './chunk-NR36B6JO.js';
import { ChatMessage } from './chunk-NDV7NJ52.js';
import { fetched } from './chunk-QPCUAB2M.js';
import { useCalendarLocale } from './chunk-JDSCQ3PX.js';
import { sameNode, useSteady } from './chunk-SPWF3RB2.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var MessageActions = /* @__PURE__ */ fetched(() => import('./parts/chat/message-actions.js').then((m) => m.MessageActions), /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "inline-block h-6" }));
var ReplyNotice = /* @__PURE__ */ fetched(() => import('./parts/chat/reply-notice.js').then((m) => m.ReplyNotice));
var ChatMarker = /* @__PURE__ */ fetched(() => import('./parts/chat/chat-marker.js').then((m) => m.ChatMarker), /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "h-8" }));
var ApprovalQuestion = /* @__PURE__ */ fetched(() => import('./parts/ai/approval-question.js').then((m) => m.ApprovalQuestion));
var ArtifactCard = /* @__PURE__ */ fetched(() => import('./parts/ai/artifact-card.js').then((m) => m.ArtifactCard), /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "h-12" }));
var AgentJobCard = /* @__PURE__ */ fetched(() => import('./parts/ai/agent-job-card.js').then((m) => m.AgentJobCard), /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "h-12" }));
var JsonView = /* @__PURE__ */ fetched(() => import('./parts/ai/json-view.js').then((m) => m.JsonView));
var TokenConfidence = /* @__PURE__ */ fetched(() => import('./parts/patterns/token-confidence.js').then((m) => m.TokenConfidence));
var ChatRenderers = /* @__PURE__ */ React.createContext({});
var RowRenderers = /* @__PURE__ */ React.createContext({});
var RowParts = /* @__PURE__ */ React.createContext({});
function RowActions() {
  return /* @__PURE__ */ jsx(Fragment, { children: React.useContext(RowParts).actions });
}
function RowBadges() {
  return /* @__PURE__ */ jsx(Fragment, { children: React.useContext(RowParts).badges });
}
function RowBar({ children }) {
  const bar = React.useContext(RowParts).actionBar;
  return bar ? /* @__PURE__ */ jsxs(MessageActions, { ...bar, children: [
    bar.children,
    children
  ] }) : /* @__PURE__ */ jsx(Fragment, { children });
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
      open: reasoning.open ?? userOpen ?? defaultOpen,
      onOpenChange: (next) => {
        setUserOpen(next);
        reasoning.onOpenChange?.(next);
      }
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
function AgentReply({ actionBar, ...reply }) {
  return /* @__PURE__ */ jsx(ReplyBody, { ...reply, bar: actionBar ? /* @__PURE__ */ jsx(MessageActions, { ...actionBar }) : void 0 });
}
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
  className
}) {
  const empty = notice ? void 0 : emptyText;
  const showText = Boolean(content) || !streaming && !reasoning && empty != null;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-reply", className: cn("min-w-0 space-y-2", className), children: [
    parts ? parts.some(hasSomething) ? /* @__PURE__ */ jsx(Parts, { messageId, parts, renderContent, renderReasoning, sources, structured, onApprove, onReject, onApproveAlways }) : !streaming && empty != null ? /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: empty }) : null : /* @__PURE__ */ jsxs(Fragment, { children: [
      reasoning?.content?.trim() || reasoning?.steps?.length ? /* @__PURE__ */ jsx(Reasoning, { reasoning, defaultOpen: streaming && !content, renderReasoning }) : null,
      tools && tools.length > 0 ? /* @__PURE__ */ jsx(AgentTimeline, { blocks: tools, labels: toolsLabels, onApprove, onReject, onApproveAlways }) : null,
      showText ? content ? /* @__PURE__ */ jsx(Answer, { content, streaming, sources, structured, renderContent, messageId }) : /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: empty }) : null,
      questions ? /* @__PURE__ */ jsx("div", { "data-yunui": "agent-reply-questions", children: /* @__PURE__ */ jsx(ApprovalQuestion, { ...questions }) }) : null
    ] }),
    confidence && confidence.tokens.length > 0 ? /* @__PURE__ */ jsx(TokenConfidence, { ...confidence }) : null,
    footer,
    notice ? /* @__PURE__ */ jsx(ReplyNotice, { ...notice }) : null,
    sources && sources.length > 0 ? /* @__PURE__ */ jsx(ChatSources, { sources, labels: sourcesLabels, leading: actions, trailing: bar, "data-testid": "agent-reply-sources" }) : actions || bar ? /* @__PURE__ */ jsxs("div", { className: "-ml-[5px] flex flex-wrap items-center gap-1 text-xs text-muted-foreground", children: [
      actions,
      bar
    ] }) : null
  ] });
}
function isEmptyState(value) {
  return typeof value === "object" && value !== null && !React.isValidElement(value) && "title" in value;
}
var RowBody = /* @__PURE__ */ React.memo(function RowBody2({ id, role, name, avatar, badges, status, attachments, edit, content, messageClass, editing, setEditing, assistantAvatar, actions, actionBar: hasBar, timestamp, at, lastReply: _lastReply, newest, followUps, onFollowUp, foldAfter, foldLabels, quote, continued, ...reply }) {
  const time = at !== void 0 ? /* @__PURE__ */ jsx(ChatTime, { at }) : timestamp;
  if (role === "user") {
    const pencil = edit ? /* @__PURE__ */ jsx(MessageEditButton, { label: edit.labels?.open ?? "Edit message", disabled: edit.disabled, onClick: () => setEditing(id) }) : null;
    const userActions = actions || hasBar || pencil ? /* @__PURE__ */ jsxs(Fragment, { children: [
      actions,
      hasBar ? /* @__PURE__ */ jsx(RowBar, { children: pencil }) : pencil ? /* @__PURE__ */ jsx("span", { className: QUIET, "data-quiet": "", children: pencil }) : null
    ] }) : void 0;
    const fold = foldAfter && !editing && (typeof content !== "string" || mayFold(content, foldAfter)) ? foldAfter : void 0;
    return /* @__PURE__ */ jsx(ChatMessage, { role: "user", density: "compact", continued, className: messageClass, name, avatar, badges, timestamp: time, foldLines: fold, foldLabels, actions: editing ? void 0 : userActions, children: editing && edit ? /* @__PURE__ */ jsx(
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
      quote ? /* @__PURE__ */ jsx(ChatQuote, { ...quote }) : null,
      attachments,
      typeof content === "string" ? /* @__PURE__ */ jsx("div", { className: "whitespace-pre-wrap break-words", children: content }) : content
    ] }) });
  }
  return /* @__PURE__ */ jsxs(
    ChatMessage,
    {
      role: "assistant",
      density: "compact",
      continued,
      name,
      avatar: avatar ?? assistantAvatar,
      timestamp: time,
      className: cn("max-sm:gap-0 max-sm:[&>div:first-child:not(:only-child)]:hidden", messageClass),
      badges: status || badges ? /* @__PURE__ */ jsxs(Fragment, { children: [
        status ? (
          // Said once: while the reply itself shows the activity, this one is only heard.
          /* @__PURE__ */ jsx("span", { className: showsActivity(reply) ? "sr-only" : "contents", children: /* @__PURE__ */ jsx(AgentRunStatus, { label: status.label, phase: status.phase, active: status.active, elapsed: status.elapsed, className: "min-h-6 py-0" }) })
        ) : null,
        badges
      ] }) : void 0,
      children: [
        /* @__PURE__ */ jsx(ReplyBody, { ...reply, messageId: id, actions, bar: hasBar ? /* @__PURE__ */ jsx(RowBar, {}) : void 0, content }),
        newest && !reply.streaming && followUps?.length ? /* @__PURE__ */ jsx("div", { "data-yunui": "agent-chat-follow-ups", children: /* @__PURE__ */ jsx(SuggestionList, { className: "mt-2", items: followUps, onPick: onFollowUp, idBase: `${id}-follow-up` }) }) : null
      ]
    }
  );
}, (before, after) => sameNode(before, after));
var QUIET = "inline-flex transition-opacity duration-(--dur-fast) motion-reduce:transition-none [@media(hover:hover)]:data-quiet:opacity-0 [@media(hover:hover)]:data-quiet:group-hover:opacity-100 data-quiet:group-focus-within:opacity-100";
function mayFold(text, lines) {
  let count = text.length / 18;
  for (let at = text.indexOf("\n"); at !== -1 && count <= lines; at = text.indexOf("\n", at + 1)) count += 1;
  return count > lines;
}
function Row({ actions, badges, actionBar, versions, renderContent, renderReasoning, ...row }) {
  const switcher = versions && versions.count > 1 ? /* @__PURE__ */ jsx(MessageVersions, { ...versions }) : null;
  const parts = useSteady({ actions: switcher || actions ? /* @__PURE__ */ jsxs(Fragment, { children: [
    switcher,
    actions
  ] }) : void 0, badges, actionBar });
  const renderers = useSteady({ renderContent, renderReasoning });
  const bar = BAR[row.streaming ? "arriving" : row.role === "assistant" && row.lastReply ? "shown" : "quiet"];
  return /* @__PURE__ */ jsx(RowRenderers.Provider, { value: renderers, children: /* @__PURE__ */ jsx(RowParts.Provider, { value: parts, children: /* @__PURE__ */ jsx(MessageActionsContext.Provider, { value: bar, children: /* @__PURE__ */ jsx(RowBody, { ...row, actions: parts.actions ? /* @__PURE__ */ jsx(RowActions, {}) : void 0, badges: badges ? /* @__PURE__ */ jsx(RowBadges, {}) : void 0, actionBar: Boolean(actionBar) }) }) }) });
}
var BAR = { arriving: { hidden: true }, shown: { quiet: false }, quiet: { quiet: true } };
var Marker = /* @__PURE__ */ React.memo(function Marker2({ id: _id, role: _role, messageClass, className, ...marker }) {
  return /* @__PURE__ */ jsx(ChatMarker, { ...marker, className: cn(className, messageClass) });
}, (before, after) => sameNode(before, after));
var RUN = 20;
var Run = /* @__PURE__ */ React.memo(function Run2({ rows }) {
  return rows.map((row) => (
    // The box the list stops drawing while it is far away. It reaches out over the list's padding, so
    // what hangs out of a row (the lines beside a phone's work rows, focus rings) is not clipped.
    /* @__PURE__ */ jsx("div", { "data-message-id": row.id, className: "yunui-chat-row -mx-4 px-4 [contain-intrinsic-size:auto_120px] md:-mx-6 md:px-6", children: row.role === "marker" ? /* @__PURE__ */ jsx(Marker, { ...row }) : /* @__PURE__ */ jsx(Row, { ...row }) }, row.id)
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
var SHARES_A_LINE = /* @__PURE__ */ new Set(["model", "compacted", "checkpoint"]);
function shareLines(messages) {
  const entries = [];
  for (const entry of messages) {
    const above = entries[entries.length - 1];
    if (entry.role === "marker" && above?.role === "marker" && SHARES_A_LINE.has(entry.kind) && SHARES_A_LINE.has(above.kind)) {
      const { role: _role, ...marker } = entry;
      entries[entries.length - 1] = { ...above, also: [...above.also ?? [], marker] };
    } else entries.push(entry);
  }
  return entries;
}
function severalAuthors(messages) {
  let author;
  for (const entry of messages) {
    if (entry.role !== "user" || entry.name == null) continue;
    if (author === void 0) author = entry.name;
    else if (!sameNode(author, entry.name, 0, true)) return true;
  }
  return false;
}
function Transcript({ messages: given, renderContent, renderReasoning, renderActions, renderBadges, renderActionBar, assistantAvatar, groupSpeakers = false, foldUserAfter = 12, foldLabels, editingId, setEditing }) {
  const chatRenderers = useSteady({ renderContent, renderReasoning });
  const messages = shareLines(given);
  const named = severalAuthors(given);
  let lastReply = messages.length - 1, newest = messages.length - 1;
  while (lastReply >= 0 && messages[lastReply].role !== "assistant") lastReply -= 1;
  while (newest >= 0 && messages[newest].role === "marker") newest -= 1;
  const runs = useRuns(messages.map((entry, index) => {
    if (entry.role === "marker") {
      return entry.date instanceof Date ? { ...entry, date: entry.date.getTime() } : { ...entry };
    }
    const assistant = entry.role === "assistant";
    const row = {
      ...entry,
      actions: entry.actions ?? (assistant ? renderActions?.(entry.id) : void 0),
      badges: entry.badges ?? (assistant ? renderBadges?.(entry.id) : void 0),
      editing: Boolean(entry.edit) && editingId === entry.id,
      setEditing,
      assistantAvatar
    };
    if (row.className !== void 0) {
      row.messageClass = row.className;
      delete row.className;
    }
    if (entry.timestamp instanceof Date) {
      row.at = entry.timestamp.getTime();
      row.timestamp = void 0;
    }
    if (assistant) {
      const bar = entry.actionBar ?? renderActionBar?.(entry.id);
      if (bar) row.actionBar = bar;
      if (index === lastReply) row.lastReply = true;
    } else {
      if (!named && row.name != null) row.name = void 0;
      if (foldUserAfter) {
        row.foldAfter = foldUserAfter;
        if (foldLabels) row.foldLabels = foldLabels;
      }
    }
    if (index === newest) row.newest = true;
    const above = groupSpeakers ? messages[index - 1] : void 0;
    if (entry.continued === void 0 && above?.role === entry.role && sameNode(above.name, entry.name, 0, true) && sameNode(above.avatar, entry.avatar, 0, true)) row.continued = true;
    return row;
  }));
  return runs.map((run) => /* @__PURE__ */ jsx(HeldRun, { rows: run.rows, renderers: chatRenderers }, run.key));
}
var DrawnTranscript = /* @__PURE__ */ React.memo(Transcript);
var arriving = (m) => m.role !== "marker" && Boolean(m.streaming || m.status?.active || m.reasoning?.streaming || m.parts?.some((part) => "streaming" in part && part.streaming));
function sameShape(a, b, depth = 0) {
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
    const was = a[key], is = b[key];
    return key === "content" && typeof was === "string" && typeof is === "string" || key in b && sameShape(was, is, depth + 1);
  });
}
function written(messages) {
  let total = 0;
  for (const m of messages) {
    if (m.role === "marker" || !arriving(m)) continue;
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
  const scroll = React.useRef(null);
  React.useImperativeHandle(listRef, () => scroll.current, []);
  const hasTurns = messages.length > 0 || Boolean(children);
  const { shown, press } = useDrawn({ messages, renderContent, renderReasoning, renderActions, renderBadges, renderActionBar, assistantAvatar, groupSpeakers, foldUserAfter, foldLabels, editingId, setEditing });
  const language = useCalendarLocale(locale);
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
          ...list,
          ref: scroll,
          jumpToLatestLabel,
          className: "px-4 md:px-6",
          empty: emptyNode ? /* @__PURE__ */ jsx("div", { className: "w-full max-w-xl px-1 py-6", children: emptyNode }) : void 0,
          children: hasTurns ? /* @__PURE__ */ jsxs("div", { className: cn("mx-auto w-full pb-6 pt-2", wide && "max-w-5xl"), "data-chat-column": "", onClickCapture: press, onInputCapture: press, children: [
            /* @__PURE__ */ jsx(ChatLocaleContext.Provider, { value: language, children: /* @__PURE__ */ jsx(DrawnTranscript, { ...shown }) }),
            children
          ] }) : null
        }
      ) }),
      composer || notices || footnote ? /* @__PURE__ */ jsx("div", { className: cn("shrink-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6", dockClassName), "data-chat-dock": "", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto w-full max-w-[820px]", children: [
        notices,
        composer ? (
          // a message sent now becomes a turn of its own; one sent while a reply runs waits in the queue
          /* @__PURE__ */ jsx(ChatComposer, { ...composer, onSend: () => {
            if (!composer.loading) scroll.current?.pinNextTurn();
            composer.onSend();
          } })
        ) : null,
        footnote
      ] }) }) : null
    ] })
  ] });
}

export { AgentChat, AgentReply };
//# sourceMappingURL=chunk-S2DD6HW4.js.map
//# sourceMappingURL=chunk-S2DD6HW4.js.map