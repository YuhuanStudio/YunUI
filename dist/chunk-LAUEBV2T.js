"use client";
import { formatTokenCount, formatCostUsd } from './chunk-RROGJGHG.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function ModelUsageRow({ icon, name, detail, calls, tokens, usd, share, formatTokens, formatCost, labels, className }) {
  const parts = [
    calls != null ? labels?.calls ? labels.calls(calls) : `${calls.toLocaleString()} ${calls === 1 ? "call" : "calls"}` : null,
    tokens != null ? labels?.tokens ? labels.tokens(tokens) : `${(formatTokens ?? formatTokenCount)(tokens)} tokens` : null,
    usd !== void 0 ? (formatCost ?? ((v) => formatCostUsd(v, 2)))(usd) : null
  ].filter((x) => x != null);
  return /* @__PURE__ */ jsx("div", { "data-yunui": "model-usage-row", className: cn("min-w-0 py-1", className), children: /* @__PURE__ */ jsxs("div", { className: "flex min-h-8 items-center gap-2", children: [
    icon != null && /* @__PURE__ */ jsx("span", { className: "flex min-w-5 shrink-0 items-center justify-center", children: icon }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-baseline gap-x-2", children: [
        /* @__PURE__ */ jsx("span", { className: "min-w-24 flex-1 truncate text-ui font-medium", title: typeof name === "string" ? name : void 0, children: name }),
        parts.length > 0 && /* @__PURE__ */ jsx("span", { className: "ml-auto text-right text-2xs tabular-nums text-muted-foreground", children: parts.join(" \xB7 ") })
      ] }),
      detail != null && /* @__PURE__ */ jsx("div", { className: "truncate text-2xs text-muted-foreground", title: typeof detail === "string" ? detail : void 0, children: detail }),
      share != null && /* @__PURE__ */ jsx("div", { className: "mt-1 h-1 overflow-hidden rounded-full bg-muted", children: /* @__PURE__ */ jsx("div", { role: "presentation", className: "h-full rounded-full bg-soft", style: { width: `${Math.max(0, Math.min(100, share))}%` } }) })
    ] })
  ] }) });
}

export { ModelUsageRow };
//# sourceMappingURL=chunk-LAUEBV2T.js.map
//# sourceMappingURL=chunk-LAUEBV2T.js.map