"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

var DOT = {
  idle: "var(--color-faint)",
  connecting: "var(--warning)",
  open: "var(--success)",
  closed: "var(--color-faint)",
  error: "var(--error)"
};
function StreamHealth({ title, state, stateLabel, rows, note, action, className }) {
  const counts = /* @__PURE__ */ new Map();
  for (const row of rows) if (row.source != null) counts.set(row.source, (counts.get(row.source) ?? 0) + 1);
  const [common] = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1])[0] ?? [];
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "stream-health", "data-state": state, className: cn("rounded-2xl border border-border bg-card p-4", className), children: [
    /* @__PURE__ */ jsxs("header", { className: "mb-2 flex items-center justify-between gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("h3", { className: "m-0 text-sm font-semibold", children: title }),
        /* @__PURE__ */ jsxs("p", { className: "m-0 flex items-center gap-1.5 text-2xs text-muted-foreground", children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 shrink-0 rounded-full", style: { backgroundColor: DOT[state] } }),
          stateLabel,
          common != null && note == null && /* @__PURE__ */ jsxs("span", { children: [
            "\xB7 ",
            common
          ] })
        ] })
      ] }),
      action != null && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: action })
    ] }),
    /* @__PURE__ */ jsx("dl", { className: "m-0 divide-y divide-hairline border-t border-hairline", children: rows.map((r, i) => /* @__PURE__ */ jsxs("div", { className: "flex min-h-8 items-center justify-between gap-3 text-ui", children: [
      /* @__PURE__ */ jsxs("dt", { className: "min-w-0 truncate text-muted-foreground", children: [
        r.label,
        r.source != null && r.source !== common && /* @__PURE__ */ jsx("span", { className: "ml-1.5 text-2xs", children: r.source })
      ] }),
      /* @__PURE__ */ jsxs("dd", { className: "m-0 shrink-0 text-right tabular-nums", title: r.value == null ? r.unknownTitle : void 0, children: [
        r.value == null ? "\u2014" : r.value,
        r.value != null && r.unit != null && /* @__PURE__ */ jsx("span", { className: "ml-0.5 text-2xs text-muted-foreground", children: r.unit })
      ] })
    ] }, i)) }),
    note != null && /* @__PURE__ */ jsx("p", { className: "m-0 border-t border-hairline pt-2 text-2xs text-muted-foreground", children: note })
  ] });
}

export { StreamHealth };
//# sourceMappingURL=chunk-GH47EXRG.js.map
//# sourceMappingURL=chunk-GH47EXRG.js.map