"use client";
import { ModelUsageRow } from './chunk-O6UQ3M6I.js';
import { formatCostUsd } from './chunk-E7JALZGA.js';
import { SegmentedBar } from './chunk-M5BR5CJF.js';
import { Gauge } from './chunk-CZOHAY3X.js';
import { StatCard } from './chunk-DKUBOBJX.js';
import { Segmented } from './chunk-XJE5NAQ3.js';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './chunk-ESPAL7QG.js';
import { Popover, PopoverTrigger, PopoverContent } from './chunk-M6VQPUZT.js';
import { TONE_VAR, TRACK_VAR, ChartLegend, Swatch } from './chunk-VU4PJALJ.js';
import { IconAction, TextAction, Chevron, disclosureClass } from './chunk-4JOKVHAR.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var defaultTokens = (n) => n >= 999500 ? `${Number((n / 1e6).toPrecision(3))}M` : n >= 1e3 ? `${Number((n / 1e3).toPrecision(3))}K` : `${n}`;
var EN = {
  context: "Context",
  used: (p) => `Used ${p}`,
  contextUsed: (p) => `Context: ${p} used`,
  freeSpace: "Free space",
  details: "Usage details",
  title: "Usage",
  close: "Close",
  sections: "Usage sections",
  tokens: "Tokens",
  models: "Models",
  limits: "Limits",
  input: "Input",
  output: "Output",
  reasoning: "Reasoning",
  cacheRead: "Cache read",
  cacheWrite: "Cache write",
  total: "Total",
  cacheHitRate: "Cache hit rate",
  cost: "Cost",
  byDay: "By day",
  percentUsed: (p) => `${p} used`,
  resets: (when) => `Resets ${when}`,
  calls: (n) => `${n.toLocaleString()} ${n === 1 ? "call" : "calls"}`,
  modelTokens: (n) => `${defaultTokens(n)} tokens`
};
var defaultPercent = (percent, digits) => digits > 0 && percent > 0 && percent < 0.05 ? "<0.1%" : `${percent.toFixed(digits)}%`;
var amount = (n) => n != null && Number.isFinite(n) ? Math.max(0, n) : 0;
var share = (part, whole) => whole > 0 ? amount(part) / whole * 100 : 0;
var toneOf = (percent) => percent >= 95 ? "error" : percent >= 80 ? "warning" : "neutral";
var toneText = { neutral: "", warning: "text-warning", error: "text-error" };
var SLIVER = 0.8;
function BreakdownRow({ row, limit, formatTokens, formatPercent }) {
  const [open, setOpen] = React.useState(false);
  const listId = React.useId();
  const quiet = row.kind != null && row.kind !== "used";
  const folds = !!row.items?.length;
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
    row.color ? /* @__PURE__ */ jsx(Swatch, { shape: "square", color: row.color }) : /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-2 shrink-0" }),
    /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 items-center gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { className: cn("min-w-0 truncate", quiet && "text-muted-foreground"), title: row.label, children: row.label }),
      folds && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: row.items.length }),
        /* @__PURE__ */ jsx(Chevron, { open })
      ] })
    ] }),
    /* @__PURE__ */ jsx("span", { className: "w-16 shrink-0 text-right tabular-nums text-soft", children: formatTokens(row.tokens) }),
    /* @__PURE__ */ jsx("span", { className: "w-12 shrink-0 text-right tabular-nums text-muted-foreground", children: row.kind === "deferred" ? "\u2014" : formatPercent(share(row.tokens, limit), 1) })
  ] });
  return /* @__PURE__ */ jsxs("li", { "data-kind": row.kind ?? "used", children: [
    folds ? /* @__PURE__ */ jsx("button", { type: "button", "aria-expanded": open, "aria-controls": open ? listId : void 0, onClick: () => setOpen(!open), className: disclosureClass, children: body }) : /* @__PURE__ */ jsx("div", { className: "flex min-h-7 items-center gap-2 px-2", children: body }),
    folds && open && /* @__PURE__ */ jsx("ul", { id: listId, className: "m-0 list-none p-0", children: row.items.map((item, i) => (
      // the two paddings put names and figures under the row's own
      /* @__PURE__ */ jsxs("li", { className: "flex min-h-6 items-center gap-2 pl-6 pr-2 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", title: item.label, children: item.label }),
        /* @__PURE__ */ jsx("span", { className: "w-16 shrink-0 text-right tabular-nums", children: item.tokens == null ? "\u2014" : formatTokens(item.tokens) }),
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "w-12 shrink-0" })
      ] }, item.id ?? i)
    )) })
  ] });
}
function ContextBreakdown({ used, limit, segments, labels, formatTokens = defaultTokens, formatPercent = defaultPercent, className }) {
  const text = { ...EN, ...labels };
  let slot = 0;
  const rows = segments.map((s) => ({
    ...s,
    color: s.kind === "deferred" ? void 0 : s.tone ? TONE_VAR[s.tone] : s.kind === "free" ? TRACK_VAR : s.kind === "reserved" ? "var(--chart-muted)" : `var(--chart-${slot++ % 8 + 1})`
  }));
  const filled = rows.filter((r) => (r.kind ?? "used") === "used");
  const reserved = rows.filter((r) => r.kind === "reserved");
  const free = rows.filter((r) => r.kind === "free");
  if (!free.length) {
    const rest = amount(limit) - amount(used) - reserved.reduce((a, r) => a + amount(r.tokens), 0);
    free.push({ id: "free", kind: "free", label: text.freeSpace, tokens: Math.max(0, rest), color: TRACK_VAR });
  }
  const deferred = rows.filter((r) => r.kind === "deferred");
  const axis = amount(limit) || 1;
  const drawn = (r) => ({ value: amount(r.tokens) > 0 ? Math.max(amount(r.tokens), axis * SLIVER / 100) : 0, color: r.color, label: r.label });
  const head = filled.map(drawn);
  const tail = reserved.map(drawn);
  const gap = axis - [...head, ...tail].reduce((a, s) => a + s.value, 0);
  const bar = [...head, { value: Math.max(0, gap), color: "transparent" }, ...tail];
  const percent = formatPercent(share(used, limit), 0);
  const alt = [text.contextUsed(percent), ...filled.map((r) => `${r.label} ${formatPercent(share(r.tokens, limit), 1)}`)].join(", ");
  const list = (group, extra) => group.length > 0 && /* @__PURE__ */ jsx("ul", { className: cn("m-0 -mx-2 list-none p-0", extra), children: group.map((row) => /* @__PURE__ */ jsx(BreakdownRow, { row, limit, formatTokens, formatPercent }, row.id)) });
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "context-breakdown", className: cn("min-w-0 text-ui", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3", children: [
      /* @__PURE__ */ jsx("span", { className: cn("font-medium tabular-nums", toneText[toneOf(share(used, limit))]), children: text.used(percent) }),
      /* @__PURE__ */ jsxs("span", { className: "ml-auto text-right tabular-nums text-muted-foreground", children: [
        formatTokens(used),
        " / ",
        formatTokens(limit)
      ] })
    ] }),
    /* @__PURE__ */ jsx(SegmentedBar, { segments: bar, total: axis, height: 6, label: alt }),
    list(filled, "mt-2"),
    list([...reserved, ...free], "mt-3"),
    list(deferred, "mt-3")
  ] });
}
function ContextMeter({ onOpenDetails, className, ...breakdown }) {
  const { used, limit, labels, formatPercent = defaultPercent } = breakdown;
  const text = { ...EN, ...labels };
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef(null);
  const leaving = React.useRef(false);
  const percent = share(used, limit);
  const tone = toneOf(percent);
  return /* @__PURE__ */ jsxs(Popover, { open, onOpenChange: setOpen, children: [
    /* @__PURE__ */ jsx(PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsx(IconAction, { ref: trigger, size: "md", label: text.contextUsed(formatPercent(percent, 0)), className, "data-yunui": "context-meter", "data-tone": tone, children: /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex", children: /* @__PURE__ */ jsx(Gauge, { value: percent, size: 14, thickness: 2.5, tone, label: null }) }) }) }),
    /* @__PURE__ */ jsxs(
      PopoverContent,
      {
        "aria-label": text.context,
        align: "end",
        collisionPadding: 12,
        className: "w-80 min-w-0 max-w-[calc(100vw-24px)]",
        onCloseAutoFocus: (e) => {
          if (leaving.current) e.preventDefault();
          leaving.current = false;
        },
        children: [
          /* @__PURE__ */ jsx("p", { className: "m-0 mb-2 text-sm font-semibold", children: text.context }),
          /* @__PURE__ */ jsx(ContextBreakdown, { ...breakdown }),
          onOpenDetails && /* @__PURE__ */ jsx("div", { className: "-mx-1 mt-2 flex justify-end border-t border-hairline pt-2", children: /* @__PURE__ */ jsx(
            TextAction,
            {
              size: "md",
              onClick: () => {
                leaving.current = true;
                trigger.current?.focus();
                setOpen(false);
                onOpenDetails();
              },
              children: text.details
            }
          ) })
        ]
      }
    )
  ] });
}
var COUNTS = ["input", "output", "reasoning", "cacheRead", "cacheWrite", "total"];
var PARTS = ["input", "output", "cacheRead", "cacheWrite"];
function DayBars({ history, text, formatTokens }) {
  const sum = (d) => PARTS.reduce((a, k) => a + amount(d[k]), 0);
  const top = Math.max(1, ...history.map(sum));
  const shown = PARTS.filter((k) => history.some((d) => d[k] != null));
  const color = (k) => `var(--chart-${PARTS.indexOf(k) + 1})`;
  return /* @__PURE__ */ jsxs("section", { "aria-label": text.byDay, children: [
    /* @__PURE__ */ jsx("h3", { className: "m-0 mb-1 text-sm font-semibold", children: text.byDay }),
    /* @__PURE__ */ jsx(ChartLegend, { className: "mb-2", items: shown.map((k) => ({ key: k, label: text[k], mark: /* @__PURE__ */ jsx(Swatch, { shape: "square", color: color(k) }) })) }),
    /* @__PURE__ */ jsx("ul", { className: "m-0 list-none p-0", children: history.map((day) => /* @__PURE__ */ jsxs("li", { className: "flex min-h-6 items-center gap-2 text-xs", children: [
      /* @__PURE__ */ jsx("span", { className: "w-14 shrink-0 truncate text-muted-foreground", title: day.label, children: day.label }),
      /* @__PURE__ */ jsx(
        SegmentedBar,
        {
          className: "min-w-0 flex-1",
          total: top,
          height: 8,
          segments: shown.map((k) => ({ value: amount(day[k]), color: color(k), label: `${text[k]} ${formatTokens(amount(day[k]))}` })),
          label: `${day.label}: ${shown.map((k) => `${text[k]} ${formatTokens(amount(day[k]))}`).join(", ")}`
        }
      ),
      /* @__PURE__ */ jsx("span", { className: "w-16 shrink-0 text-right tabular-nums text-soft", children: formatTokens(sum(day)) })
    ] }, day.id)) })
  ] });
}
function UsageDialog({ open, onOpenChange, context, totals, models, limits, history, labels, formatTokens = defaultTokens, formatPercent = defaultPercent, formatCost = (v) => formatCostUsd(v, 2), className }) {
  const text = { ...EN, ...labels };
  const hasTotals = !!totals && Object.values(totals).some((v) => v !== void 0);
  const sections = [
    context && { value: "context", label: text.context },
    (hasTotals || history?.length) && { value: "tokens", label: text.tokens },
    models?.length && { value: "models", label: text.models },
    limits?.length && { value: "limits", label: text.limits }
  ].filter((s) => !!s);
  const [picked, setPicked] = React.useState("context");
  const section = sections.find((s) => s.value === picked) ?? sections[0];
  return /* @__PURE__ */ jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(
    DialogContent,
    {
      closeLabel: text.close,
      "aria-describedby": void 0,
      "data-yunui": "usage-dialog",
      className: cn(
        "flex h-[min(32rem,85dvh)] flex-col overflow-hidden sm:max-w-2xl",
        "max-sm:top-3 max-sm:h-[calc(100dvh-0.75rem)] max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:translate-y-0 max-sm:rounded-b-none",
        className
      ),
      children: [
        /* @__PURE__ */ jsx(DialogHeader, { children: /* @__PURE__ */ jsx(DialogTitle, { children: text.title }) }),
        sections.length > 1 && /* @__PURE__ */ jsx(Segmented, { "aria-label": text.sections, options: sections, value: section.value, onChange: setPicked, className: "mb-3 shrink-0" }),
        section && /* @__PURE__ */ jsxs("div", { role: "region", "aria-label": section.label, tabIndex: 0, className: "-mx-2 min-h-0 flex-1 overflow-y-auto rounded-xl px-2 focus-ring-inset", children: [
          section.value === "context" && context && /* @__PURE__ */ jsx(ContextBreakdown, { ...context, labels, formatTokens, formatPercent }),
          section.value === "tokens" && /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-4", children: [
            hasTotals && /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2 sm:grid-cols-4", children: [
              COUNTS.map((k) => totals[k] != null && /* @__PURE__ */ jsx(StatCard, { compact: true, label: text[k], value: formatTokens(totals[k]) }, k)),
              totals.cacheHitRate != null && /* @__PURE__ */ jsx(StatCard, { compact: true, label: text.cacheHitRate, value: formatPercent(totals.cacheHitRate, 1) }),
              totals.cost !== void 0 && /* @__PURE__ */ jsx(StatCard, { compact: true, label: text.cost, value: formatCost(totals.cost) })
            ] }),
            !!history?.length && /* @__PURE__ */ jsx(DayBars, { history, text, formatTokens })
          ] }),
          section.value === "models" && /* @__PURE__ */ jsx("ul", { className: "m-0 flex list-none flex-col gap-2 p-0", children: models.map(({ id, ...model }) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(ModelUsageRow, { ...model, formatTokens, formatCost, labels: { calls: text.calls, tokens: labels?.modelTokens } }) }, id)) }),
          section.value === "limits" && /* @__PURE__ */ jsx("ul", { className: "m-0 flex list-none flex-col gap-4 p-0", children: limits.map((l) => {
            const percent = amount(l.percent);
            const tone = toneOf(percent);
            const reading = text.percentUsed(formatPercent(percent, 0));
            return /* @__PURE__ */ jsxs("li", { "data-tone": tone, children: [
              /* @__PURE__ */ jsxs("div", { className: "mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-ui", children: [
                /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate font-medium", title: l.label, children: l.label }),
                /* @__PURE__ */ jsx("span", { className: cn("ml-auto tabular-nums", toneText[tone] || "text-soft"), children: reading })
              ] }),
              /* @__PURE__ */ jsx(SegmentedBar, { segments: [{ value: Math.min(100, percent), tone }], total: 100, height: 4, label: `${l.label}: ${reading}` }),
              l.resets && /* @__PURE__ */ jsx("p", { className: "m-0 mt-1 text-xs text-muted-foreground", children: text.resets(l.resets) })
            ] }, l.id);
          }) })
        ] }, section.value)
      ]
    }
  ) });
}

export { ContextBreakdown, ContextMeter, UsageDialog };
//# sourceMappingURL=chunk-W2Q5DNL6.js.map
//# sourceMappingURL=chunk-W2Q5DNL6.js.map