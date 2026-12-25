"use client";
import { stateMark } from './chunk-3BHVZEWP.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { Chevron, disclosureClass } from './chunk-RHJZMEB3.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { ListChecks, Minus } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var WORDS = { pending: "Pending", active: "In progress", done: "Done", skipped: "Skipped", failed: "Failed" };
var STATE = { pending: "pending", active: "running", done: "done", failed: "failed" };
var INK = {
  pending: "text-soft",
  active: "text-foreground font-medium",
  done: "text-muted-foreground",
  skipped: "text-muted-foreground line-through",
  failed: "text-foreground"
};
function AgentPlan({ items, open, defaultOpen = true, onOpenChange, labels, className }) {
  const [inner, setInner] = React.useState(defaultOpen);
  const isOpen = open ?? inner;
  const listId = React.useId();
  if (items.length === 0) return null;
  const done = items.filter((item) => item.status === "done").length;
  const toggle = () => {
    if (open === void 0) setInner(!isOpen);
    onOpenChange?.(!isOpen);
  };
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-plan", className: cn("min-w-0", className), children: [
    /* @__PURE__ */ jsxs("button", { type: "button", "aria-expanded": isOpen, "aria-controls": listId, disabled: open !== void 0 && !onOpenChange, onClick: toggle, className: cn(disclosureClass, "w-fit max-w-full pl-3"), children: [
      /* @__PURE__ */ jsx(ListChecks, { "aria-hidden": true, className: "size-3.5 shrink-0 text-muted-foreground" }),
      /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate font-medium", children: labels?.title ?? "Plan" }),
      " ",
      /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: labels?.count?.(done, items.length) ?? `${done} of ${items.length}` }),
      /* @__PURE__ */ jsx(Chevron, { open: isOpen })
    ] }),
    /* @__PURE__ */ jsx("ul", { id: listId, hidden: !isOpen, children: items.map((item) => /* @__PURE__ */ jsxs("li", { "data-status": item.status, "aria-current": item.status === "active" ? "step" : void 0, className: cn("relative flex gap-2 pl-3 pr-2", item.note != null ? "min-h-11 py-1" : "min-h-8 py-1.5"), children: [
      item.status === "active" && /* @__PURE__ */ jsx(NavStateIndicator, { active: true, running: true, style: { left: 0 } }),
      /* @__PURE__ */ jsx("span", { className: "flex h-5 w-3.5 shrink-0 items-center justify-center", children: item.status === "skipped" ? /* @__PURE__ */ jsx(Minus, { "aria-hidden": true, className: "size-3.5 text-muted-foreground" }) : stateMark(STATE[item.status]) }),
      /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.[item.status] ?? WORDS[item.status] }),
      /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsx("span", { title: typeof item.label === "string" ? item.label : void 0, className: cn("block truncate text-ui leading-5", INK[item.status]), children: item.label }),
        item.note != null && /* @__PURE__ */ jsx("span", { title: typeof item.note === "string" ? item.note : void 0, className: "block truncate text-xs leading-4 text-muted-foreground", children: item.note })
      ] })
    ] }, item.id)) })
  ] });
}

export { AgentPlan };
//# sourceMappingURL=chunk-5YVBX2RY.js.map
//# sourceMappingURL=chunk-5YVBX2RY.js.map