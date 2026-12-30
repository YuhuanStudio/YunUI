"use client";
import { TraceTimeline } from './chunk-6E42CMAH.js';
import { FigureGrid } from './chunk-YKOMGXKI.js';
import { Figure } from './chunk-V37YT575.js';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from './chunk-YZNUQ2XA.js';
import { StatusIndicator } from './chunk-VIJINFPK.js';
import { StateMessage } from './chunk-GA6GKSEF.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { IconAction, Chevron, disclosureClass } from './chunk-OKETOVS5.js';
import { IDBadge } from './chunk-CP7C4HZP.js';
import { cn } from './chunk-QPQLRDFA.js';
import { forwardRef, useId } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var TRACE_LABELS = { previous: "Previous request", next: "Next request", loading: "Loading", retry: "Retry", timeline: "Timeline" };
var DOT = { neutral: "neutral", success: "online", warning: "away", error: "busy", info: "info" };
var TraceInspector = /* @__PURE__ */ forwardRef(function TraceInspector2({ status, title, id, summary, figures, spans, tracks, markers, duration, formatTime, sections, actions, loading, error, onRetry, onPrevious, onNext, headingLevel = 2, labels, className, children, ...props }, ref) {
  const titleId = useId();
  const { spans: timelineLabels, ...own } = labels ?? {};
  const words = mergeLabels(TRACE_LABELS, own);
  const Heading = `h${headingLevel}`;
  const stepping = !!(onPrevious || onNext);
  const failed = error !== void 0 && error !== null && error !== false;
  const rows = tracks ?? [...new Set((spans ?? []).map((s) => s.track))].map((track) => ({ id: track, label: track }));
  const step = "hit-area pointer-coarse:after:size-11! rtl:-scale-x-100";
  return /* @__PURE__ */ jsxs("article", { ref, "aria-labelledby": titleId, "aria-busy": loading || void 0, "data-yunui": "trace-inspector", className: cn("@container flex min-w-0 flex-col gap-4", className), ...props, children: [
    /* @__PURE__ */ jsxs("header", { className: "flex flex-col gap-1", children: [
      (status || stepping) && /* @__PURE__ */ jsxs("div", { className: "flex min-h-7 items-center justify-between gap-3", children: [
        status ? /* @__PURE__ */ jsx(StatusIndicator, { status: DOT[status.tone ?? "neutral"], className: "min-w-0 text-xs", children: status.label }) : /* @__PURE__ */ jsx("span", {}),
        stepping && /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 gap-0.5", children: [
          /* @__PURE__ */ jsx(IconAction, { size: "md", label: words.previous, disabled: !onPrevious, onClick: onPrevious, className: step, children: /* @__PURE__ */ jsx(ChevronLeft, { "aria-hidden": true }) }),
          /* @__PURE__ */ jsx(IconAction, { size: "md", label: words.next, disabled: !onNext, onClick: onNext, className: step, children: /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true }) })
        ] })
      ] }),
      /* @__PURE__ */ jsx(Heading, { id: titleId, className: "m-0 text-base font-semibold leading-snug [overflow-wrap:anywhere]", children: title }),
      id !== void 0 && /* @__PURE__ */ jsx("div", { className: "flex min-w-0", children: /* @__PURE__ */ jsx(IDBadge, { text: id }) })
    ] }),
    failed ? /* @__PURE__ */ jsx(StateMessage, { status: "error", size: "panel", title: error, onRetry, retryLabel: words.retry }) : loading ? /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "section", title: words.loading }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      summary != null && /* @__PURE__ */ jsx("p", { className: "m-0 text-ui text-foreground [overflow-wrap:anywhere]", children: summary }),
      figures?.length ? /* @__PURE__ */ jsx(FigureGrid, { "data-slot": "figures", min: 136, children: figures.map((figure, i) => /* @__PURE__ */ jsx(Figure, { ...figure }, i)) }) : null,
      spans?.length ? /* @__PURE__ */ jsx(
        TraceTimeline,
        {
          label: words.timeline,
          title: words.timeline,
          tracks: rows,
          spans,
          markers,
          duration,
          formatTime,
          labels: timelineLabels
        }
      ) : null,
      sections?.length ? (
        // out by the row's own room, so the words stand level with everything above
        /* @__PURE__ */ jsx("div", { "data-slot": "sections", className: "-mx-2 flex flex-col gap-1", children: sections.map((section) => /* @__PURE__ */ jsx(TraceSectionRow, { section }, section.key)) })
      ) : null,
      children
    ] }),
    actions != null && /* @__PURE__ */ jsx("div", { "data-slot": "actions", className: "flex flex-wrap items-center gap-2", children: actions })
  ] });
});
function TraceSectionRow({ section }) {
  return /* @__PURE__ */ jsxs(Collapsible, { defaultOpen: section.defaultOpen, children: [
    /* @__PURE__ */ jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsxs("button", { type: "button", className: cn(disclosureClass, "group/trace cursor-pointer pointer-coarse:min-h-11"), children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate font-medium", children: section.title }),
      /* @__PURE__ */ jsx(Chevron, { className: "group-data-[state=open]/trace:rotate-180" })
    ] }) }),
    /* @__PURE__ */ jsx(CollapsibleContent, { className: "motion-reduce:animate-none", children: /* @__PURE__ */ jsx("div", { className: "min-w-0 px-2 pb-2 pt-1 text-xs", children: section.content }) })
  ] });
}

export { TraceInspector };
//# sourceMappingURL=chunk-FUJ3BPW4.js.map
//# sourceMappingURL=chunk-FUJ3BPW4.js.map