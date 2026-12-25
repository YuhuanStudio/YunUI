"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { cn } from '../lib/cn.js';
import { formatTokenCount, formatCostUsd } from '../chat/generation-stats.js';

function ModelUsageRow({ icon, name, detail, calls, tokens, usd, share, formatTokens, formatCost, labels, className }) {
  const parts = [
    calls != null ? labels?.calls ? labels.calls(calls) : `${calls.toLocaleString()} ${calls === 1 ? "call" : "calls"}` : null,
    tokens != null ? labels?.tokens ? labels.tokens(tokens) : `${(formatTokens ?? formatTokenCount)(tokens)} tokens` : null,
    usd !== void 0 ? (formatCost ?? ((v) => formatCostUsd(v, 2)))(usd) : null
  ].filter((x) => x != null);
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "model-usage-row", className: cn("min-w-0", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2.5 text-sm", children: [
      icon != null && /* @__PURE__ */ jsx("span", { className: "shrink-0", children: icon }),
      /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1 truncate max-sm:whitespace-normal", children: [
        /* @__PURE__ */ jsx("span", { className: "max-sm:block max-sm:truncate", children: name }),
        detail != null && /* @__PURE__ */ jsx("span", { className: "ml-1.5 text-xs text-muted-foreground max-sm:ml-0 max-sm:block max-sm:leading-4", children: detail })
      ] }),
      /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: parts.join(" \xB7 ") })
    ] }),
    share != null && /* @__PURE__ */ jsx("div", { className: cn("mt-1 h-1 overflow-hidden rounded-full bg-muted", icon != null && "ml-[calc(1.25rem+0.625rem)]"), children: /* @__PURE__ */ jsx("div", { role: "presentation", className: "h-full rounded-full bg-primary/60", style: { width: `${Math.max(0, Math.min(100, share))}%` } }) })
  ] });
}

export { ModelUsageRow };
//# sourceMappingURL=model-usage-row.js.map
//# sourceMappingURL=model-usage-row.js.map