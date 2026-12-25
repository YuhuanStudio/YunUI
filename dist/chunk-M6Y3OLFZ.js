"use client";
import { encodeChatId } from './chunk-JCGET7QL.js';
import { ChatSources } from './chunk-FKPW7MVL.js';
import { SuggestionList } from './chunk-TDR4G7O3.js';
import { getSafeChatHref, SourceMark, sourceMarkName, sourceChipClass, sourceChipActionClass } from './chunk-PJZF7GBV.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { IconAction } from './chunk-XYEYUS2E.js';
import { useYunUI } from './chunk-EEWQJM6B.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { useId, useRef, useEffect } from 'react';
import { Copy, RotateCw, ThumbsUp, ThumbsDown } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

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
  retryAnswer: "Regenerate",
  positiveFeedback: "Helpful",
  negativeFeedback: "Not helpful",
  streaming: "Answer is streaming",
  error: "This answer could not be completed.",
  cancelled: "Generation cancelled.",
  empty: "No answer was returned."
};
var ACTIONS = [
  { action: "copy", label: "copyAnswer", Icon: Copy },
  { action: "retry", label: "retryAnswer", Icon: RotateCw },
  { action: "positive", label: "positiveFeedback", Icon: ThumbsUp },
  { action: "negative", label: "negativeFeedback", Icon: ThumbsDown }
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
  const { Link } = useYunUI();
  const sourceUnit = labels?.sources ?? (sources.length === 1 ? "source" : "sources");
  const label = mergeLabels(DEFAULT_LABELS, { ...labels, retryAnswer: labels?.retryAnswer ?? (state === "error" || state === "cancelled" ? "Retry" : void 0), sources: sourceUnit });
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
  const piece = (token, index) => {
    if (token.cite || token.sourceId) {
      const source = token.sourceId ? sourceById.get(token.sourceId) : void 0;
      const tokenKey = token.id ? `${baseId}-token-id-${encodeChatId(token.id)}` : `${baseId}-token-index-${index}`;
      if (!source) return token.text ? /* @__PURE__ */ jsx("span", { children: token.text }, tokenKey) : null;
      const safeHref = getSafeChatHref(source.href);
      const sourceLabel = source.domain || source.name;
      const mark = /* @__PURE__ */ jsx(SourceMark, { src: source.image, name: sourceMarkName(source) });
      const chipClass = cn(sourceChipClass, "mx-1 align-middle");
      return safeHref ? /* @__PURE__ */ jsxs(Link, { href: safeHref.href, target: safeHref.external ? "_blank" : void 0, rel: safeHref.external ? "noopener noreferrer" : void 0, "aria-label": `${source.name} (${sourceLabel})`, className: cn(chipClass, sourceChipActionClass), children: [
        token.text ? /* @__PURE__ */ jsx("span", { children: token.text }) : null,
        mark,
        /* @__PURE__ */ jsx("span", { className: "max-w-40 truncate", children: sourceLabel })
      ] }, tokenKey) : /* @__PURE__ */ jsxs("span", { className: chipClass, children: [
        token.text ? /* @__PURE__ */ jsx("span", { children: token.text }) : null,
        mark,
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: source.name }),
        /* @__PURE__ */ jsx("span", { className: "max-w-40 truncate", children: sourceLabel })
      ] }, tokenKey);
    }
    return /* @__PURE__ */ jsx("span", { className: index >= fadeFrom ? "yunui-chunk-in" : void 0, children: token.text }, token.id ? `${baseId}-token-id-${encodeChatId(token.id)}` : `${baseId}-token-index-${index}`);
  };
  const stateMessage = state === "error" ? label.error : state === "cancelled" ? label.cancelled : void 0;
  const isEmpty = state === "empty" && visibleContent.length === 0;
  const actions = /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-0.5", revealActions === "hover" && "opacity-0 transition-opacity duration-(--dur-fast) ease-(--ease-standard) focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"), "data-reveal": revealActions, role: "group", "aria-label": label.actions, children: [
    ACTIONS.map(({ action, label: labelKey, Icon }) => /* @__PURE__ */ jsx(IconAction, { label: label[labelKey], disabled: !onAction, onClick: () => onAction?.(action), children: /* @__PURE__ */ jsx(Icon, { "aria-hidden": true }) }, action)),
    extraActions
  ] });
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "streaming-text", "data-state": state, className: cn("w-full", className), children: [
    isEmpty ? /* @__PURE__ */ jsx("p", { role: "status", className: "text-ui leading-relaxed text-muted-foreground", children: label.empty }) : renderContent ? /* @__PURE__ */ jsxs("div", { className: "min-w-0 break-words text-ui leading-relaxed text-foreground", children: [
      renderContent(visibleContent.map((token) => (token.cite || token.sourceId) && token.sourceId && sourceById.has(token.sourceId) ? `[${token.text.replace(/[\[\]]/g, "")}](${citationHref(token.sourceId)})` : token.text).join("")),
      state === "streaming" ? /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: label.streaming }) : null,
      state === "streaming" ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", "data-yunui": "streaming-caret", className: "ml-0.5 inline-block [[data-yunui-streaming]~&]:hidden h-3 w-[3px] translate-y-0.5 rounded-[2px] bg-foreground streaming-cursor motion-reduce:animate-none" }) : null
    ] }) : /* @__PURE__ */ jsxs("p", { className: "whitespace-pre-wrap break-words text-ui leading-relaxed text-foreground", children: [
      (() => {
        const nodes = [];
        let run = "";
        let from = 0;
        const flush = () => {
          if (run) nodes.push(/* @__PURE__ */ jsx(React.Fragment, { children: run }, `${baseId}-run-${from}`));
          run = "";
        };
        visibleContent.forEach((token, index) => {
          if (!token.cite && !token.sourceId && index < fadeFrom) {
            if (!run) from = index;
            run += token.text;
            return;
          }
          flush();
          nodes.push(piece(token, index));
        });
        flush();
        return nodes;
      })(),
      state === "streaming" ? /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: label.streaming }) : null,
      state === "streaming" ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "ml-0.5 inline-block h-3 w-[3px] translate-y-0.5 rounded-[2px] bg-foreground streaming-cursor motion-reduce:animate-none" }) : null
    ] }),
    stateMessage ? /* @__PURE__ */ jsx("p", { role: "status", className: "mt-1 text-xs leading-relaxed text-muted-foreground", children: stateMessage }) : null,
    stateMessage && errorActions ? /* @__PURE__ */ jsx("div", { "data-yunui": "streaming-error-actions", className: "mt-2 flex flex-wrap items-center gap-2", children: errorActions }) : null,
    isComplete ? /* @__PURE__ */ jsxs(Fragment, { children: [
      sources.length > 0 ? /* @__PURE__ */ jsx(
        ChatSources,
        {
          className: "mt-2",
          sources,
          open: sourcesOpen,
          defaultOpen: defaultSourcesOpen,
          onOpenChange: onSourcesOpenChange,
          labels: { sources: sourceUnit },
          leading: actions
        }
      ) : /* @__PURE__ */ jsx("div", { className: "mt-2 flex items-center", children: actions }),
      followUps.length > 0 ? /* @__PURE__ */ jsxs("div", { className: "mt-3", children: [
        /* @__PURE__ */ jsx("p", { className: "text-xs font-medium text-muted-foreground", children: label.followUps }),
        /* @__PURE__ */ jsx(SuggestionList, { className: "mt-1", items: followUps, onPick: onFollowUp, idBase: `${baseId}-follow-up` })
      ] }) : null
    ] }) : null
  ] });
}

export { StreamingText, citationHref, parseCitationHref };
//# sourceMappingURL=chunk-M6Y3OLFZ.js.map
//# sourceMappingURL=chunk-M6Y3OLFZ.js.map