"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { formatCostUsd } from "../chat/generation-stats";
import { StatCard } from "../patterns/stat-card";
import { ChartLegend, Swatch, TONE_VAR, TRACK_VAR } from "../primitives/chart-parts";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../primitives/dialog";
import { Gauge } from "../primitives/gauge";
import { Chevron, disclosureClass, IconAction, TextAction } from "../primitives/parts";
import { Popover, PopoverContent, PopoverTrigger } from "../primitives/popover";
import { Segmented } from "../primitives/segmented";
import { SegmentedBar, type SegmentTone } from "../primitives/segmented-bar";
import { ModelUsageRow, type ModelUsageRowProps } from "./model-usage-row";

export interface ContextSegment {
  id: string;
  label: string;
  tokens: number;
  /** Semantic colour. Default: the next `--chart-N` slot. */
  tone?: SegmentTone;
  /** `reserved` is held back (auto-compact buffer), `deferred` is listed but not loaded and not counted. @defaultValue "used" */
  kind?: "used" | "reserved" | "free" | "deferred";
  /** What the category is made of; the row then folds open. */
  items?: readonly { id?: string; label: string; tokens?: number }[];
}

export interface UsageLabels {
  context?: string;
  /** The reading above the bar. Default "Used 47%". */
  used?: (percent: string) => string;
  /** Accessible name of the meter button and the bar. Default "Context: 47% used". */
  contextUsed?: (percent: string) => string;
  freeSpace?: string;
  details?: string;
  title?: string;
  close?: string;
  sections?: string;
  tokens?: string;
  models?: string;
  limits?: string;
  input?: string;
  output?: string;
  reasoning?: string;
  cacheRead?: string;
  cacheWrite?: string;
  total?: string;
  cacheHitRate?: string;
  cost?: string;
  byDay?: string;
  /** Default "62% used". */
  percentUsed?: (percent: string) => string;
  /** Default `Resets ${when}`. */
  resets?: (when: string) => string;
  /** "12 calls" in a model row. */
  calls?: (n: number) => string;
  /** "3.40K tokens" in a model row. */
  modelTokens?: (n: number) => string;
}

export interface UsageFormatters {
  /** Default three digits: "475K", "1.24M". */
  formatTokens?: (n: number) => string;
  /** `percent` is 0-100. Default "43.8%", or "<0.1%" for a trace. */
  formatPercent?: (percent: number, digits: number) => string;
  /** Default `$0.00`; `null` (price unknown) shows a dash. */
  formatCost?: (usd: number | null) => string;
}

/** Three digits, no empty decimals: a column of "438.00K" reads slower than "438K". */
const defaultTokens = (n: number) =>
  n >= 999_500 ? `${Number((n / 1_000_000).toPrecision(3))}M` : n >= 1_000 ? `${Number((n / 1_000).toPrecision(3))}K` : `${n}`;

const EN: Required<UsageLabels> = {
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
  modelTokens: (n) => `${defaultTokens(n)} tokens`,
};

const defaultPercent = (percent: number, digits: number) =>
  digits > 0 && percent > 0 && percent < 0.05 ? "<0.1%" : `${percent.toFixed(digits)}%`;

const amount = (n: number | undefined) => (n != null && Number.isFinite(n) ? Math.max(0, n) : 0);
const share = (part: number, whole: number) => (whole > 0 ? (amount(part) / whole) * 100 : 0);
const toneOf = (percent: number) => (percent >= 95 ? "error" : percent >= 80 ? "warning" : "neutral");
const toneText = { neutral: "", warning: "text-warning", error: "text-error" } as const;

/** The smallest slice drawn, in percent of the bar: 0.3% would otherwise be about one pixel. */
const SLIVER = 0.8;

export interface ContextBreakdownProps extends Pick<UsageFormatters, "formatTokens" | "formatPercent"> {
  /** Tokens in the window now. */
  used: number;
  /** Size of the window. */
  limit: number;
  segments: readonly ContextSegment[];
  labels?: UsageLabels;
  className?: string;
}

interface Row extends ContextSegment {
  color?: string;
}

function BreakdownRow({ row, limit, formatTokens, formatPercent }: { row: Row; limit: number; formatTokens: (n: number) => string; formatPercent: (p: number, d: number) => string }) {
  const [open, setOpen] = React.useState(false);
  const listId = React.useId();
  const quiet = row.kind != null && row.kind !== "used";
  const folds = !!row.items?.length;
  const body = (
    <>
      {row.color ? <Swatch shape="square" color={row.color} /> : <span aria-hidden className="size-2 shrink-0" />}
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <span className={cn("min-w-0 truncate", quiet && "text-muted-foreground")} title={row.label}>{row.label}</span>
        {folds && (
          <>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{row.items!.length}</span>
            <Chevron open={open} />
          </>
        )}
      </span>
      <span className="w-16 shrink-0 text-right tabular-nums text-soft">{formatTokens(row.tokens)}</span>
      <span className="w-12 shrink-0 text-right tabular-nums text-muted-foreground">{row.kind === "deferred" ? "—" : formatPercent(share(row.tokens, limit), 1)}</span>
    </>
  );
  return (
    <li data-kind={row.kind ?? "used"}>
      {folds ? (
        <button type="button" aria-expanded={open} aria-controls={open ? listId : undefined} onClick={() => setOpen(!open)} className={disclosureClass}>
          {body}
        </button>
      ) : (
        <div className="flex min-h-7 items-center gap-2 px-2">{body}</div>
      )}
      {folds && open && (
        <ul id={listId} className="m-0 list-none p-0">
          {row.items!.map((item, i) => (
            // the two paddings put names and figures under the row's own
            <li key={item.id ?? i} className="flex min-h-6 items-center gap-2 pl-6 pr-2 text-xs text-muted-foreground">
              <span className="min-w-0 flex-1 truncate" title={item.label}>{item.label}</span>
              <span className="w-16 shrink-0 text-right tabular-nums">{item.tokens == null ? "—" : formatTokens(item.tokens)}</span>
              <span aria-hidden className="w-12 shrink-0" />
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/** What fills a context window: one bar split by category, then a row for each. */
export function ContextBreakdown({ used, limit, segments, labels, formatTokens = defaultTokens, formatPercent = defaultPercent, className }: ContextBreakdownProps) {
  const text = { ...EN, ...labels };
  let slot = 0;
  const rows: Row[] = segments.map((s) => ({
    ...s,
    color:
      s.kind === "deferred" ? undefined
      : s.tone ? TONE_VAR[s.tone]
      : s.kind === "free" ? TRACK_VAR
      : s.kind === "reserved" ? "var(--chart-muted)"
      : `var(--chart-${(slot++ % 8) + 1})`,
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
  const drawn = (r: Row) => ({ value: amount(r.tokens) > 0 ? Math.max(amount(r.tokens), (axis * SLIVER) / 100) : 0, color: r.color, label: r.label });
  const head = filled.map(drawn);
  const tail = reserved.map(drawn);
  const gap = axis - [...head, ...tail].reduce((a, s) => a + s.value, 0);
  // the empty stretch keeps what is held back at the far end of the bar
  const bar = [...head, { value: Math.max(0, gap), color: "transparent" }, ...tail];

  const percent = formatPercent(share(used, limit), 0);
  const alt = [text.contextUsed(percent), ...filled.map((r) => `${r.label} ${formatPercent(share(r.tokens, limit), 1)}`)].join(", ");
  const list = (group: Row[], extra?: string) =>
    group.length > 0 && (
      <ul className={cn("m-0 -mx-2 list-none p-0", extra)}>
        {group.map((row) => (
          <BreakdownRow key={row.id} row={row} limit={limit} formatTokens={formatTokens} formatPercent={formatPercent} />
        ))}
      </ul>
    );

  return (
    <div data-yunui="context-breakdown" className={cn("min-w-0 text-ui", className)}>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
        <span className={cn("font-medium tabular-nums", toneText[toneOf(share(used, limit))])}>{text.used(percent)}</span>
        <span className="ml-auto text-right tabular-nums text-muted-foreground">{formatTokens(used)} / {formatTokens(limit)}</span>
      </div>
      <SegmentedBar segments={bar} total={axis} height={6} label={alt} />
      {list(filled, "mt-2")}
      {list([...reserved, ...free], "mt-3")}
      {list(deferred, "mt-3")}
    </div>
  );
}

export interface ContextMeterProps extends ContextBreakdownProps {
  /** Adds the "Usage details" action to the popover. */
  onOpenDetails?: () => void;
}

/** A small ring of how full the context window is; pressing it shows the breakdown. */
export function ContextMeter({ onOpenDetails, className, ...breakdown }: ContextMeterProps) {
  const { used, limit, labels, formatPercent = defaultPercent } = breakdown;
  const text = { ...EN, ...labels };
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const leaving = React.useRef(false);
  const percent = share(used, limit);
  const tone = toneOf(percent);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <IconAction ref={trigger} size="md" label={text.contextUsed(formatPercent(percent, 0))} className={className} data-yunui="context-meter" data-tone={tone}>
          {/* 14px: IconAction sizes every svg inside it to that */}
          <span aria-hidden className="flex">
            <Gauge value={percent} size={14} thickness={2.5} tone={tone} label={null} />
          </span>
        </IconAction>
      </PopoverTrigger>
      <PopoverContent
        aria-label={text.context}
        align="end"
        collisionPadding={12}
        className="w-80 min-w-0 max-w-[calc(100vw-24px)]"
        onCloseAutoFocus={(e) => {
          if (leaving.current) e.preventDefault();
          leaving.current = false;
        }}
      >
        <p className="m-0 mb-2 text-sm font-semibold">{text.context}</p>
        <ContextBreakdown {...breakdown} />
        {onOpenDetails && (
          <div className="-mx-1 mt-2 flex justify-end border-t border-hairline pt-2">
            <TextAction
              size="md"
              onClick={() => {
                // the dialog returns focus to what had it when it opened: the meter, not this vanishing button
                leaving.current = true;
                trigger.current?.focus();
                setOpen(false);
                onOpenDetails();
              }}
            >
              {text.details}
            </TextAction>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

export interface UsageTotals {
  input?: number;
  output?: number;
  reasoning?: number;
  cacheRead?: number;
  cacheWrite?: number;
  /** Shown only when given: providers differ on what a total includes. */
  total?: number;
  /** 0-100. */
  cacheHitRate?: number;
  /** USD; `null` = price unknown. */
  cost?: number | null;
}

export type UsageModel = { id: string } & Pick<ModelUsageRowProps, "name" | "icon" | "detail" | "calls" | "tokens" | "usd" | "share">;

export interface UsagePlanLimit {
  id: string;
  label: string;
  /** How much of the window is used, 0-100. */
  percent: number;
  /** When it resets, already worded ("in 2 h", "Mon 09:00"). */
  resets?: string;
}

/** One day of the chart. The four parts are stacked, so they must not overlap (reasoning belongs to output). */
export interface UsageDay {
  id: string;
  label: string;
  input?: number;
  output?: number;
  cacheRead?: number;
  cacheWrite?: number;
}

export interface UsageDialogProps extends UsageFormatters {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  context?: Pick<ContextBreakdownProps, "used" | "limit" | "segments">;
  totals?: UsageTotals;
  models?: readonly UsageModel[];
  limits?: readonly UsagePlanLimit[];
  history?: readonly UsageDay[];
  labels?: UsageLabels;
  className?: string;
}

const COUNTS = ["input", "output", "reasoning", "cacheRead", "cacheWrite", "total"] as const;
const PARTS = ["input", "output", "cacheRead", "cacheWrite"] as const;

function DayBars({ history, text, formatTokens }: { history: readonly UsageDay[]; text: Required<UsageLabels>; formatTokens: (n: number) => string }) {
  const sum = (d: UsageDay) => PARTS.reduce((a, k) => a + amount(d[k]), 0);
  const top = Math.max(1, ...history.map(sum));
  const shown = PARTS.filter((k) => history.some((d) => d[k] != null));
  const color = (k: (typeof PARTS)[number]) => `var(--chart-${PARTS.indexOf(k) + 1})`;
  return (
    <section aria-label={text.byDay}>
      <h3 className="m-0 mb-1 text-sm font-semibold">{text.byDay}</h3>
      <ChartLegend className="mb-2" items={shown.map((k) => ({ key: k, label: text[k], mark: <Swatch shape="square" color={color(k)} /> }))} />
      <ul className="m-0 list-none p-0">
        {history.map((day) => (
          <li key={day.id} className="flex min-h-6 items-center gap-2 text-xs">
            <span className="w-14 shrink-0 truncate text-muted-foreground" title={day.label}>{day.label}</span>
            <SegmentedBar
              className="min-w-0 flex-1"
              total={top}
              height={8}
              segments={shown.map((k) => ({ value: amount(day[k]), color: color(k), label: `${text[k]} ${formatTokens(amount(day[k]))}` }))}
              label={`${day.label}: ${shown.map((k) => `${text[k]} ${formatTokens(amount(day[k]))}`).join(", ")}`}
            />
            <span className="w-16 shrink-0 text-right tabular-nums text-soft">{formatTokens(sum(day))}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The whole of usage in a window of its own: context, tokens, models and plan limits. Sections without data are left out. */
export function UsageDialog({ open, onOpenChange, context, totals, models, limits, history, labels, formatTokens = defaultTokens, formatPercent = defaultPercent, formatCost = (v) => formatCostUsd(v, 2), className }: UsageDialogProps) {
  const text = { ...EN, ...labels };
  const hasTotals = !!totals && Object.values(totals).some((v) => v !== undefined);
  const sections = [
    context && { value: "context", label: text.context },
    (hasTotals || history?.length) && { value: "tokens", label: text.tokens },
    models?.length && { value: "models", label: text.models },
    limits?.length && { value: "limits", label: text.limits },
  ].filter((s): s is { value: string; label: string } => !!s);
  const [picked, setPicked] = React.useState("context");
  const section = sections.find((s) => s.value === picked) ?? sections[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={text.close}
        aria-describedby={undefined}
        data-yunui="usage-dialog"
        className={cn(
          "flex h-[min(32rem,85dvh)] flex-col overflow-hidden sm:max-w-2xl",
          "max-sm:top-3 max-sm:h-[calc(100dvh-0.75rem)] max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:translate-y-0 max-sm:rounded-b-none",
          className,
        )}
      >
        <DialogHeader>
          <DialogTitle>{text.title}</DialogTitle>
        </DialogHeader>
        {sections.length > 1 && <Segmented aria-label={text.sections} options={sections} value={section!.value} onChange={setPicked} className="mb-3 shrink-0" />}
        {section && (
          <div key={section.value} role="region" aria-label={section.label} tabIndex={0} className="-mx-2 min-h-0 flex-1 overflow-y-auto rounded-xl px-2 focus-ring-inset">
            {section.value === "context" && context && <ContextBreakdown {...context} labels={labels} formatTokens={formatTokens} formatPercent={formatPercent} />}
            {section.value === "tokens" && (
              <div className="flex flex-col gap-4">
                {hasTotals && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {COUNTS.map((k) => totals![k] != null && <StatCard key={k} compact label={text[k]} value={formatTokens(totals![k]!)} />)}
                    {totals!.cacheHitRate != null && <StatCard compact label={text.cacheHitRate} value={formatPercent(totals!.cacheHitRate, 1)} />}
                    {totals!.cost !== undefined && <StatCard compact label={text.cost} value={formatCost(totals!.cost)} />}
                  </div>
                )}
                {!!history?.length && <DayBars history={history} text={text} formatTokens={formatTokens} />}
              </div>
            )}
            {section.value === "models" && (
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {models!.map(({ id, ...model }) => (
                  <li key={id}>
                    <ModelUsageRow {...model} formatTokens={formatTokens} formatCost={formatCost} labels={{ calls: text.calls, tokens: labels?.modelTokens }} />
                  </li>
                ))}
              </ul>
            )}
            {section.value === "limits" && (
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {limits!.map((l) => {
                  const percent = amount(l.percent);
                  const tone = toneOf(percent);
                  const reading = text.percentUsed(formatPercent(percent, 0));
                  return (
                    <li key={l.id} data-tone={tone}>
                      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 text-ui">
                        <span className="min-w-0 truncate font-medium" title={l.label}>{l.label}</span>
                        <span className={cn("ml-auto tabular-nums", toneText[tone] || "text-soft")}>{reading}</span>
                      </div>
                      <SegmentedBar segments={[{ value: Math.min(100, percent), tone }]} total={100} height={4} label={`${l.label}: ${reading}`} />
                      {l.resets && <p className="m-0 mt-1 text-xs text-muted-foreground">{text.resets(l.resets)}</p>}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
