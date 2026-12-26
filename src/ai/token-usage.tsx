"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { formatCallCount, formatCostUsd, formatPercent as defaultPercent, formatTokensShort as defaultTokens } from "../lib/format";
import { CellColumns, CellField, CellGlyph, cellInk, CellMark, type CellPart } from "../primitives/cells";
import { TONE_VAR } from "../primitives/chart-parts";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../primitives/dialog";
import { MotionNumber } from "../primitives/motion-number";
import { Chevron, disclosureClass, IconAction, TextAction } from "../primitives/parts";
import { Popover, PopoverContent, PopoverTrigger } from "../primitives/popover";
import { ScrollFade } from "../primitives/scroll-fade";
import type { SegmentTone } from "../primitives/segmented-bar";
import type { ModelUsageRowProps } from "./model-usage-row";

export interface ContextSegment {
  id: string;
  label: string;
  tokens: number;
  /** A status colour for a category that needs attention. Default: a step of ink, or of the brand under a colour theme. */
  tone?: SegmentTone;
  /** `reserved` is held back (auto-compact buffer), `deferred` is listed but not loaded and not counted. @defaultValue "used" */
  kind?: "used" | "reserved" | "free" | "deferred";
  /** What the category is made of; the row then folds open. */
  items?: readonly { id?: string; label: string; tokens?: number }[];
}

export interface UsageLabels {
  context?: string;
  /** Beside the percent. Default "475K of 1M". */
  of?: (used: string, limit: string) => string;
  /** Where the size of the window is not known. */
  unknownLimit?: string;
  /** Default "492K left". */
  left?: (tokens: string) => string;
  /** Accessible name of the meter button and the field. Default "Context: 47% used". */
  contextUsed?: (percent: string) => string;
  freeSpace?: string;
  details?: string;
  title?: string;
  close?: string;
  tokens?: string;
  models?: string;
  limits?: string;
  input?: string;
  output?: string;
  /** Output without its reasoning. Default "Answer". */
  answer?: string;
  reasoning?: string;
  cacheRead?: string;
  cacheWrite?: string;
  total?: string;
  /** Default "72% from cache". */
  fromCache?: (percent: string) => string;
  cost?: string;
  byDay?: string;
  /** Default "62% used". */
  percentUsed?: (percent: string) => string;
  /** Default `Resets ${when}`. */
  resets?: (when: string) => string;
  /** "12 calls" in a model row. */
  calls?: (n: number) => string;
  /** "3.4K tokens" in a model row. */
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
const EN: Required<UsageLabels> = {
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
  modelTokens: (n) => `${defaultTokens(n)} tokens`,
};

const amount = (n: number | undefined) => (n != null && Number.isFinite(n) ? Math.max(0, n) : 0);
const share = (part: number, whole: number) => (whole > 0 ? (amount(part) / whole) * 100 : 0);
const toneOf = (percent: number) => (percent >= 95 ? "error" : percent >= 80 ? "warning" : "neutral");
const toneText = { neutral: "", warning: "text-warning", error: "text-error" } as const;

/** The squares take the colour of the state from 80%, whatever the theme. */
const inkOf = (tone: keyof typeof toneText) => (tone === "neutral" ? undefined : ({ "--cell-ink": `var(--${tone})` } as React.CSSProperties));

export interface ContextBreakdownProps extends Pick<UsageFormatters, "formatTokens" | "formatPercent"> {
  /** Tokens in the window now. */
  used: number;
  /** Size of the window. Left out (or 0) where it is not known: the count is shown, and no share of anything. */
  limit?: number;
  segments: readonly ContextSegment[];
  labels?: UsageLabels;
  className?: string;
}

interface Row extends ContextSegment, Pick<CellPart, "ink" | "color" | "hollow"> {}

function BreakdownRow({ row, limit, active, onActive, formatTokens, formatPercent }: { row: Row; limit: number | undefined; active: boolean; onActive: (id: string | null) => void; formatTokens: (n: number) => string; formatPercent: (p: number, d: number) => string }) {
  const [open, setOpen] = React.useState(false);
  const listId = React.useId();
  const quiet = row.kind != null && row.kind !== "used";
  const folds = !!row.items?.length;
  const body = (
    <>
      {row.kind === "deferred" ? <span aria-hidden className="size-2 shrink-0" /> : <CellMark ink={active ? 1 : row.ink} color={row.color} hollow={row.hollow} />}
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <span className={cn("min-w-0 truncate", quiet && "text-muted-foreground")} title={row.label}>{row.label}</span>
        {folds && (
          <>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{row.items!.length}</span>
            <Chevron open={open} />
          </>
        )}
      </span>
      <span className="w-14 shrink-0 text-right tabular-nums text-soft">{formatTokens(row.tokens)}</span>
      {limit ? <span className="w-11 shrink-0 text-right tabular-nums text-muted-foreground">{row.kind === "deferred" ? "—" : formatPercent(share(row.tokens, limit), 1)}</span> : null}
    </>
  );
  const rowClass = cn("rounded-lg px-2", active && "bg-hover");
  return (
    <li data-kind={row.kind ?? "used"} className="break-inside-avoid" onPointerEnter={() => onActive(row.id)} onPointerLeave={() => onActive(null)}>
      {folds ? (
        <button type="button" aria-expanded={open} aria-controls={open ? listId : undefined} onClick={() => setOpen(!open)} onFocus={() => onActive(row.id)} onBlur={() => onActive(null)} className={cn(disclosureClass, rowClass)}>
          {body}
        </button>
      ) : (
        <div className={cn("flex min-h-7 items-center gap-2 transition-colors duration-(--dur-fast)", rowClass)}>{body}</div>
      )}
      {folds && open && (
        <ul id={listId} className="m-0 list-none p-0">
          {row.items!.map((item, i) => (
            // the two paddings put names and figures under the row's own
            <li key={item.id ?? i} className="flex min-h-6 items-center gap-2 pl-6 pr-2 text-xs text-muted-foreground">
              <span className="min-w-0 flex-1 truncate" title={item.label}>{item.label}</span>
              <span className="w-14 shrink-0 text-right tabular-nums">{item.tokens == null ? "—" : formatTokens(item.tokens)}</span>
              {limit ? <span aria-hidden className="w-11 shrink-0" /> : null}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

/**
 * What fills a context window: the window as a field of squares, filled by category, and a row for each. Pointing at a
 * row lights its squares, and the other way round.
 */
export function ContextBreakdown({ used, limit, segments, labels, formatTokens = defaultTokens, formatPercent = defaultPercent, className }: ContextBreakdownProps) {
  const text = { ...EN, ...labels };
  const [active, setActive] = React.useState<string | null>(null);
  let slot = 0;
  const rows: Row[] = segments.map((s) => {
    const kind = s.kind ?? "used";
    return { ...s, hollow: kind === "reserved", ink: kind === "used" ? cellInk(slot++) : kind === "reserved" ? 0.45 : 0.12, color: s.tone && s.tone !== "neutral" ? TONE_VAR[s.tone] : undefined };
  });
  const of = (kind: NonNullable<ContextSegment["kind"]>) => rows.filter((r) => (r.kind ?? "used") === kind);
  const [filled, reserved, free, deferred] = [of("used"), of("reserved"), of("free"), of("deferred")];
  // without a size there is no room to speak of, and no share
  const known = amount(limit) > 0;
  if (known && !free.length) {
    const rest = amount(limit) - amount(used) - reserved.reduce((a, r) => a + amount(r.tokens), 0);
    free.push({ id: "free", kind: "free", label: text.freeSpace, tokens: Math.max(0, rest), ink: 0.12 });
  }
  const room = free.reduce((a, r) => a + amount(r.tokens), 0);
  const part = (r: Row): CellPart => ({ id: r.id, value: amount(r.tokens), ink: r.ink, color: r.color, hollow: r.hollow });

  const percent = formatPercent(share(used, amount(limit)), 0);
  const tone = toneOf(share(used, amount(limit)));
  const alt = [text.contextUsed(percent), ...filled.map((r) => `${r.label} ${formatPercent(share(r.tokens, amount(limit)), 1)}`)].join(", ");
  const list = (group: Row[]) =>
    group.map((row) => <BreakdownRow key={row.id} row={row} limit={known ? limit : undefined} active={active === row.id} onActive={setActive} formatTokens={formatTokens} formatPercent={formatPercent} />);

  return (
    <div data-yunui="context-breakdown" data-tone={tone} className={cn("@container min-w-0 text-ui", className)} style={inkOf(tone)}>
      {known ? (
        <>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
          <span className={cn("text-3xl font-semibold leading-none tracking-tight", toneText[tone])}><MotionNumber value={percent} /></span>
          <span className="ml-auto text-right leading-4">
            <span className="block font-medium tabular-nums">{text.left(formatTokens(room))}</span>
            <span className="block text-xs tabular-nums text-muted-foreground">{text.of(formatTokens(used), formatTokens(amount(limit)))}</span>
          </span>
        </div>
        <CellField parts={filled.map(part)} tail={reserved.map(part)} total={amount(limit)} rows={7} active={active} onActive={setActive} label={alt} />
        </>
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
          <span className="text-3xl font-semibold leading-none tracking-tight tabular-nums">{formatTokens(amount(used))}</span>
          <span className="ml-auto text-right text-xs leading-4 text-muted-foreground">{text.unknownLimit}</span>
        </div>
      )}
      {/* Two columns once there is room, read down each. */}
      <ul className="m-0 -mx-2 mt-3 list-none gap-x-6 p-0 @min-[560px]:columns-2">
        {list(filled)}
        {list(known ? [...reserved, ...free] : reserved)}
        {list(deferred)}
      </ul>
    </div>
  );
}

export interface ContextMeterProps extends ContextBreakdownProps {
  /** Adds the "Usage details" action to the popover. */
  onOpenDetails?: () => void;
}

/** Nine small squares that fill with the context window; pressing them shows the breakdown. */
export function ContextMeter({ onOpenDetails, className, ...breakdown }: ContextMeterProps) {
  const { used, limit, labels, formatPercent = defaultPercent } = breakdown;
  const text = { ...EN, ...labels };
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const leaving = React.useRef(false);
  const percent = share(used, amount(limit));
  const tone = toneOf(percent);
  const known = amount(limit) > 0;
  const { formatTokens = defaultTokens } = breakdown;
  const count = formatTokens(amount(used));
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {known ? (
          <IconAction ref={trigger} size="md" label={text.contextUsed(formatPercent(percent, 0))} className={cn(toneText[tone], open && "bg-selected text-foreground", className)} data-yunui="context-meter" data-tone={tone}>
            <CellGlyph percent={percent} />
          </IconAction>
        ) : (
          // no ring of a whole that is not known: the count itself
          <TextAction ref={trigger} size="md" aria-label={text.contextUsed(count)} title={text.contextUsed(count)} className={cn("px-2 tabular-nums", open && "bg-selected text-foreground", className)} data-yunui="context-meter">{count}</TextAction>
        )}
      </PopoverTrigger>
      <PopoverContent
        aria-label={text.context}
        // It opens from a composer's foot: above its button, below only where there is no room.
        side="top"
        sideOffset={6}
        align="end"
        collisionPadding={12}
        className="w-80 min-w-0 max-w-[calc(100vw-24px)] p-4"
        onCloseAutoFocus={(e) => {
          if (leaving.current) e.preventDefault();
          leaving.current = false;
        }}
      >
        <ContextBreakdown {...breakdown} />
        {onOpenDetails && (
          <div className="-mb-1.5 -mr-1.5 mt-1 flex justify-end">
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
  /**
   * What takes the focus when the dialog closes, for one opened from something that is gone by then (a row of a
   * menu). Without it the focus goes back to what had it before.
   */
  returnFocusRef?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/** From the foot of a column up; the same inks in the two flows above it. */
const PARTS = [["output", 0.92], ["input", 0.58], ["cacheWrite", 0.34], ["cacheRead", 0.18]] as const;

function Section({ title, aside, children, className }: { title: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cn("min-w-0", className)}>
      <div className="mb-2.5 flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
        <h3 className="m-0 text-xs font-medium">{title}</h3>
        {aside != null && <span className="tabular-nums">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

const Legend = ({ items }: { items: { id: string; label: string; ink: number; value?: string }[] }) => (
  <ul className="m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-muted-foreground">
    {items.map((i) => (
      <li key={i.id} className="flex items-center gap-1.5">
        <CellMark ink={i.ink} />
        {i.label}
        {i.value != null && <span className="tabular-nums text-soft">{i.value}</span>}
      </li>
    ))}
  </ul>
);

/** What went in or came out: the figure, and what it was made of. */
function Flow({ title, parts, max, aside, formatTokens }: { title: string; parts: { id: string; label: string; ink: number; value: number }[]; max: number; aside?: string; formatTokens: (n: number) => string }) {
  const sum = parts.reduce((a, p) => a + p.value, 0);
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-baseline gap-2">
        <span className="text-xl font-semibold leading-none tracking-tight"><MotionNumber value={formatTokens(sum)} /></span>
        <span className="text-xs text-muted-foreground">{title}</span>
        {aside && <span className="ml-auto text-xs tabular-nums text-muted-foreground">{aside}</span>}
      </div>
      <CellField parts={parts} total={max} rows={3} label={`${title}: ${parts.map((p) => `${p.label} ${formatTokens(p.value)}`).join(", ")}`} />
      <Legend items={parts.map((p) => ({ ...p, value: formatTokens(p.value) }))} />
    </div>
  );
}

function Days({ history, text, formatTokens }: { history: readonly UsageDay[]; text: Required<UsageLabels>; formatTokens: (n: number) => string }) {
  const [at, setAt] = React.useState<string | null>(null);
  const sum = (d: UsageDay) => PARTS.reduce((a, [k]) => a + amount(d[k]), 0);
  const words = (d: UsageDay) => PARTS.filter(([k]) => d[k] != null).map(([k]) => `${text[k]} ${formatTokens(amount(d[k]))}`).join(", ");
  const day = history.find((d) => d.id === at) ?? history[history.length - 1];
  const move = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setAt(history[Math.max(0, Math.min(history.length - 1, history.indexOf(day) + step))].id);
  };
  return (
    <Section title={text.byDay} aside={<span aria-live="polite">{day.label} · {formatTokens(sum(day))}</span>}>
      <div tabIndex={0} role="group" aria-label={text.byDay} onKeyDown={move} onBlur={() => setAt(null)} className="rounded-lg focus-ring">
        <CellColumns
          columns={history.map((d) => ({ id: d.id, parts: PARTS.map(([k, ink]) => ({ id: k, ink, value: amount(d[k]) })) }))}
          max={Math.max(1, ...history.map(sum))}
          rows={9}
          active={at}
          onActive={setAt}
          label={history.map((d) => `${d.label}: ${words(d)}`).join("; ")}
        />
      </div>
      <Legend items={PARTS.filter(([k]) => day[k] != null).map(([k, ink]) => ({ id: k, label: text[k], ink, value: formatTokens(amount(day[k])) }))} />
    </Section>
  );
}

/** The whole of usage in a window of its own: context, plan limits, tokens, days and models. What has no data is left out. */
export function UsageDialog({ open, onOpenChange, returnFocusRef, context, totals, models, limits, history, labels, formatTokens = defaultTokens, formatPercent = defaultPercent, formatCost = (v) => formatCostUsd(v, 2), className }: UsageDialogProps) {
  const text = { ...EN, ...labels };
  const opener = React.useRef<Element | null>(null);
  useIsomorphicLayoutEffect(() => { if (open) opener.current = document.activeElement; }, [open]);
  const t = totals ?? {};
  const cached = amount(t.cacheRead);
  const into = [
    { id: "input", label: text.input, ink: 0.58, value: amount(t.input) },
    { id: "cacheWrite", label: text.cacheWrite, ink: 0.34, value: amount(t.cacheWrite) },
    { id: "cacheRead", label: text.cacheRead, ink: 0.18, value: cached },
  ].filter((p) => t[p.id as "input"] != null);
  const out = [
    { id: "answer", label: t.reasoning != null ? text.answer : text.output, ink: 0.92, value: Math.max(0, amount(t.output) - amount(t.reasoning)) },
    { id: "reasoning", label: text.reasoning, ink: 0.58, value: amount(t.reasoning) },
  ].filter((p) => (p.id === "answer" ? t.output != null : t.reasoning != null));
  const inSum = into.reduce((a, p) => a + p.value, 0);
  const outSum = out.reduce((a, p) => a + p.value, 0);
  const rate = t.cacheHitRate ?? (cached > 0 ? share(cached, inSum) : undefined);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={text.close}
        aria-describedby={undefined}
        data-yunui="usage-dialog"
        // it has no trigger of its own, so the dialog underneath would drop the focus on the page
        onCloseAutoFocus={(event) => {
          const to = returnFocusRef?.current ?? (opener.current as HTMLElement | null);
          if (!to?.isConnected || to === document.body) return;
          event.preventDefault();
          to.focus();
        }}
        className={cn(
          "flex flex-col overflow-hidden pb-0 sm:max-w-3xl",
          "max-sm:bottom-2 max-sm:top-auto max-sm:max-h-[92dvh] max-sm:w-[calc(100%-1rem)] max-sm:translate-y-0",
          className,
        )}
      >
        <DialogHeader className="mb-2 shrink-0">
          <DialogTitle>{text.title}</DialogTitle>
        </DialogHeader>
        <ScrollFade className="-mx-5 min-h-0 flex-1 px-5 pb-6">
          <div className="grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2">
            {context && <ContextBreakdown {...context} labels={labels} formatTokens={formatTokens} formatPercent={formatPercent} className="sm:col-span-2" />}
            {!!limits?.length && (
              <Section title={text.limits} className={cn(!(into.length || out.length || t.cost !== undefined) && "sm:col-span-2")}>
                <ul className="m-0 flex list-none flex-col gap-4 p-0">
                  {limits.map((l) => {
                    const percent = Math.min(100, amount(l.percent));
                    const tone = toneOf(percent);
                    const reading = text.percentUsed(formatPercent(amount(l.percent), 0));
                    return (
                      <li key={l.id} data-tone={tone} style={inkOf(tone)}>
                        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-ui">
                          <span className="min-w-0 truncate font-medium" title={l.label}>{l.label}</span>
                          <span className={cn("shrink-0 tabular-nums", toneText[tone] || "text-soft")}>{reading}</span>
                        </div>
                        <CellField parts={[{ id: "used", value: percent, ink: 0.92 }]} total={100} rows={2} label={`${l.label}: ${reading}`} />
                        {l.resets && <p className="m-0 mt-1.5 text-xs text-muted-foreground">{text.resets(l.resets)}</p>}
                      </li>
                    );
                  })}
                </ul>
              </Section>
            )}
            {(into.length > 0 || out.length > 0 || t.cost !== undefined) && (
              <Section
                title={text.tokens}
                aside={[t.total != null && `${text.total} ${formatTokens(t.total)}`, t.cost !== undefined && `${text.cost} ${formatCost(t.cost)}`].filter(Boolean).join(" · ")}
                className={cn(!limits?.length && "sm:col-span-2")}
              >
                <div className="flex flex-col gap-5">
                  {into.length > 0 && <Flow title={text.input} parts={into} max={Math.max(inSum, outSum)} aside={rate != null ? text.fromCache(formatPercent(rate, 0)) : undefined} formatTokens={formatTokens} />}
                  {out.length > 0 && <Flow title={text.output} parts={out} max={Math.max(inSum, outSum)} formatTokens={formatTokens} />}
                </div>
              </Section>
            )}
            {!!history?.length && <div className="min-w-0 sm:col-span-2"><Days history={history} text={text} formatTokens={formatTokens} /></div>}
            {!!models?.length && (
              <Section title={text.models} className="sm:col-span-2">
                <ul className="m-0 grid list-none grid-cols-1 gap-x-10 gap-y-3 p-0 sm:grid-cols-2">
                  {models.map((m) => (
                    <li key={m.id} className="flex min-w-0 items-start gap-2.5">
                      {m.icon != null && <span className="flex h-5 shrink-0 items-center">{m.icon}</span>}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3 text-ui">
                          <span className="min-w-0 truncate font-medium" title={typeof m.name === "string" ? m.name : undefined}>{m.name}</span>
                          {m.usd !== undefined && <span className="shrink-0 tabular-nums">{formatCost(m.usd)}</span>}
                        </div>
                        {m.share != null && <CellField className="my-1.5" parts={[{ id: "share", value: Math.min(100, amount(m.share)), ink: 0.76 }]} total={100} rows={1} label={`${typeof m.name === "string" ? m.name : ""} ${formatPercent(m.share, 0)}`} />}
                        <div className="truncate text-xs tabular-nums text-muted-foreground">
                          {[m.detail, m.calls != null && text.calls(m.calls), m.tokens != null && (labels?.modelTokens ?? ((n: number) => `${formatTokens(n)} tokens`))(m.tokens)].filter(Boolean).map((x, i) => <React.Fragment key={i}>{i > 0 && " · "}{x}</React.Fragment>)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </div>
        </ScrollFade>
      </DialogContent>
    </Dialog>
  );
}
