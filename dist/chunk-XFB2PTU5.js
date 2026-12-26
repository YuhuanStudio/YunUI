"use client";
import { Pager } from './chunk-UB42VG52.js';
import { Card } from './chunk-D7ROWNKN.js';
import { StateMessage } from './chunk-ZJSDBAUT.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

var LABELS = { title: "Insights", empty: "No insights yet", loading: "Looking for insights\u2026", error: "Insights could not be loaded", retry: "Retry" };
function InsightCards({ insights, status = "ready", onRetry, labels, className, ...pager }) {
  const text = mergeLabels(LABELS, labels);
  if (status !== "ready" || insights.length === 0) {
    return /* @__PURE__ */ jsx(Card, { className: cn("min-w-0", className), children: /* @__PURE__ */ jsx(
      StateMessage,
      {
        size: "panel",
        status: status === "ready" ? "empty" : status,
        title: status === "loading" ? text.loading : status === "error" ? text.error : text.empty,
        onRetry: status === "error" ? onRetry : void 0,
        retryLabel: text.retry
      }
    ) });
  }
  return /* @__PURE__ */ jsx(Pager, { loop: true, ...pager, title: text.title, labels, className, children: insights.map((insight) => /* @__PURE__ */ jsxs(Card, { className: "flex h-full min-w-0 flex-col gap-3 p-4", children: [
    /* @__PURE__ */ jsx("p", { className: "m-0 break-words text-sm leading-6 text-foreground", children: insight.text }),
    insight.visual != null && /* @__PURE__ */ jsx("div", { className: "min-w-0", children: insight.visual }),
    insight.actions != null && /* @__PURE__ */ jsx("div", { className: "mt-auto flex flex-wrap items-center gap-1.5", children: insight.actions })
  ] }, insight.id)) });
}

export { InsightCards };
//# sourceMappingURL=chunk-XFB2PTU5.js.map
//# sourceMappingURL=chunk-XFB2PTU5.js.map