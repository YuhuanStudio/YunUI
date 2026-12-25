"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsxs, jsx } from 'react/jsx-runtime';

var DOT = {
  idle: "var(--text-muted)",
  connecting: "var(--warning)",
  open: "var(--success)",
  closed: "var(--text-muted)",
  error: "var(--error)"
};
function StreamHealth({ title, state, stateLabel, rows, note, action, className }) {
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "stream-health", "data-state": state, className: cn("rounded-2xl bg-(--bg-elevated) px-4 py-3", className), children: [
    /* @__PURE__ */ jsxs("header", { className: "mb-2 flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("h3", { className: "m-0 text-base font-semibold", children: title }),
        /* @__PURE__ */ jsxs("p", { className: "m-0 flex items-center gap-1.5 text-xs text-muted-foreground", children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 shrink-0 rounded-full", style: { backgroundColor: DOT[state] } }),
          stateLabel
        ] })
      ] }),
      action != null && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: action })
    ] }),
    /* @__PURE__ */ jsx("dl", { className: "m-0 grid gap-y-1", children: rows.map((r, i) => /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between gap-3 text-[13px]", children: [
      /* @__PURE__ */ jsxs("dt", { className: "text-muted-foreground", children: [
        r.label,
        r.source != null && /* @__PURE__ */ jsx("span", { className: "ml-1.5 text-xs opacity-70", children: r.source })
      ] }),
      /* @__PURE__ */ jsxs("dd", { className: "m-0 tabular-nums", title: r.value == null ? r.unknownTitle : void 0, children: [
        r.value == null ? "\u2014" : r.value,
        r.value != null && r.unit != null && /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: r.unit })
      ] })
    ] }, i)) }),
    note != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-2 text-xs text-muted-foreground", children: note })
  ] });
}

export { StreamHealth };
//# sourceMappingURL=chunk-5PRNRCDR.js.map
//# sourceMappingURL=chunk-5PRNRCDR.js.map