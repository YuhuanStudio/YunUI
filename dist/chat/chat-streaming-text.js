"use client";
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';
import { useId, useState, useRef, useEffect } from 'react';
import { Globe } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { mergeLabels } from '../lib/merge-labels.js';
import { useYunUI } from '../adapters/context.js';
import { SuggestionList } from './suggestion-list.js';
import { encodeChatId, getSafeChatHref, getSafeChatImage, siteName } from './chat-context-cards.js';
export { siteName } from './chat-context-cards.js';

const citationHref = (sourceId) => `#yunui-cite-${encodeURIComponent(sourceId)}`;
function parseCitationHref(href) {
  if (!href?.startsWith("#yunui-cite-")) return void 0;
  try {
    return decodeURIComponent(href.slice("#yunui-cite-".length));
  } catch {
    return void 0;
  }
}
const DEFAULT_LABELS = {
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
const ACTIONS = [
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
      state === "streaming" ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", "data-yunui": "streaming-caret", className: "ml-0.5 inline-block [[data-yunui-streaming]~&]:hidden h-3 w-0.5 translate-y-0.5 rounded-full bg-foreground motion-safe:animate-pulse motion-reduce:animate-none" }) : null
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
          /* @__PURE__ */ jsxs("span", { className: "whitespace-nowrap", children: [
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
        /* @__PURE__ */ jsx(SuggestionList, { className: "mt-1.5", items: followUps, onPick: onFollowUp, idBase: `${baseId}-follow-up` })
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
const sourceKey = (s) => s.domain ? siteName(s.domain) || s.domain : s.name;

export { StreamingText, citationHref, parseCitationHref };
//# sourceMappingURL=chat-streaming-text.js.map
//# sourceMappingURL=chat-streaming-text.js.map