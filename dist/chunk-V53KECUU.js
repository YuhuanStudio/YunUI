"use client";
import { ThinkingBlock } from './chunk-4OQIPWGC.js';
import { StandIn, useStandIns } from './chunk-XGBAYCJ7.js';
import { AgentRunStatus } from './chunk-YC3IFKFE.js';
import { AgentTimeline } from './chunk-4FNW3SUW.js';
import { useLiveText, createLiveText, LiveTextContext } from './chunk-XGTKPXI7.js';
import { useStreamReveal } from './chunk-E3F2O5Z5.js';
import { MessageActionsContext } from './chunk-66WCAGHZ.js';
import { ChatMessage, MentionedText } from './chunk-DKYNKFUA.js';
import { ChatSources } from './chunk-K3QH5OZ7.js';
import { ChatComposer } from './chunk-O3NK4K2A.js';
import { ChatEmptyState } from './chunk-AD4UL5C5.js';
import { SuggestionList } from './chunk-W6UP4KFK.js';
import { ChatTime, ChatLocaleContext } from './chunk-GM6BI7IP.js';
import { MessageVersions } from './chunk-LCA3CDEW.js';
import { MessageEditButton } from './chunk-5OESNFLK.js';
import { ChatMessageList } from './chunk-A7WAF33M.js';
import { ChatQuote } from './chunk-VU64KUXM.js';
import { useCalendarLocale } from './chunk-JDSCQ3PX.js';
import { fetched } from './chunk-A2RTK36L.js';
import { sameNode, useSteady } from './chunk-SPWF3RB2.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var MessageActions = /* @__PURE__ */ fetched(() => import('./parts/chat/message-actions.js').then((m) => m.MessageActions), /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "inline-block h-6" }));
var MessageEditor = /* @__PURE__ */ fetched(() => import('./parts/chat/message-edit.js').then((m) => m.MessageEditor), /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "h-24" }));
var ReplyNotice = /* @__PURE__ */ fetched(() => import('./parts/chat/reply-notice.js').then((m) => m.ReplyNotice));
var ChatMarker = /* @__PURE__ */ fetched(() => import('./parts/chat/chat-marker.js').then((m) => m.ChatMarker), /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "h-8" }));
var AgentPlan = /* @__PURE__ */ fetched(() => import('./parts/ai/agent-plan.js').then((m) => m.AgentPlan), (plan) => /* @__PURE__ */ jsx("div", { "aria-hidden": true, style: { height: planRoom(plan) } }));
var ApprovalQuestion = /* @__PURE__ */ fetched(() => import('./parts/ai/approval-question.js').then((m) => m.ApprovalQuestion));
var ArtifactCard = /* @__PURE__ */ fetched(() => import('./parts/ai/artifact-card.js').then((m) => m.ArtifactCard), /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "h-12" }));
var AgentJobCard = /* @__PURE__ */ fetched(() => import('./parts/ai/agent-job-card.js').then((m) => m.AgentJobCard), /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "h-12" }));
var JsonView = /* @__PURE__ */ fetched(() => import('./parts/ai/json-view.js').then((m) => m.JsonView));
var TokenConfidence = /* @__PURE__ */ fetched(() => import('./parts/patterns/token-confidence.js').then((m) => m.TokenConfidence));
function planRoom({ items, open, defaultOpen = true, status, elapsedMs, collapseWhenDone = true, maxHeight }) {
  const complete = status === "done" || status === void 0 && elapsedMs !== void 0 && items.every((item) => item.status === "done" || item.status === "skipped");
  if (!(open ?? (complete && collapseWhenDone ? false : defaultOpen))) return 28;
  const rows = items.reduce((sum, item) => sum + (item.note != null ? 44 : 32), 0);
  return 28 + Math.min(rows, typeof maxHeight === "number" ? maxHeight : rows);
}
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
function Answer({ content: drawn, streaming, sources, structured, renderContent, messageId, part }) {
  const live = useLiveText(messageId === void 0 ? void 0 : textKey(messageId, part), streaming, drawn);
  const content = live?.content ?? drawn;
  const shown = useStreamReveal(content, { active: streaming && !!content });
  const own = React.useContext(RowRenderers).renderContent;
  const chat = React.useContext(ChatRenderers).renderContent;
  const render = live?.render ?? own ?? chat ?? renderContent;
  const body = useSteady(
    structured && !streaming ? /* @__PURE__ */ jsx(JsonView, { value: content, ...structured }) : render ? /* @__PURE__ */ jsx(Fragment, { children: render(shown, { streaming, sources, id: messageId }) }) : /* @__PURE__ */ jsx("p", { className: "whitespace-pre-wrap text-sm leading-7", children: shown })
  );
  return body;
}
var textKey = (message, part) => part === void 0 ? message : `${message}/${part}`;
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
      return /* @__PURE__ */ jsx(Answer, { content: part.content, streaming: Boolean(part.streaming), sources, structured, renderContent, messageId, part: part.id });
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
  const stable = React.useCallback((value) => latest.current?.(value), []);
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
  onSourceSelect,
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
  attachments
}) {
  const empty = notice ? void 0 : emptyText;
  const showText = Boolean(content) || !streaming && !reasoning && !attachments && empty != null;
  const selectSource = useStableHandler(onSourceSelect);
  const answerRow = useSteady(sources && sources.length > 0 ? /* @__PURE__ */ jsx(ChatSources, { sources, labels: sourcesLabels, onSelect: selectSource, leading: actions, trailing: bar, "data-testid": "agent-reply-sources" }) : actions || bar ? /* @__PURE__ */ jsxs("div", { className: "-ml-[5px] flex flex-wrap items-center gap-1 text-xs text-muted-foreground", children: [
    actions,
    bar
  ] }) : null);
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-reply", className: cn("min-w-0 space-y-2", className), children: [
    parts ? parts.some(hasSomething) ? /* @__PURE__ */ jsx(Parts, { messageId, parts, renderContent, renderReasoning, sources, structured, onApprove, onReject, onApproveAlways }) : !streaming && !attachments && empty != null ? /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: empty }) : null : /* @__PURE__ */ jsxs(Fragment, { children: [
      reasoning?.content?.trim() || reasoning?.steps?.length ? (
        // hung in the margin as it is among `parts`
        /* @__PURE__ */ jsx("div", { className: "-ml-3", children: /* @__PURE__ */ jsx(Reasoning, { reasoning, defaultOpen: streaming && !content, renderReasoning }) })
      ) : null,
      tools && tools.length > 0 ? /* @__PURE__ */ jsx(AgentTimeline, { blocks: tools, labels: toolsLabels, onApprove, onReject, onApproveAlways }) : null,
      showText ? content ? /* @__PURE__ */ jsx(Answer, { content, streaming, sources, structured, renderContent, messageId }) : /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: empty }) : null,
      questions ? /* @__PURE__ */ jsx("div", { "data-yunui": "agent-reply-questions", children: /* @__PURE__ */ jsx(ApprovalQuestion, { ...questions }) }) : null
    ] }),
    attachments,
    confidence && confidence.tokens.length > 0 ? /* @__PURE__ */ jsx(TokenConfidence, { ...confidence }) : null,
    footer,
    notice ? /* @__PURE__ */ jsx(ReplyNotice, { ...notice }) : null,
    answerRow
  ] });
}
function isEmptyState(value) {
  return typeof value === "object" && value !== null && !React.isValidElement(value) && "title" in value;
}
var RowBody = /* @__PURE__ */ React.memo(function RowBody2({ id, role, name, avatar, badges, status, attachments, mentions, edit, content, messageClass, editing, setEditing, assistantAvatar, actions, actionBar: hasBar, timestamp, at, lastReply: _lastReply, newest, followUps, onFollowUp, foldAfter, foldLabels, quote, continued, ...reply }) {
  const time = at !== void 0 ? /* @__PURE__ */ jsx(ChatTime, { at }) : timestamp;
  const editable = Boolean(edit);
  React.useEffect(() => {
    if (editable) MessageEditor.preload();
  }, [editable]);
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
      typeof content !== "string" ? content : mentions?.length ? /* @__PURE__ */ jsx(MentionedText, { text: content, mentions }) : /* @__PURE__ */ jsx("div", { className: "whitespace-pre-wrap break-words", children: content })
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
        /* @__PURE__ */ jsx(ReplyBody, { ...reply, messageId: id, actions, bar: hasBar ? /* @__PURE__ */ jsx(RowBar, {}) : void 0, content, attachments }),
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
var Row = /* @__PURE__ */ React.memo(function Row2({ row }) {
  return /* @__PURE__ */ jsx(RowView, { ...row });
});
function RowView({ actions, badges, actionBar, versions, renderContent, renderReasoning, ...row }) {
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
var now = () => typeof performance === "undefined" ? 0 : performance.now();
var RUN = 20;
function catchUp(hold) {
  if (!hold.behind) return;
  const next = hold.latest();
  hold.rows = next.rows;
  hold.renderers = next.renderers;
  hold.from = next.from;
  hold.flags = next.flags;
  hold.behind = false;
  hold.refresh?.();
}
var CATCH_UP_MS = 400;
function keeps(was, now2) {
  if (!was) return false;
  const a = was, b = now2;
  return a.renderContent === b.renderContent && a.renderReasoning === b.renderReasoning && sameNode(was, now2, 0, true);
}
function advance(hold, from, flags, renderers, make) {
  hold.latest = () => ({ rows: make(), renderers, from, flags });
  from.length !== hold.from.length || flags.some((flag, i) => flag !== hold.flags[i] || from[i].id !== hold.from[i].id);
  const made = make();
  let changed = made.length !== hold.rows.length;
  let behind = false;
  const rows = made.map((row, i) => {
    const was = hold.rows[i];
    if (was && was.id === row.id && keeps(was, row)) {
      behind ||= !sameNode(was, row);
      return was;
    }
    changed = true;
    return row;
  });
  let drawn = hold.renderers;
  if (drawn !== renderers) {
    if (hold.near) {
      drawn = renderers;
      changed = true;
    } else behind = true;
  }
  if (changed) {
    hold.rows = rows;
    hold.renderers = drawn;
    hold.version += 1;
  }
  hold.from = from;
  hold.flags = flags;
  hold.behind = behind;
}
var Run = /* @__PURE__ */ React.memo(function Run2({ rows, watch }) {
  return rows.map((row) => /* @__PURE__ */ jsx("div", { ref: row.role === "stand" ? watch : void 0, "data-message-id": row.id, className: "yunui-chat-row -mx-4 px-4 md:-mx-6 md:px-6", children: row.role === "marker" ? /* @__PURE__ */ jsx(Marker, { ...row }) : row.role === "stand" ? /* @__PURE__ */ jsx(StandIn, { ...row.stand }) : /* @__PURE__ */ jsx(Row, { row }) }, row.id));
});
var HeldRun = /* @__PURE__ */ React.memo(function HeldRun2({ hold, watch: stands }) {
  const box = React.useRef(null);
  const [, refresh] = React.useReducer((n) => n + 1, 0);
  React.useLayoutEffect(() => {
    hold.refresh = refresh;
    return () => {
      hold.refresh = void 0;
    };
  }, [hold]);
  React.useEffect(() => {
    if (!box.current || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver((entries) => {
      hold.near = entries[entries.length - 1].isIntersecting;
      if (hold.near) catchUp(hold);
    }, { root: box.current.closest("[data-scroll-container]"), rootMargin: "100% 0px" });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [hold]);
  const reach = () => {
    if (hold.behind) flushSync(() => catchUp(hold));
  };
  return (
    // The box the list stops drawing while it is far away: a run, not each row, as the browser tests every such box on
    // every scrolled frame. It reaches out over the list's padding as the rows in it do, so nothing is clipped.
    /* @__PURE__ */ jsx("div", { ref: box, "data-yunui": "chat-run", className: "-mx-4 px-4 [contain-intrinsic-size:auto_600px] md:-mx-6 md:px-6", onPointerOverCapture: reach, onPointerDownCapture: reach, onFocusCapture: reach, onClickCapture: reach, children: /* @__PURE__ */ jsx(ChatRenderers.Provider, { value: hold.renderers, children: /* @__PURE__ */ jsx(Run, { rows: hold.rows, watch: stands }) }) })
  );
});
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
  const make = (entry, flag) => {
    if (entry.role === "marker") {
      return entry.date instanceof Date ? { ...entry, date: entry.date.getTime() } : { ...entry };
    }
    const assistant = entry.role === "assistant";
    const row = {
      ...entry,
      actions: entry.actions ?? (assistant ? renderActions?.(entry.id) : void 0),
      badges: entry.badges ?? (assistant ? renderBadges?.(entry.id) : void 0),
      editing: Boolean(flag & EDITING),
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
      if (flag & LAST_REPLY) row.lastReply = true;
    } else {
      if (flag & UNNAMED && row.name != null) row.name = void 0;
      if (foldUserAfter) {
        row.foldAfter = foldUserAfter;
        if (foldLabels) row.foldLabels = foldLabels;
      }
    }
    if (flag & NEWEST) row.newest = true;
    if (flag & CONTINUED) row.continued = true;
    return row;
  };
  const shared = useSteady({ assistantAvatar, foldLabels });
  const [says] = useState(() => ({ last: shared, turn: 0 }));
  if (says.last !== shared) {
    says.last = shared;
    says.turn += 1;
  }
  const places = messages.map((entry, index) => {
    if (entry.role === "marker") return 0;
    const above = groupSpeakers ? messages[index - 1] : void 0;
    return (entry.edit && editingId === entry.id ? EDITING : 0) | (index === lastReply ? LAST_REPLY : 0) | (index === newest ? NEWEST : 0) | (named ? 0 : UNNAMED) | (entry.continued === void 0 && above?.role === entry.role && sameNode(above.name, entry.name, 0, true) && sameNode(above.avatar, entry.avatar, 0, true) ? CONTINUED : 0) | (foldUserAfter ?? 0) * 32 | says.turn % 1024 * 32768;
  });
  const placeOf = /* @__PURE__ */ new Map();
  messages.forEach((entry, i) => placeOf.set(entry, places[i]));
  const runs = useRuns(messages);
  const stands = useStandIns(messages);
  const [holds] = useState(() => /* @__PURE__ */ new Map());
  const drawn = runs.map((run) => {
    const texts = run.rows.map((entry) => placeOf.get(entry) & (EDITING | LAST_REPLY | NEWEST) ? null : stands.of(entry));
    const flags = run.rows.map((entry, i) => placeOf.get(entry) + (texts[i] === null ? 0 : STAND));
    const nameOf = (i) => {
      const entry = run.rows[i], assistant = entry.role === "assistant";
      return flags[i] & CONTINUED || !assistant && !named ? void 0 : typeof entry.name === "string" ? entry.name : assistant ? "Assistant" : void 0;
    };
    const rows = () => run.rows.map((entry, i) => {
      const text = texts[i];
      if (text === null || entry.role === "marker") return make(entry, flags[i]);
      return { id: entry.id, role: "stand", stand: { role: entry.role, name: nameOf(i), text } };
    });
    let hold = holds.get(run.key);
    if (!hold) holds.set(run.key, hold = { rows: rows(), renderers: chatRenderers, from: run.rows, flags, near: true, behind: false, version: 0, latest: () => ({ rows: rows(), renderers: chatRenderers, from: run.rows, flags }) });
    else if (
      // a run that only stands has no handler and no renderer to be stale: its words are all there is to compare
      hold.rows.length === run.rows.length && hold.rows.every((row, i) => row.role === "stand" && row.id === run.rows[i].id && row.stand.text === texts[i] && row.stand.name === nameOf(i))
    ) hold.from = run.rows;
    else advance(hold, run.rows, flags, chatRenderers, rows);
    return /* @__PURE__ */ jsx(HeldRun, { hold, version: hold.version, watch: stands.watch }, run.key);
  });
  React.useEffect(() => {
    if (![...holds.values()].some((hold) => hold.behind)) return;
    const wait = setTimeout(() => holds.forEach(catchUp), CATCH_UP_MS);
    return () => clearTimeout(wait);
  });
  return drawn;
}
var EDITING = 1;
var LAST_REPLY = 2;
var NEWEST = 4;
var UNNAMED = 8;
var CONTINUED = 16;
var STAND = 2 ** 30;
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
  let extra = 0;
  for (const key in a) {
    extra += 1;
    const was = a[key], is = b[key];
    if (was === is && was !== void 0) continue;
    if (key === "content" && typeof was === "string" && typeof is === "string") continue;
    if (!(key in b) || !sameShape(was, is, depth + 1)) return false;
  }
  for (const _ in b) extra -= 1;
  return extra === 0;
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
function arrivingText(messages) {
  const texts = /* @__PURE__ */ new Map();
  for (const m of messages) {
    if (m.role === "marker" || !arriving(m)) continue;
    if (m.parts) {
      for (const part of m.parts) if (part.type === "text") texts.set(textKey(m.id, part.id), part.content);
    } else if (m.content !== void 0) texts.set(textKey(m.id), m.content);
    if (m.reasoning) texts.set(textKey(m.id, "\n"), m.reasoning.content);
  }
  return texts;
}
function onlyWords(drawn, texts, wanted) {
  if (drawn.editingId !== wanted.editingId || drawn.messages.length !== wanted.messages.length) return null;
  const words = [];
  for (let i = 0; i < wanted.messages.length; i++) {
    const before = drawn.messages[i], after = wanted.messages[i];
    if (before !== after && !sameShape(before, after)) return null;
    if (after.role === "marker") continue;
    if (!arriving(after)) {
      if (before !== after && before.content !== after.content) return null;
      continue;
    }
    const pieces = after.parts ? after.parts.flatMap((part) => part.type === "text" ? [[textKey(after.id, part.id), part.content]] : []) : after.content !== void 0 ? [[textKey(after.id), after.content]] : [];
    if (after.reasoning && after.reasoning.content !== texts.get(textKey(after.id, "\n"))) return null;
    for (const [key, to] of pieces) {
      const from = texts.get(key);
      if (to === from) continue;
      if (!from || !to) return null;
      words.push([key, from, to, after]);
    }
  }
  return words;
}
function FramedTranscript({ wanted, typed: value, pressed, reach }) {
  const [, redraw] = React.useReducer((n) => n + 1, 0);
  const [live] = useState(createLiveText);
  const [kept] = useState(() => ({
    drawn: wanted,
    texts: arrivingText(wanted.messages),
    /** How much text the host had at its last render. */
    said: written(wanted.messages),
    value,
    next: null,
    renderContent: wanted.renderContent,
    behind: false,
    whole: false,
    asked: 0,
    pause: 0
  }));
  const said = written(wanted.messages);
  const hidden = typeof document !== "undefined" && document.hidden;
  const flowing = said !== kept.said, typing = value !== kept.value;
  const found = !kept.whole && !hidden && (flowing || typing) && now() - pressed.current > HANDLED_MS ? onlyWords(kept.drawn, kept.texts, wanted) : null;
  const words = found && (found.length || !flowing) ? found : null;
  const shown = words ? kept.drawn : wanted;
  React.useLayoutEffect(() => {
    kept.said = said;
    kept.value = value;
    window.clearTimeout(kept.pause);
    if (!words) {
      kept.drawn = wanted;
      kept.texts = arrivingText(wanted.messages);
      kept.behind = kept.whole = false;
      kept.next = null;
      live.clear();
      return;
    }
    kept.behind = true;
    kept.next = words;
    kept.renderContent = wanted.renderContent;
    kept.pause = window.setTimeout(() => {
      kept.whole = true;
      redraw();
    }, CATCH_UP_MS);
    if (!words.length) return;
    const hand = () => {
      for (const [key, from, to, message] of kept.next ?? []) live.set(key, { base: from, content: to, render: message.renderContent ?? kept.renderContent });
      kept.next = null;
      if (typeof requestAnimationFrame !== "function") return;
      kept.asked = requestAnimationFrame(() => {
        kept.asked = 0;
        if (kept.next) hand();
      });
    };
    if (!kept.asked) hand();
  });
  React.useLayoutEffect(() => {
    reach.current = () => {
      if (kept.behind) flushSync(() => {
        kept.whole = true;
        redraw();
      });
    };
  }, [reach, kept]);
  React.useEffect(() => () => {
    cancelAnimationFrame(kept.asked);
    window.clearTimeout(kept.pause);
    kept.asked = 0;
  }, [kept]);
  return /* @__PURE__ */ jsx(LiveTextContext.Provider, { value: live, children: /* @__PURE__ */ jsx(DrawnTranscript, { ...shown }) });
}
var SteadyComposer = /* @__PURE__ */ React.memo(ChatComposer, (before, after) => sameNode(before, after));
function useStableHandlers(props) {
  const [kept] = useState(() => ({ now: {}, stable: {} }));
  if (!props) return props;
  const next = { ...props };
  for (const key in next) {
    if (!/^on[A-Z]/.test(key) || typeof next[key] !== "function") continue;
    kept.now[key] = next[key];
    next[key] = kept.stable[key] ??= (...args) => kept.now[key]?.(...args);
  }
  return next;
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
  const pressed = React.useRef(-Infinity);
  const press = () => {
    pressed.current = now();
  };
  const reach = React.useRef(null);
  const upToDate = () => reach.current?.();
  const wanted = { messages, renderContent, renderReasoning, renderActions, renderBadges, renderActionBar, assistantAvatar, groupSpeakers, foldUserAfter, foldLabels, editingId, setEditing };
  const steadyComposer = useStableHandlers(composer && {
    ...composer,
    // a message sent now becomes a turn of its own; one sent while a reply runs waits in the queue
    onSend: () => {
      if (!composer.loading) scroll.current?.pinNextTurn();
      composer.onSend();
    }
  });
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
          children: hasTurns ? /* @__PURE__ */ jsxs("div", { className: cn("mx-auto w-full pb-6 pt-2", wide && "max-w-5xl"), "data-chat-column": "", onPointerOverCapture: upToDate, onPointerDownCapture: upToDate, onFocusCapture: upToDate, onClickCapture: () => {
            upToDate();
            press();
          }, onInputCapture: press, children: [
            /* @__PURE__ */ jsx(ChatLocaleContext.Provider, { value: language, children: /* @__PURE__ */ jsx(FramedTranscript, { wanted, typed: composer?.value, pressed, reach }) }),
            children
          ] }) : null
        }
      ) }),
      composer || notices || footnote ? /* @__PURE__ */ jsx("div", { className: cn("shrink-0 py-3 px-[calc(1rem+var(--yunui-scrollbar,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-[calc(1.5rem+var(--yunui-scrollbar,0px))]", dockClassName), "data-chat-dock": "", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto w-full max-w-[820px]", children: [
        notices,
        steadyComposer ? /* @__PURE__ */ jsx(SteadyComposer, { ...steadyComposer }) : null,
        footnote
      ] }) }) : null
    ] })
  ] });
}

export { AgentChat, AgentReply };
//# sourceMappingURL=chunk-V53KECUU.js.map
//# sourceMappingURL=chunk-V53KECUU.js.map