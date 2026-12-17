"use client";
import { encodeChatId, getSafeChatHref, getSafeChatImage } from './chunk-AWGFXWZZ.js';
export { ChatComposer, ChatMessage, ChatMessageList, ChatSources, ContextCards, MessageEditButton, MessageEditor, MessageVersions, SourceFavicon, nextRevealEnd, useStreamReveal } from './chunk-AWGFXWZZ.js';
import { Badge, TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from './chunk-CYRP37W6.js';
import { mergeLabels } from './chunk-GRUB2GXF.js';
import './chunk-K3INISWS.js';
import { cn } from './chunk-VSS7ASN2.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import * as React from 'react';
import { Fragment as Fragment$1, useId, useState, useRef, useEffect, useLayoutEffect } from 'react';
import { FileText, Loader2, AlertCircle } from 'lucide-react';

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
function compact(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(2)}K`;
  return `${n}`;
}
function ms(n) {
  return `${Math.round(n)}`;
}
var has = (n) => n != null && Number.isFinite(n);
var defaultFormat = (v, digits) => v.toLocaleString(void 0, { minimumFractionDigits: digits, maximumFractionDigits: digits });
function reducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
var LIVE_READING_INTERVAL_MS = 240;
function LiveReading({ text }) {
  const el = useRef(null);
  const last = useRef(0);
  const pending = useRef(null);
  const timer = useRef(null);
  const widest = useRef(0);
  const draw = (s) => {
    last.current = Date.now();
    if (!el.current) return;
    el.current.textContent = s;
    if (s.length > widest.current) {
      widest.current = s.length;
      el.current.style.minWidth = `${s.length}ch`;
    }
  };
  useLayoutEffect(() => {
    const wait = LIVE_READING_INTERVAL_MS - (Date.now() - last.current);
    if (wait <= 0 || reducedMotion()) {
      if (timer.current != null) clearTimeout(timer.current);
      timer.current = null;
      draw(text);
      return;
    }
    pending.current = text;
    if (timer.current == null)
      timer.current = setTimeout(() => {
        timer.current = null;
        if (pending.current != null) draw(pending.current);
        pending.current = null;
      }, wait);
  }, [text]);
  useLayoutEffect(
    () => () => {
      if (timer.current != null) clearTimeout(timer.current);
    },
    []
  );
  return /* @__PURE__ */ jsx(
    "span",
    {
      ref: el,
      "data-live-reading": "",
      className: "inline-block text-right tabular-nums"
    }
  );
}
function GenerationStats({
  tokens,
  tokensPerSecond,
  latencyMs,
  ttftMs,
  cachedTokens,
  promptTokens,
  thinkMs,
  estimated,
  variant = "chips",
  live = false,
  waitingLabel,
  details,
  detailsNote,
  detailsLabel,
  formatNumber = defaultFormat,
  labels,
  className
}) {
  const speed = tokensPerSecond ?? (tokens && latencyMs && latencyMs > 0 ? tokens / latencyMs * 1e3 : void 0);
  if (!has(tokens) && speed == null && !has(latencyMs) && !has(ttftMs) && !has(cachedTokens) && !has(promptTokens) && !live) return null;
  if (variant === "chips")
    return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-wrap items-center gap-1.5", className), children: [
      has(promptTokens) && !has(cachedTokens) && /* @__PURE__ */ jsxs(Badge, { children: [
        compact(promptTokens),
        " ",
        labels?.prompt ?? "prompt"
      ] }),
      has(cachedTokens) && /* @__PURE__ */ jsxs(Badge, { children: [
        compact(cachedTokens),
        has(promptTokens) ? ` / ${compact(promptTokens)}` : "",
        " ",
        labels?.cached ?? "cached"
      ] }),
      has(tokens) && /* @__PURE__ */ jsxs(Badge, { children: [
        estimated ? "~" : "",
        compact(tokens),
        " ",
        labels?.tokens ?? "tokens"
      ] }),
      speed != null && Number.isFinite(speed) && /* @__PURE__ */ jsxs(Badge, { children: [
        speed.toFixed(1),
        " ",
        labels?.speed ?? "tok/s"
      ] }),
      has(ttftMs) && /* @__PURE__ */ jsxs(Badge, { children: [
        labels?.ttft ?? "TTFT",
        " ",
        ms(ttftMs),
        " ",
        labels?.latency ?? "ms"
      ] }),
      has(latencyMs) && /* @__PURE__ */ jsxs(Badge, { children: [
        ms(latencyMs),
        " ",
        labels?.latency ?? "ms"
      ] })
    ] });
  const s = labels?.seconds ?? "s";
  const sec = (v, digits = 1) => `${formatNumber(v / 1e3, digits)} ${s}`;
  const reading = (text) => live ? /* @__PURE__ */ jsx(LiveReading, { text }) : text;
  const parts = [];
  if (has(thinkMs) && thinkMs >= 100 && !live)
    parts.push(`${labels?.think ?? "Thought"} ${sec(thinkMs)}`);
  if (has(promptTokens))
    parts.push(`${labels?.in ?? "In"} ${formatNumber(promptTokens, 0)}`);
  if (has(tokens) && tokens > 0)
    parts.push(
      /* @__PURE__ */ jsxs(Fragment, { children: [
        labels?.out ?? "Out",
        " ",
        estimated ? "~" : "",
        reading(formatNumber(tokens, 0))
      ] })
    );
  if (speed != null && Number.isFinite(speed))
    parts.push(
      /* @__PURE__ */ jsxs(Fragment, { children: [
        reading(formatNumber(speed, 1)),
        " ",
        labels?.speed ?? "tok/s"
      ] })
    );
  if (has(ttftMs))
    parts.push(
      `${labels?.ttft ?? "TTFT"} ${ttftMs < 1e3 ? `${formatNumber(ttftMs, 0)} ${labels?.latency ?? "ms"}` : sec(ttftMs, 2)}`
    );
  if (has(latencyMs)) parts.push(reading(sec(latencyMs)));
  const row = /* @__PURE__ */ jsxs(
    "span",
    {
      "data-generation-stats": "",
      tabIndex: details?.length ? 0 : void 0,
      role: details?.length ? "group" : void 0,
      "aria-label": details?.length ? detailsLabel : void 0,
      className: cn(
        "inline-flex min-w-0 flex-wrap items-center gap-x-1.5 rounded-sm text-xs font-normal tabular-nums text-muted-foreground",
        className
      ),
      children: [
        live && !has(ttftMs) && waitingLabel != null && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("span", { children: waitingLabel }),
          parts.length > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xB7" })
        ] }),
        parts.map((part, i) => /* @__PURE__ */ jsxs(Fragment$1, { children: [
          i > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\xB7" }),
          /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap", children: part })
        ] }, i))
      ]
    }
  );
  if (!details?.length) return row;
  return /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 200, children: /* @__PURE__ */ jsxs(Tooltip, { children: [
    /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: row }),
    /* @__PURE__ */ jsxs(TooltipContent, { side: "bottom", align: "start", className: "space-y-1 text-xs tabular-nums", children: [
      details.map((d, i) => /* @__PURE__ */ jsxs("div", { className: "flex justify-between gap-6", children: [
        /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: d.label }),
        /* @__PURE__ */ jsx("span", { children: d.value })
      ] }, i)),
      detailsNote != null && /* @__PURE__ */ jsx("div", { className: "text-muted-foreground", children: detailsNote })
    ] })
  ] }) });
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
    isEmpty ? /* @__PURE__ */ jsx("p", { role: "status", className: "text-[13px] leading-relaxed text-muted-foreground", children: label.empty }) : /* @__PURE__ */ jsxs("p", { className: "whitespace-pre-wrap break-words text-[13px] leading-relaxed text-foreground", children: [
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
    isComplete ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("div", { className: "mt-2 flex items-center gap-0.5", role: "group", "aria-label": label.actions, children: [
        ACTIONS.map(({ action, label: labelKey, path }) => /* @__PURE__ */ jsx("button", { type: "button", "aria-label": label[labelKey], disabled: !onAction, onClick: () => onAction?.(action), className: "inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", children: /* @__PURE__ */ jsx("svg", { width: "15", height: "15", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: path }) }, action)),
        hasSourceDisclosure ? /* @__PURE__ */ jsxs("button", { id: sourceToggleId, type: "button", "aria-expanded": isSourcesOpen, "aria-controls": sourceListId, "aria-label": `${sources.length} ${label.sources}`, disabled: !canChangeSourcesOpen, onClick: () => setSourcesOpen(!isSourcesOpen), className: "ml-1 flex min-h-7 items-center gap-1.5 rounded-md px-1.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50", children: [
          /* @__PURE__ */ jsx("span", { className: "flex -space-x-1", children: sources.map((source) => /* @__PURE__ */ jsx(SourceImage, { Image, source, compact: true }, source.id)) }),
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
        /* @__PURE__ */ jsx("div", { className: "mt-0.5 flex flex-col", children: followUps.map((text, index) => /* @__PURE__ */ jsxs("button", { type: "button", disabled: !onFollowUp, onClick: () => onFollowUp?.(text, index), className: "-mx-1.5 flex min-h-8 items-center gap-2 rounded-md border-b border-border px-1.5 py-1.5 text-left text-[12.5px] text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50", children: [
          /* @__PURE__ */ jsxs("svg", { width: "11", height: "11", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "shrink-0 text-muted-foreground", "aria-hidden": "true", children: [
            /* @__PURE__ */ jsx("path", { d: "M9 10l-5 5 5 5" }),
            /* @__PURE__ */ jsx("path", { d: "M20 4v7a4 4 0 0 1-4 4H4" })
          ] }),
          text
        ] }, `${baseId}-follow-up-${index}`)) })
      ] }) : null
    ] }) : null
  ] });
}
function SourceImage({ Image, source, compact: compact2 = false }) {
  const [failedImage, setFailedImage] = useState();
  const image = getSafeChatImage(source.image);
  const className = cn("shrink-0 rounded-[4px] bg-muted", compact2 ? "size-4 rounded-full" : "size-4");
  const size = compact2 ? 14 : 16;
  return image && failedImage !== image ? /* @__PURE__ */ jsx(Image, { src: image, alt: "", width: size, height: size, className: cn("source-avatar", className), onError: () => setFailedImage(image) }) : /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("inline-flex items-center justify-center font-medium text-muted-foreground", className, compact2 ? "text-[7px]" : "text-[9px]"), children: (Array.from(source.name.trim())[0] ?? "").toUpperCase() });
}

export { ChatAttachment, ChatAttachmentList, ChatHeader, GenerationStats, LIVE_READING_INTERVAL_MS, StreamingText };
//# sourceMappingURL=chat.js.map
//# sourceMappingURL=chat.js.map