"use client";
import { encodeChatId, getSafeChatHref, getSafeChatImage, siteName, ChatMessage } from './chunk-7WL6FS6U.js';
export { ChatComposer, ChatMessage, ChatMessageList, ChatSources, ContextCards, GenerationStats, LIVE_READING_INTERVAL_MS, MessageEditButton, MessageEditor, MessageVersions, SourceFavicon, formatCostUsd, formatTokenCount, nextRevealEnd, useStreamReveal } from './chunk-7WL6FS6U.js';
import { Button, Badge } from './chunk-K5ATTQT7.js';
import { mergeLabels } from './chunk-GRUB2GXF.js';
import './chunk-GSE44BC6.js';
import './chunk-GXUE57DC.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { cn } from './chunk-VSS7ASN2.js';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import * as React from 'react';
import { useId, useState, useRef, useEffect, useLayoutEffect } from 'react';
import { FileText, Loader2, AlertCircle, Globe, Sparkles, X } from 'lucide-react';
import { createPortal } from 'react-dom';

function ChatHeader({
  left,
  status,
  actions,
  className,
  children
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-yunui": "chat-header",
      className: cn(
        "flex min-h-[54px] shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border bg-background px-3 py-2.5 text-sm sm:h-[62px] sm:flex-nowrap sm:px-6 sm:py-0",
        className
      ),
      children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { className: "flex min-w-0 flex-1 items-center gap-3", children: left }),
        /* @__PURE__ */ jsx("div", { className: "flex min-w-0 items-center gap-2 sm:gap-3", children: status }),
        /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1.5", children: actions })
      ] })
    }
  );
}
function ChatAttachment({
  name,
  meta,
  icon,
  preview,
  status = "idle",
  progress,
  actions,
  className,
  ...props
}) {
  const boundedProgress = typeof progress === "number" && Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : void 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "group relative flex min-w-0 items-center gap-2 rounded-lg border border-border/70 bg-muted/50 px-2 py-1.5 text-foreground",
        "transition-colors hover:bg-muted/70",
        // Was a bare `error` colour name with an alpha modifier, which emits
        // nothing: `error` is a CSS custom property, not a registered Tailwind
        // palette colour, so the tint was invisible. The `-soft` helpers are real.
        status === "error" && "border-error-soft bg-error-soft",
        className
      ),
      ...props,
      children: [
        /* @__PURE__ */ jsx("div", { className: "flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md text-muted-foreground", children: preview ?? icon ?? /* @__PURE__ */ jsx(FileText, { "aria-hidden": true, className: "h-4 w-4" }) }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("div", { className: "truncate text-[11.5px] font-medium leading-4 text-foreground", children: name }),
          meta != null ? /* @__PURE__ */ jsx("div", { className: cn("truncate text-[10.5px] leading-4 text-muted-foreground", status === "error" && "text-error"), children: meta }) : null,
          status === "loading" && boundedProgress !== void 0 ? /* @__PURE__ */ jsx(
            "div",
            {
              className: "mt-1.5 h-0.5 overflow-hidden rounded-full bg-border",
              role: "progressbar",
              "aria-label": typeof name === "string" ? name : void 0,
              "aria-valuemin": 0,
              "aria-valuemax": 100,
              "aria-valuenow": boundedProgress,
              children: /* @__PURE__ */ jsx(
                "div",
                {
                  className: "h-full rounded-full bg-primary transition-[width] duration-(--dur-fast)",
                  style: { width: `${boundedProgress}%` }
                }
              )
            }
          ) : null
        ] }),
        status === "loading" ? /* @__PURE__ */ jsx(Loader2, { "aria-hidden": true, className: "h-4 w-4 shrink-0 animate-spin text-muted-foreground" }) : null,
        status === "error" ? /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": true, className: "h-4 w-4 shrink-0 text-error" }) : null,
        actions ? /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: actions }) : null
      ]
    }
  );
}
function ChatAttachmentList({ label, children, className, ...props }) {
  const items = React.Children.toArray(children);
  if (items.length === 0) return null;
  return /* @__PURE__ */ jsx("ul", { "data-yunui": "chat-attachment-list", "aria-label": label, className: cn("flex min-w-0 flex-wrap items-center gap-1.5", className), ...props, children: items.map((item, i) => /* @__PURE__ */ jsx("li", { className: "min-w-0 max-w-full", children: item }, React.isValidElement(item) && item.key != null ? item.key : i)) });
}
function SuggestionList({ items, onPick, idBase, className }) {
  return /* @__PURE__ */ jsx("div", { className: cn("flex flex-col", className), children: items.map((text, index) => /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      disabled: !onPick,
      onClick: () => onPick?.(text, index),
      className: "-mx-1.5 flex min-h-8 items-center gap-2 rounded-md border-b border-border px-1.5 py-1.5 text-left text-[12.5px] text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50",
      children: [
        /* @__PURE__ */ jsxs("svg", { width: "11", height: "11", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "shrink-0 text-muted-foreground", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx("path", { d: "M9 10l-5 5 5 5" }),
          /* @__PURE__ */ jsx("path", { d: "M20 4v7a4 4 0 0 1-4 4H4" })
        ] }),
        text
      ]
    },
    `${idBase}-${index}`
  )) });
}
var citationHref = (sourceId) => `#yunui-cite-${encodeURIComponent(sourceId)}`;
function parseCitationHref(href) {
  if (!href?.startsWith("#yunui-cite-")) return void 0;
  try {
    return decodeURIComponent(href.slice("#yunui-cite-".length));
  } catch {
    return void 0;
  }
}
var DEFAULT_LABELS = {
  sources: "sources",
  followUps: "Follow-ups",
  actions: "Answer actions",
  copyAnswer: "Copy answer",
  retryAnswer: "Retry answer",
  positiveFeedback: "Helpful",
  negativeFeedback: "Not helpful",
  streaming: "Answer is streaming",
  error: "This answer could not be completed.",
  cancelled: "Generation cancelled.",
  empty: "No answer was returned."
};
var ACTIONS = [
  { action: "copy", label: "copyAnswer", path: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "9", y: "9", width: "12", height: "12", rx: "2.5" }),
    /* @__PURE__ */ jsx("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
  ] }) },
  { action: "retry", label: "retryAnswer", path: /* @__PURE__ */ jsx("path", { d: "M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" }) },
  { action: "positive", label: "positiveFeedback", path: /* @__PURE__ */ jsx("path", { d: "M7 10v12M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88z" }) },
  { action: "negative", label: "negativeFeedback", path: /* @__PURE__ */ jsx("path", { d: "M17 14V2M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88z" }) }
];
function StreamingText({
  content,
  sources = [],
  followUps = [],
  state = "complete",
  visibleCount,
  sourcesOpen,
  defaultSourcesOpen = false,
  onSourcesOpenChange,
  labels,
  onAction,
  onFollowUp,
  renderContent,
  revealActions = "always",
  extraActions,
  errorActions,
  className
}) {
  const baseId = useId();
  const sourceToggleId = `${baseId}-sources-toggle`;
  const { Image, Link } = useYunUI();
  const sourceListId = `${baseId}-sources`;
  const [internalSourcesOpen, setInternalSourcesOpen] = useState(defaultSourcesOpen);
  const sourceUnit = labels?.sources ?? (sources.length === 1 ? "source" : "sources");
  const label = mergeLabels(DEFAULT_LABELS, { ...labels, sources: sourceUnit });
  const controlledOpen = sourcesOpen !== void 0;
  const isSourcesOpen = controlledOpen ? sourcesOpen : internalSourcesOpen;
  const canChangeSourcesOpen = !controlledOpen || Boolean(onSourcesOpenChange);
  const isComplete = state === "complete";
  const count = state === "error" || state === "cancelled" ? content.length : Math.max(0, Math.min(Number.isFinite(visibleCount) ? Math.floor(visibleCount) : content.length, content.length));
  const visibleContent = content.slice(0, count);
  const settledRef = useRef(count);
  const settled = settledRef.current;
  useEffect(() => {
    settledRef.current = count;
  });
  const fadeFrom = state === "streaming" ? settled : Number.POSITIVE_INFINITY;
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const hasSourceDisclosure = isComplete && sources.length > 0;
  const showSourceList = hasSourceDisclosure && isSourcesOpen;
  const setSourcesOpen = (next) => {
    if (!canChangeSourcesOpen) return;
    if (!controlledOpen) setInternalSourcesOpen(next);
    onSourcesOpenChange?.(next);
  };
  const stateMessage = state === "error" ? label.error : state === "cancelled" ? label.cancelled : void 0;
  const isEmpty = state === "empty" && visibleContent.length === 0;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "streaming-text", "data-state": state, className: cn("w-full", className), children: [
    isEmpty ? /* @__PURE__ */ jsx("p", { role: "status", className: "text-[13px] leading-relaxed text-muted-foreground", children: label.empty }) : renderContent ? /* @__PURE__ */ jsxs("div", { className: "min-w-0 break-words text-[13px] leading-relaxed text-foreground", children: [
      renderContent(visibleContent.map((token) => (token.cite || token.sourceId) && token.sourceId && sourceById.has(token.sourceId) ? `[${token.text.replace(/[\[\]]/g, "")}](${citationHref(token.sourceId)})` : token.text).join("")),
      state === "streaming" ? /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: label.streaming }) : null,
      state === "streaming" ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", "data-yunui": "streaming-caret", className: "ml-0.5 inline-block h-3 w-0.5 translate-y-0.5 rounded-full bg-foreground motion-safe:animate-pulse motion-reduce:animate-none" }) : null
    ] }) : /* @__PURE__ */ jsxs("p", { className: "whitespace-pre-wrap break-words text-[13px] leading-relaxed text-foreground", children: [
      visibleContent.map((token, index) => {
        if (token.cite || token.sourceId) {
          const source = token.sourceId ? sourceById.get(token.sourceId) : void 0;
          const tokenKey = token.id ? `${baseId}-token-id-${encodeChatId(token.id)}` : `${baseId}-token-index-${index}`;
          if (!source) return token.text ? /* @__PURE__ */ jsx("span", { children: token.text }, tokenKey) : null;
          const safeHref = getSafeChatHref(source.href);
          const sourceLabel = source.domain || source.name;
          const chip = /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(SourceImage, { Image, source }),
            /* @__PURE__ */ jsx("span", { children: sourceLabel })
          ] });
          const citationContent = /* @__PURE__ */ jsxs(Fragment, { children: [
            token.text ? /* @__PURE__ */ jsx("span", { children: token.text }) : null,
            chip
          ] });
          return safeHref ? /* @__PURE__ */ jsx(Link, { href: safeHref.href, target: safeHref.external ? "_blank" : void 0, rel: safeHref.external ? "noopener noreferrer" : void 0, "aria-label": `${source.name} (${sourceLabel})`, className: "mx-1 inline-flex translate-y-[-1px] items-center gap-1 rounded-md border border-border bg-muted/60 px-1 align-middle font-mono text-[10.5px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", children: citationContent }, tokenKey) : /* @__PURE__ */ jsxs("span", { className: "mx-1 inline-flex translate-y-[-1px] items-center gap-1 rounded-md border border-border bg-muted/60 px-1 align-middle font-mono text-[10.5px] text-muted-foreground", children: [
            token.text ? /* @__PURE__ */ jsx("span", { children: token.text }) : null,
            /* @__PURE__ */ jsx(SourceImage, { Image, source }),
            /* @__PURE__ */ jsx("span", { className: "sr-only", children: source.name }),
            /* @__PURE__ */ jsx("span", { children: sourceLabel })
          ] }, tokenKey);
        }
        return /* @__PURE__ */ jsx("span", { className: index >= fadeFrom ? "yunui-chunk-in" : void 0, children: token.text }, token.id ? `${baseId}-token-id-${encodeChatId(token.id)}` : `${baseId}-token-index-${index}`);
      }),
      state === "streaming" ? /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: label.streaming }) : null,
      state === "streaming" ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "ml-0.5 inline-block h-3 w-0.5 translate-y-0.5 rounded-full bg-foreground streaming-cursor motion-reduce:animate-none" }) : null
    ] }),
    stateMessage ? /* @__PURE__ */ jsx("p", { role: "status", className: "mt-1 text-[12px] leading-relaxed text-muted-foreground", children: stateMessage }) : null,
    stateMessage && errorActions ? /* @__PURE__ */ jsx("div", { "data-yunui": "streaming-error-actions", className: "mt-2 flex flex-wrap items-center gap-2", children: errorActions }) : null,
    isComplete ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("div", { className: cn("mt-2 flex items-center gap-0.5", revealActions === "hover" && "opacity-0 transition-opacity duration-(--dur-fast) ease-(--ease-standard) focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"), "data-reveal": revealActions, role: "group", "aria-label": label.actions, children: [
        ACTIONS.map(({ action, label: labelKey, path }) => /* @__PURE__ */ jsx("button", { type: "button", "aria-label": label[labelKey], disabled: !onAction, onClick: () => onAction?.(action), className: "inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", children: /* @__PURE__ */ jsx("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: path }) }, action)),
        extraActions,
        hasSourceDisclosure ? /* @__PURE__ */ jsxs("button", { id: sourceToggleId, type: "button", "aria-expanded": isSourcesOpen, "aria-controls": sourceListId, "aria-label": `${sources.length} ${label.sources}`, disabled: !canChangeSourcesOpen, onClick: () => setSourcesOpen(!isSourcesOpen), className: "ml-1 flex min-h-7 items-center gap-1.5 rounded-md px-1.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", children: [
          /* @__PURE__ */ jsx("span", { className: "flex -space-x-1", children: sources.filter((s, i, all) => all.findIndex((o) => sourceKey(o) === sourceKey(s)) === i).slice(0, 3).map((source) => /* @__PURE__ */ jsx(SourceImage, { Image, source, compact: true }, source.id)) }),
          /* @__PURE__ */ jsxs("span", { children: [
            sources.length,
            " ",
            label.sources
          ] }),
          /* @__PURE__ */ jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", className: cn("transition-transform", isSourcesOpen && "rotate-180"), children: /* @__PURE__ */ jsx("path", { d: "m6 9 6 6 6-6" }) })
        ] }) : null
      ] }),
      hasSourceDisclosure ? /* @__PURE__ */ jsx("div", { id: sourceListId, role: "region", "aria-labelledby": sourceToggleId, "aria-hidden": !showSourceList, inert: !showSourceList, className: "grid transition-[grid-template-rows,opacity] duration-(--dur-slow)", style: { gridTemplateRows: showSourceList ? "1fr" : "0fr", opacity: showSourceList ? 1 : 0, transitionTimingFunction: "var(--ease-standard)" }, children: /* @__PURE__ */ jsx("div", { className: "overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "mt-1.5 flex flex-col rounded-lg border border-border bg-muted/40 p-1", children: sources.map((source) => {
        const safeHref = getSafeChatHref(source.href);
        const row = /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(SourceImage, { Image, source }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: source.name }),
          /* @__PURE__ */ jsx("span", { className: "ml-auto min-w-0 truncate font-mono text-[10.5px] text-muted-foreground", children: source.domain })
        ] });
        return safeHref ? /* @__PURE__ */ jsx(Link, { href: safeHref.href, target: safeHref.external ? "_blank" : void 0, rel: safeHref.external ? "noopener noreferrer" : void 0, className: "flex min-h-8 items-center gap-2 rounded-md px-1.5 py-1 text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", children: row }, source.id) : /* @__PURE__ */ jsx("div", { className: "flex min-h-8 items-center gap-2 rounded-md px-1.5 py-1 text-[12px] text-muted-foreground", children: row }, source.id);
      }) }) }) }) : null,
      followUps.length > 0 ? /* @__PURE__ */ jsxs("div", { className: "mt-2.5", children: [
        /* @__PURE__ */ jsx("p", { className: "text-[12px] font-medium text-muted-foreground", children: label.followUps }),
        /* @__PURE__ */ jsx(SuggestionList, { className: "mt-0.5", items: followUps, onPick: onFollowUp, idBase: `${baseId}-follow-up` })
      ] }) : null
    ] }) : null
  ] });
}
function SourceImage({ Image, source, compact = false }) {
  const [failedImage, setFailedImage] = useState();
  const image = getSafeChatImage(source.image);
  const className = cn("shrink-0 rounded-[4px] bg-tile", compact ? "size-[18px] ring-2 ring-background" : "size-4");
  const size = compact ? 18 : 16;
  const name = source.domain ? siteName(source.domain) : source.name.trim();
  const tile = cn("inline-flex items-center justify-center font-semibold leading-none text-muted-foreground", className, compact ? "text-[10px]" : "text-[9px]");
  if (image && failedImage !== image) return /* @__PURE__ */ jsx(Image, { src: image, alt: "", width: size, height: size, className: cn("source-avatar object-cover", className), onError: () => setFailedImage(image) });
  if (!name) return /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: tile, children: /* @__PURE__ */ jsx(Globe, { className: compact ? "size-3" : "size-2.5" }) });
  return /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: tile, children: (Array.from(name)[0] ?? "").toUpperCase() });
}
var sourceKey = (s) => s.domain ? siteName(s.domain) || s.domain : s.name;
function ChatEmptyState({ avatar, title, subtitle, suggestions = [], onSuggest, labels, className }) {
  const id = useId();
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-empty-state", className: cn("flex w-full flex-col gap-3 py-1", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2.5", children: [
      /* @__PURE__ */ jsx("div", { className: "shrink-0", children: avatar ?? /* @__PURE__ */ jsx("div", { className: "flex size-7 items-center justify-center rounded-[9px] bg-foreground text-background shadow-sm", children: /* @__PURE__ */ jsx(Sparkles, { "aria-hidden": true, className: "size-3.5" }) }) }),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("p", { className: "text-[15px] font-semibold leading-7 text-foreground", children: title }),
        subtitle != null && /* @__PURE__ */ jsx("p", { className: "text-[13px] text-muted-foreground", children: subtitle })
      ] })
    ] }),
    suggestions.length > 0 && /* @__PURE__ */ jsx("div", { role: "group", "aria-label": labels?.suggestions ?? "Suggestions", className: "pl-[38px]", children: /* @__PURE__ */ jsx(SuggestionList, { items: suggestions, onPick: onSuggest, idBase: `${id}-suggest` }) })
  ] });
}
var GAP = 12;
var MARGIN = 16;
function rectOf(anchor) {
  if (!anchor) return null;
  if (typeof anchor.x === "number" && !("getBoundingClientRect" in anchor) && !("width" in anchor)) {
    const p = anchor;
    return { left: p.x, right: p.x, top: p.y, bottom: p.y };
  }
  const r = "getBoundingClientRect" in anchor ? anchor.getBoundingClientRect() : anchor;
  return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
}
function clear(at, w, h, selector) {
  const rects = [...document.querySelectorAll(selector)].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
  const hit = (p) => rects.filter((r) => p.left < r.right && p.left + w > r.left && p.top < r.bottom && p.top + h > r.top);
  let up = at;
  for (let i = 0; i <= rects.length; i++) {
    const over = hit(up);
    if (!over.length) return up;
    up = { left: at.left, top: Math.min(...over.map((r) => r.top)) - GAP - h };
    if (up.top < MARGIN) break;
  }
  const beside = { left: Math.max(...hit(at).map((r) => r.right)) + GAP, top: at.top };
  return beside.left + w + MARGIN <= innerWidth && !hit(beside).length ? beside : at;
}
function ChatNudgeBubble({ label, text, action, onReply, onDismiss, variant = "bubble", anchor, placement = "auto", avoid, autoDismissMs, labels, className, ...rest }) {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  useEffect(() => {
    if (!autoDismissMs) return;
    const t = setTimeout(() => dismissRef.current?.(), autoDismissMs);
    return () => clearTimeout(t);
  }, [autoDismissMs, text]);
  const actionButton = action ? /* @__PURE__ */ jsx(Button, { size: "sm", variant: variant === "bubble" ? "primary" : "secondary", className: "h-7 px-2.5 text-xs", onClick: action.onClick, children: action.label }) : null;
  if (variant === "inline") {
    return /* @__PURE__ */ jsx(
      ChatMessage,
      {
        role: "system",
        variant: "note",
        className,
        badges: label ? /* @__PURE__ */ jsx(Badge, { variant: "outline", children: label }) : void 0,
        actions: actionButton || onReply ? /* @__PURE__ */ jsxs(Fragment, { children: [
          actionButton,
          onReply && /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", className: "h-7 px-2.5 text-xs", onClick: onReply, children: labels?.reply ?? "Reply" })
        ] }) : void 0,
        children: text
      }
    );
  }
  return /* @__PURE__ */ jsx(
    BubbleBody,
    {
      label,
      text,
      actionButton,
      onReply,
      onDismiss,
      anchor,
      placement,
      avoid,
      labels,
      className,
      rest
    }
  );
}
function BubbleBody({
  label,
  text,
  actionButton,
  onReply,
  onDismiss,
  anchor,
  placement,
  avoid,
  labels,
  className,
  rest
}) {
  const box = useRef(null);
  const [pos, setPos] = useState(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useLayoutEffect(() => {
    if (!mounted) return;
    const place = () => {
      const el = box.current;
      if (!el) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const a = rectOf(anchor) ?? { left: MARGIN, right: MARGIN + 40, top: innerHeight - 80, bottom: innerHeight - 40 };
      const cx = (a.left + a.right) / 2;
      const left = Math.min(Math.max(MARGIN, cx - 30), Math.max(MARGIN, innerWidth - w - MARGIN));
      const roomAbove = a.top - GAP - h >= MARGIN;
      const side = placement === "top" ? "top" : placement === "bottom" ? "bottom" : roomAbove ? "top" : "bottom";
      const at = { left, top: Math.max(MARGIN, side === "top" ? a.top - GAP - h : a.bottom + GAP) };
      const free = avoid ? clear(at, w, h, avoid) : at;
      const next = { ...free, arrowLeft: Math.min(Math.max(14, cx - left), w - 14), side, moved: free.left !== at.left || free.top !== at.top };
      setPos((was) => was && Object.keys(next).every((k) => was[k] === next[k]) ? was : next);
    };
    place();
    const follow = avoid ? setInterval(place, 200) : void 0;
    addEventListener("resize", place);
    const ro = typeof ResizeObserver !== "undefined" && box.current ? new ResizeObserver(place) : null;
    if (ro && box.current) ro.observe(box.current);
    return () => {
      removeEventListener("resize", place);
      clearInterval(follow);
      ro?.disconnect();
    };
  }, [mounted, anchor, placement, avoid, text, label]);
  if (!mounted) return null;
  const body = /* @__PURE__ */ jsx(
    "div",
    {
      ...rest,
      ref: box,
      role: "status",
      "aria-live": "polite",
      "data-yunui": "chat-nudge-bubble",
      "data-side": pos?.side,
      className: cn("fixed z-50 w-[min(300px,calc(100vw-32px))]", !pos && "invisible", className),
      style: { left: pos?.left ?? 0, top: pos?.top ?? 0 },
      children: /* @__PURE__ */ jsxs("div", { className: "relative rounded-2xl border border-border bg-popover/90 p-3 text-[13px] text-popover-foreground shadow-lg shadow-black/5 backdrop-blur-2xl", children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-1 flex min-h-5 items-center justify-between gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "truncate text-[11px] font-medium text-muted-foreground", children: label }),
          onDismiss && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": labels?.dismiss ?? "Dismiss",
              onClick: onDismiss,
              className: "-m-1 inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
              children: /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: "size-3.5" })
            }
          )
        ] }),
        onReply ? /* @__PURE__ */ jsx("button", { type: "button", className: "block w-full rounded-sm text-left leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/50", onClick: onReply, children: text }) : /* @__PURE__ */ jsx("p", { className: "leading-relaxed", children: text }),
        (actionButton || onReply) && /* @__PURE__ */ jsxs("div", { className: "mt-2 flex flex-wrap gap-1.5", children: [
          actionButton,
          onReply && /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", className: "h-7 px-2.5 text-xs", onClick: onReply, children: labels?.reply ?? "Reply" })
        ] }),
        !pos?.moved && /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": true,
            "data-arrow": true,
            className: cn("absolute size-3 -translate-x-1/2 rotate-45 border-border bg-popover/90", pos?.side === "bottom" ? "-top-[7px] border-l border-t" : "-bottom-[7px] border-b border-r"),
            style: { left: pos?.arrowLeft ?? 0 }
          }
        )
      ] })
    }
  );
  return createPortal(body, document.body);
}

export { ChatAttachment, ChatAttachmentList, ChatEmptyState, ChatHeader, ChatNudgeBubble, StreamingText, citationHref, parseCitationHref };
//# sourceMappingURL=chat.js.map
//# sourceMappingURL=chat.js.map