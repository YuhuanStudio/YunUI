"use client";
import { AgentReply } from './chunk-VISFFXP4.js';
import { Card } from './chunk-D7ROWNKN.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function AgentCompare({ columns, children, className, "data-testid": testId }) {
  const wide = columns.length === 3 ? "xl:grid-cols-3" : columns.length >= 4 ? "xl:grid-cols-4" : "";
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-compare", "data-testid": testId, className: cn("space-y-4", className), children: [
    /* @__PURE__ */ jsx("div", { className: cn("grid gap-3 md:grid-cols-2", wide), children: columns.map((column) => /* @__PURE__ */ jsxs(Card, { className: "min-w-0 space-y-3 p-4", "data-testid": column["data-testid"], children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
        column.tag != null ? /* @__PURE__ */ jsx("span", { className: "text-xs font-medium text-muted-foreground", children: column.tag }) : null,
        /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-sm font-semibold", title: typeof column.title === "string" ? column.title : void 0, children: column.title }),
        column.meta
      ] }),
      column.reply ? /* @__PURE__ */ jsx(AgentReply, { ...column.reply }) : /* @__PURE__ */ jsx("p", { className: "m-0 text-ui text-muted-foreground", children: column.placeholder })
    ] }, column.id)) }),
    children
  ] });
}

export { AgentCompare };
//# sourceMappingURL=chunk-OYNPVDBT.js.map
//# sourceMappingURL=chunk-OYNPVDBT.js.map