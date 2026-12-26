"use client";
import { cellInk, CellField, CellGlyph, CellColumns, CellMark } from './chunk-IW4CJMR4.js';
import { formatCallCount, formatPercent, formatTokensShort, formatCostUsd } from './chunk-XQTW5N4I.js';
import { MotionNumber } from './chunk-3DH6Y7FR.js';
import { Popover, PopoverTrigger, PopoverContent } from './chunk-XM22C3N6.js';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './chunk-S6UDQG3F.js';
import { TONE_VAR } from './chunk-TGR75NDU.js';
import { ScrollFade } from './chunk-VOSVPYHO.js';
import { IconAction, TextAction, Chevron, disclosureClass } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var EN = {
  context: "Context",
  of: (used, limit) => `${used} of ${limit}`,
  left: (n) => `${n} left`,
  contextUsed: (p) => `Context: ${p} used`,
  freeSpace: "Free space",
  unknownLimit: "Limit unknown",
  details: "Usage details",
  title: "Usage",
  close: "Close",
  tokens: "Tokens",
  models: "Models",
  limits: "Limits",
  input: "Input",
  output: "Output",
  answer: "Answer",
  reasoning: "Reasoning",
  cacheRead: "Cache read",
  cacheWrite: "Cache write",
  total: "Total",
  fromCache: (p) => `${p} from cache`,
  cost: "Cost",
  byDay: "By day",
  percentUsed: (p) => `${p} used`,
  resets: (when) => `Resets ${when}`,
  calls: formatCallCount,
  modelTokens: (n) => `${formatTokensShort(n)} tokens`
};
var amount = (n) => n != null && Number.isFinite(n) ? Math.max(0, n) : 0;
var share = (part, whole) => whole > 0 ? amount(part) / whole * 100 : 0;
var toneOf = (percent) => percent >= 95 ? "error" : percent >= 80 ? "warning" : "neutral";
var toneText = { neutral: "", warning: "text-warning", error: "text-error" };
var inkOf = (tone) => tone === "neutral" ? void 0 : { "--cell-ink": `var(--${tone})` };
function BreakdownRow({ row, limit, active, onActive, formatTokens, formatPercent: formatPercent2 }) {
  const [open, setOpen] = React.useState(false);
  const listId = React.useId();
  const quiet = row.kind != null && row.kind !== "used";
  const folds = !!row.items?.length;
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
    row.kind === "deferred" ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-2 shrink-0" }) : /* @__PURE__ */ jsx(CellMark, { ink: active ? 1 : row.ink, color: row.color, hollow: row.hollow }),
    /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 items-center gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { className: cn("min-w-0 truncate", quiet && "text-muted-foreground"), title: row.label, children: row.label }),
      folds && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: row.items.length }),
        /* @__PURE__ */ jsx(Chevron, { open })
      ] })
    ] }),
    /* @__PURE__ */ jsx("span", { className: "w-14 shrink-0 text-right tabular-nums text-soft", children: formatTokens(row.tokens) }),
    limit ? /* @__PURE__ */ jsx("span", { className: "w-11 shrink-0 text-right tabular-nums text-muted-foreground", children: row.kind === "deferred" ? "\u2014" : formatPercent2(share(row.tokens, limit), 1) }) : null
  ] });
  const rowClass = cn("rounded-lg px-2", active && "bg-hover");
  return /* @__PURE__ */ jsxs("li", { "data-kind": row.kind ?? "used", className: "break-inside-avoid", onPointerEnter: () => onActive(row.id), onPointerLeave: () => onActive(null), children: [
    folds ? /* @__PURE__ */ jsx("button", { type: "button", "aria-expanded": open, "aria-controls": open ? listId : void 0, onClick: () => setOpen(!open), onFocus: () => onActive(row.id), onBlur: () => onActive(null), className: cn(disclosureClass, rowClass), children: body }) : /* @__PURE__ */ jsx("div", { className: cn("flex min-h-7 items-center gap-2 transition-colors duration-(--dur-fast)", rowClass), children: body }),
    folds && open && /* @__PURE__ */ jsx("ul", { id: listId, className: "m-0 list-none p-0", children: row.items.map((item, i) => (
      // the two paddings put names and figures under the row's own
      /* @__PURE__ */ jsxs("li", { className: "flex min-h-6 items-center gap-2 pl-6 pr-2 text-xs text-muted-foreground", children: [
        /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", title: item.label, children: item.label }),
        /* @__PURE__ */ jsx("span", { className: "w-14 shrink-0 text-right tabular-nums", children: item.tokens == null ? "\u2014" : formatTokens(item.tokens) }),
        limit ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "w-11 shrink-0" }) : null
      ] }, item.id ?? i)
    )) })
  ] });
}
function ContextBreakdown({ used, limit, segments, labels, formatTokens = formatTokensShort, formatPercent: formatPercent2 = formatPercent, className }) {
  const text = { ...EN, ...labels };
  const [active, setActive] = React.useState(null);
  let slot = 0;
  const rows = segments.map((s) => {
    const kind = s.kind ?? "used";
    return { ...s, hollow: kind === "reserved", ink: kind === "used" ? cellInk(slot++) : kind === "reserved" ? 0.45 : 0.12, color: s.tone && s.tone !== "neutral" ? TONE_VAR[s.tone] : void 0 };
  });
  const of = (kind) => rows.filter((r) => (r.kind ?? "used") === kind);
  const [filled, reserved, free, deferred] = [of("used"), of("reserved"), of("free"), of("deferred")];
  const known = amount(limit) > 0;
  if (known && !free.length) {
    const rest = amount(limit) - amount(used) - reserved.reduce((a, r) => a + amount(r.tokens), 0);
    free.push({ id: "free", kind: "free", label: text.freeSpace, tokens: Math.max(0, rest), ink: 0.12 });
  }
  const room = free.reduce((a, r) => a + amount(r.tokens), 0);
  const part = (r) => ({ id: r.id, value: amount(r.tokens), ink: r.ink, color: r.color, hollow: r.hollow });
  const percent = formatPercent2(share(used, amount(limit)), 0);
  const tone = toneOf(share(used, amount(limit)));
  const alt = [text.contextUsed(percent), ...filled.map((r) => `${r.label} ${formatPercent2(share(r.tokens, amount(limit)), 1)}`)].join(", ");
  const list = (group) => group.map((row) => /* @__PURE__ */ jsx(BreakdownRow, { row, limit: known ? limit : void 0, active: active === row.id, onActive: setActive, formatTokens, formatPercent: formatPercent2 }, row.id));
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "context-breakdown", "data-tone": tone, className: cn("@container min-w-0 text-ui", className), style: inkOf(tone), children: [
    known ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-1", children: [
        /* @__PURE__ */ jsx("span", { className: cn("text-3xl font-semibold leading-none tracking-tight", toneText[tone]), children: /* @__PURE__ */ jsx(MotionNumber, { value: percent }) }),
        /* @__PURE__ */ jsxs("span", { className: "ml-auto text-right leading-4", children: [
          /* @__PURE__ */ jsx("span", { className: "block font-medium tabular-nums", children: text.left(formatTokens(room)) }),
          /* @__PURE__ */ jsx("span", { className: "block text-xs tabular-nums text-muted-foreground", children: text.of(formatTokens(used), formatTokens(amount(limit))) })
        ] })
      ] }),
      /* @__PURE__ */ jsx(CellField, { parts: filled.map(part), tail: reserved.map(part), total: amount(limit), rows: 7, active, onActive: setActive, label: alt })
    ] }) : /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-end justify-between gap-x-3 gap-y-1", children: [
      /* @__PURE__ */ jsx("span", { className: "text-3xl font-semibold leading-none tracking-tight tabular-nums", children: formatTokens(amount(used)) }),
      /* @__PURE__ */ jsx("span", { className: "ml-auto text-right text-xs leading-4 text-muted-foreground", children: text.unknownLimit })
    ] }),
    /* @__PURE__ */ jsxs("ul", { className: "m-0 -mx-2 mt-3 list-none gap-x-6 p-0 @min-[560px]:columns-2", children: [
      list(filled),
      list(known ? [...reserved, ...free] : reserved),
      list(deferred)
    ] })
  ] });
}
function ContextMeter({ onOpenDetails, className, ...breakdown }) {
  const { used, limit, labels, formatPercent: formatPercent2 = formatPercent } = breakdown;
  const text = { ...EN, ...labels };
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef(null);
  const leaving = React.useRef(false);
  const percent = share(used, amount(limit));
  const tone = toneOf(percent);
  const known = amount(limit) > 0;
  const { formatTokens = formatTokensShort } = breakdown;
  const count = formatTokens(amount(used));
  return /* @__PURE__ */ jsxs(Popover, { open, onOpenChange: setOpen, children: [
    /* @__PURE__ */ jsx(PopoverTrigger, { asChild: true, children: known ? /* @__PURE__ */ jsx(IconAction, { ref: trigger, size: "md", label: text.contextUsed(formatPercent2(percent, 0)), className: cn(toneText[tone], open && "bg-selected text-foreground", className), "data-yunui": "context-meter", "data-tone": tone, children: /* @__PURE__ */ jsx(CellGlyph, { percent }) }) : (
      // no ring of a whole that is not known: the count itself
      /* @__PURE__ */ jsx(TextAction, { ref: trigger, size: "md", "aria-label": text.contextUsed(count), title: text.contextUsed(count), className: cn("px-2 tabular-nums", open && "bg-selected text-foreground", className), "data-yunui": "context-meter", children: count })
    ) }),
    /* @__PURE__ */ jsxs(
      PopoverContent,
      {
        "aria-label": text.context,
        side: "top",
        sideOffset: 6,
        align: "end",
        collisionPadding: 12,
        className: "w-80 min-w-0 max-w-[calc(100vw-24px)] p-4",
        onCloseAutoFocus: (e) => {
          if (leaving.current) e.preventDefault();
          leaving.current = false;
        },
        children: [
          /* @__PURE__ */ jsx(ContextBreakdown, { ...breakdown }),
          onOpenDetails && /* @__PURE__ */ jsx("div", { className: "-mb-1.5 -mr-1.5 mt-1 flex justify-end", children: /* @__PURE__ */ jsx(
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
var PARTS = [["output", 0.92], ["input", 0.58], ["cacheWrite", 0.34], ["cacheRead", 0.18]];
function Section({ title, aside, children, className }) {
  return /* @__PURE__ */ jsxs("section", { "aria-label": title, className: cn("min-w-0", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-2.5 flex items-baseline justify-between gap-3 text-xs text-muted-foreground", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 text-xs font-medium", children: title }),
      aside != null && /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: aside })
    ] }),
    children
  ] });
}
var Legend = ({ items }) => /* @__PURE__ */ jsx("ul", { className: "m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-muted-foreground", children: items.map((i) => /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-1.5", children: [
  /* @__PURE__ */ jsx(CellMark, { ink: i.ink }),
  i.label,
  i.value != null && /* @__PURE__ */ jsx("span", { className: "tabular-nums text-soft", children: i.value })
] }, i.id)) });
function Flow({ title, parts, max, aside, formatTokens }) {
  const sum = parts.reduce((a, p) => a + p.value, 0);
  return /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-2 flex items-baseline gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: "text-xl font-semibold leading-none tracking-tight", children: /* @__PURE__ */ jsx(MotionNumber, { value: formatTokens(sum) }) }),
      /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: title }),
      aside && /* @__PURE__ */ jsx("span", { className: "ml-auto text-xs tabular-nums text-muted-foreground", children: aside })
    ] }),
    /* @__PURE__ */ jsx(CellField, { parts, total: max, rows: 3, label: `${title}: ${parts.map((p) => `${p.label} ${formatTokens(p.value)}`).join(", ")}` }),
    /* @__PURE__ */ jsx(Legend, { items: parts.map((p) => ({ ...p, value: formatTokens(p.value) })) })
  ] });
}
function Days({ history, text, formatTokens }) {
  const [at, setAt] = React.useState(null);
  const sum = (d) => PARTS.reduce((a, [k]) => a + amount(d[k]), 0);
  const words = (d) => PARTS.filter(([k]) => d[k] != null).map(([k]) => `${text[k]} ${formatTokens(amount(d[k]))}`).join(", ");
  const day = history.find((d) => d.id === at) ?? history[history.length - 1];
  const move = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setAt(history[Math.max(0, Math.min(history.length - 1, history.indexOf(day) + step))].id);
  };
  return /* @__PURE__ */ jsxs(Section, { title: text.byDay, aside: /* @__PURE__ */ jsxs("span", { "aria-live": "polite", children: [
    day.label,
    " \xB7 ",
    formatTokens(sum(day))
  ] }), children: [
    /* @__PURE__ */ jsx("div", { tabIndex: 0, role: "group", "aria-label": text.byDay, onKeyDown: move, onBlur: () => setAt(null), className: "rounded-lg focus-ring", children: /* @__PURE__ */ jsx(
      CellColumns,
      {
        columns: history.map((d) => ({ id: d.id, parts: PARTS.map(([k, ink]) => ({ id: k, ink, value: amount(d[k]) })) })),
        max: Math.max(1, ...history.map(sum)),
        rows: 9,
        active: at,
        onActive: setAt,
        label: history.map((d) => `${d.label}: ${words(d)}`).join("; ")
      }
    ) }),
    /* @__PURE__ */ jsx(Legend, { items: PARTS.filter(([k]) => day[k] != null).map(([k, ink]) => ({ id: k, label: text[k], ink, value: formatTokens(amount(day[k])) })) })
  ] });
}
function UsageDialog({ open, onOpenChange, returnFocusRef, context, totals, models, limits, history, labels, formatTokens = formatTokensShort, formatPercent: formatPercent2 = formatPercent, formatCost = (v) => formatCostUsd(v, 2), className }) {
  const text = { ...EN, ...labels };
  const opener = React.useRef(null);
  useIsomorphicLayoutEffect(() => {
    if (open) opener.current = document.activeElement;
  }, [open]);
  const t = totals ?? {};
  const cached = amount(t.cacheRead);
  const into = [
    { id: "input", label: text.input, ink: 0.58, value: amount(t.input) },
    { id: "cacheWrite", label: text.cacheWrite, ink: 0.34, value: amount(t.cacheWrite) },
    { id: "cacheRead", label: text.cacheRead, ink: 0.18, value: cached }
  ].filter((p) => t[p.id] != null);
  const out = [
    { id: "answer", label: t.reasoning != null ? text.answer : text.output, ink: 0.92, value: Math.max(0, amount(t.output) - amount(t.reasoning)) },
    { id: "reasoning", label: text.reasoning, ink: 0.58, value: amount(t.reasoning) }
  ].filter((p) => p.id === "answer" ? t.output != null : t.reasoning != null);
  const inSum = into.reduce((a, p) => a + p.value, 0);
  const outSum = out.reduce((a, p) => a + p.value, 0);
  const rate = t.cacheHitRate ?? (cached > 0 ? share(cached, inSum) : void 0);
  return /* @__PURE__ */ jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(
    DialogContent,
    {
      closeLabel: text.close,
      "aria-describedby": void 0,
      "data-yunui": "usage-dialog",
      onCloseAutoFocus: (event) => {
        const to = returnFocusRef?.current ?? opener.current;
        if (!to?.isConnected || to === document.body) return;
        event.preventDefault();
        to.focus();
      },
      className: cn(
        "flex flex-col overflow-hidden pb-0 sm:max-w-3xl",
        "max-sm:bottom-2 max-sm:top-auto max-sm:max-h-[92dvh] max-sm:w-[calc(100%-1rem)] max-sm:translate-y-0",
        className
      ),
      children: [
        /* @__PURE__ */ jsx(DialogHeader, { className: "mb-2 shrink-0", children: /* @__PURE__ */ jsx(DialogTitle, { children: text.title }) }),
        /* @__PURE__ */ jsx(ScrollFade, { className: "-mx-5 min-h-0 flex-1 px-5 pb-6", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2", children: [
          context && /* @__PURE__ */ jsx(ContextBreakdown, { ...context, labels, formatTokens, formatPercent: formatPercent2, className: "sm:col-span-2" }),
          !!limits?.length && /* @__PURE__ */ jsx(Section, { title: text.limits, className: cn(!(into.length || out.length || t.cost !== void 0) && "sm:col-span-2"), children: /* @__PURE__ */ jsx("ul", { className: "m-0 flex list-none flex-col gap-4 p-0", children: limits.map((l) => {
            const percent = Math.min(100, amount(l.percent));
            const tone = toneOf(percent);
            const reading = text.percentUsed(formatPercent2(amount(l.percent), 0));
            return /* @__PURE__ */ jsxs("li", { "data-tone": tone, style: inkOf(tone), children: [
              /* @__PURE__ */ jsxs("div", { className: "mb-1.5 flex items-baseline justify-between gap-3 text-ui", children: [
                /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate font-medium", title: l.label, children: l.label }),
                /* @__PURE__ */ jsx("span", { className: cn("shrink-0 tabular-nums", toneText[tone] || "text-soft"), children: reading })
              ] }),
              /* @__PURE__ */ jsx(CellField, { parts: [{ id: "used", value: percent, ink: 0.92 }], total: 100, rows: 2, label: `${l.label}: ${reading}` }),
              l.resets && /* @__PURE__ */ jsx("p", { className: "m-0 mt-1.5 text-xs text-muted-foreground", children: text.resets(l.resets) })
            ] }, l.id);
          }) }) }),
          (into.length > 0 || out.length > 0 || t.cost !== void 0) && /* @__PURE__ */ jsx(
            Section,
            {
              title: text.tokens,
              aside: [t.total != null && `${text.total} ${formatTokens(t.total)}`, t.cost !== void 0 && `${text.cost} ${formatCost(t.cost)}`].filter(Boolean).join(" \xB7 "),
              className: cn(!limits?.length && "sm:col-span-2"),
              children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-5", children: [
                into.length > 0 && /* @__PURE__ */ jsx(Flow, { title: text.input, parts: into, max: Math.max(inSum, outSum), aside: rate != null ? text.fromCache(formatPercent2(rate, 0)) : void 0, formatTokens }),
                out.length > 0 && /* @__PURE__ */ jsx(Flow, { title: text.output, parts: out, max: Math.max(inSum, outSum), formatTokens })
              ] })
            }
          ),
          !!history?.length && /* @__PURE__ */ jsx("div", { className: "min-w-0 sm:col-span-2", children: /* @__PURE__ */ jsx(Days, { history, text, formatTokens }) }),
          !!models?.length && /* @__PURE__ */ jsx(Section, { title: text.models, className: "sm:col-span-2", children: /* @__PURE__ */ jsx("ul", { className: "m-0 grid list-none grid-cols-1 gap-x-10 gap-y-3 p-0 sm:grid-cols-2", children: models.map((m) => /* @__PURE__ */ jsxs("li", { className: "flex min-w-0 items-start gap-2.5", children: [
            m.icon != null && /* @__PURE__ */ jsx("span", { className: "flex h-5 shrink-0 items-center", children: m.icon }),
            /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-baseline justify-between gap-3 text-ui", children: [
                /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate font-medium", title: typeof m.name === "string" ? m.name : void 0, children: m.name }),
                m.usd !== void 0 && /* @__PURE__ */ jsx("span", { className: "shrink-0 tabular-nums", children: formatCost(m.usd) })
              ] }),
              m.share != null && /* @__PURE__ */ jsx(CellField, { className: "my-1.5", parts: [{ id: "share", value: Math.min(100, amount(m.share)), ink: 0.76 }], total: 100, rows: 1, label: `${typeof m.name === "string" ? m.name : ""} ${formatPercent2(m.share, 0)}` }),
              /* @__PURE__ */ jsx("div", { className: "truncate text-xs tabular-nums text-muted-foreground", children: [m.detail, m.calls != null && text.calls(m.calls), m.tokens != null && (labels?.modelTokens ?? ((n) => `${formatTokens(n)} tokens`))(m.tokens)].filter(Boolean).map((x, i) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
                i > 0 && " \xB7 ",
                x
              ] }, i)) })
            ] })
          ] }, m.id)) }) })
        ] }) })
      ]
    }
  ) });
}

export { ContextBreakdown, ContextMeter, UsageDialog };
//# sourceMappingURL=chunk-MVJQMDFA.js.map
//# sourceMappingURL=chunk-MVJQMDFA.js.map