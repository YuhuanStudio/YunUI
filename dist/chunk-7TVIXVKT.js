"use client";
import { formatCallCount, formatTokensShort, formatCostUsd } from './chunk-XQTW5N4I.js';
import { Progress } from './chunk-CYYKBAVD.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function ModelUsageRow({ icon, name, detail, calls, tokens, usd, share, formatTokens, formatCost, labels, className }) {
  const parts = [
    calls != null ? (labels?.calls ?? formatCallCount)(calls) : null,
    tokens != null ? labels?.tokens ? labels.tokens(tokens) : `${(formatTokens ?? formatTokensShort)(tokens)} tokens` : null,
    usd !== void 0 ? (formatCost ?? ((v) => formatCostUsd(v, 2)))(usd) : null
  ].filter((x) => x != null);
  return /* @__PURE__ */ jsx("div", { "data-yunui": "model-usage-row", className: cn("min-w-0 py-1", className), children: /* @__PURE__ */ jsxs("div", { className: "flex min-h-8 items-center gap-2", children: [
    icon != null && /* @__PURE__ */ jsx("span", { className: "flex min-w-5 shrink-0 items-center justify-center", children: icon }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-baseline gap-x-2", children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-[1_1_6rem]", children: [
          /* @__PURE__ */ jsx("div", { className: "truncate text-ui font-medium", title: typeof name === "string" ? name : void 0, children: name }),
          detail != null && /* @__PURE__ */ jsx("div", { className: "truncate text-2xs text-muted-foreground", title: typeof detail === "string" ? detail : void 0, children: detail })
        ] }),
        parts.length > 0 && /* @__PURE__ */ jsx("span", { className: "text-2xs tabular-nums text-muted-foreground", children: parts.join(" \xB7 ") })
      ] }),
      share != null && // drawn only: the numbers beside the name say it
      /* @__PURE__ */ jsx(Progress, { "aria-hidden": true, value: Math.max(0, Math.min(100, share || 0)), className: "mt-1", indicatorClassName: "bg-soft" })
    ] })
  ] }) });
}

export { ModelUsageRow };
//# sourceMappingURL=chunk-7TVIXVKT.js.map
//# sourceMappingURL=chunk-7TVIXVKT.js.map