"use client";

import {
  memo,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../primitives/table";
import type { SegmentTone } from "../primitives/segmented-bar";
import { Segmented } from "../primitives/segmented";
import { ScrollFade } from "../primitives/scroll-fade";
import { linearTicks } from "../lib/chart-math";

// =====================================================
// TRACE TIMELINE
// A time-proportional waterfall: parallel tracks on one shared time axis, with
// labelled spans (queue / prefill / decode / verify …) and point markers
// (first token, cache hit, cancel). Unlike AgentTimeline (ordered agent steps,
// no time scale) the x position and width here ARE the time.
// Presentation only — the host supplies spans and a time unit (default ms).
// =====================================================

/** Semantic color role → design-token CSS variable (same map as SegmentedBar). */
const TONE_VAR: Record<SegmentTone, string> = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)",
};

export interface TraceTrack {
  id: string;
  /** Row heading, e.g. "Request 3" or "GPU". */
  label: ReactNode;
}

export interface TraceSpan {
  id: string;
  /** `TraceTrack.id` this span is drawn on. */
  track: string;
  /** Start on the time axis (same unit as `duration`, ms by default). */
  start: number;
  /** End. Omit for a span still in progress: it runs to the axis end. */
  end?: number;
  /** Phase name drawn inside the span and used as its accessible name. */
  label: string;
  tone?: SegmentTone;
  /** Explicit CSS color, overriding `tone`. */
  color?: string;
  /** Expanded-row content. A span without detail is not expandable. */
  detail?: ReactNode;
}

export interface TraceMarker {
  id: string;
  /** Position on the time axis. */
  at: number;
  label: string;
  tone?: SegmentTone;
  color?: string;
  /** Optional track to attach the marker to; omit for a full-height line. */
  track?: string;
}

export interface TraceTimelineLabels {
  /** Heading of the timeline/table view switch group. */
  view?: string;
  timeline?: string;
  table?: string;
  /** Table column headings. */
  track?: string;
  span?: string;
  start?: string;
  end?: string;
  duration?: string;
  marker?: string;
  /** Appended to a span that has no `end` yet. */
  running?: string;
  /** Spoken hint for an expandable span. */
  expand?: string;
}

export interface TraceTimelineProps {
  tracks: TraceTrack[];
  spans: TraceSpan[];
  markers?: TraceMarker[];
  /** Axis length. Defaults to the latest span end / marker position. */
  duration?: number;
  /** Format a time value for the axis, tooltips and table (default `"12 ms"`). */
  formatTime?: (t: number) => string;
  /** Accessible name of the whole timeline, e.g. "Request 8f2c timeline". */
  label: string;
  /** Visible heading. Omit when the page already has one. */
  title?: ReactNode;
  /** `"card"` draws a box around the timeline; leave `"plain"` inside one. @defaultValue "plain" */
  surface?: "plain" | "card";
  labels?: TraceTimelineLabels;
  /**
   * Least width of the plot: a number is px, a string any CSS length. A narrower column scrolls it sideways; without
   * one the plot fits the room it has.
   */
  minWidth?: number | string;
  /** Controlled set of expanded span ids; pair with `onExpandedChange`. */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** `"timeline"` (default) or the accessible `"table"` fallback. */
  view?: "timeline" | "table";
  defaultView?: "timeline" | "table";
  onViewChange?: (view: "timeline" | "table") => void;
  className?: string;
}

const defaultFormat = (t: number) => `${Math.round(t * 10) / 10} ms`;

const spanColor = (s: TraceSpan) => s.color ?? TONE_VAR[s.tone ?? "accent"];
const markerColor = (m: TraceMarker) => m.color ?? (m.tone ? TONE_VAR[m.tone] : "var(--color-foreground)");

// About this many steps; the step itself is a round number (1, 2 or 5 times a power of ten).
const TICKS = 4;

const NO_MARKERS: TraceMarker[] = [];
const EMPTY_ROW: TraceSpan[] = [];

interface LaneActions {
  register: (id: string, el: HTMLButtonElement | null) => void;
  focus: (id: string) => void;
  toggle: (span: TraceSpan) => void;
  keyDown: (event: KeyboardEvent<HTMLButtonElement>, span: TraceSpan) => void;
}

const Lane = memo(function Lane({ track: t, row, openIds, tabbable, axis, markers, formatTime, running, expand, uid, actions }: {
  track: TraceTrack;
  row: TraceSpan[];
  openIds: string;
  tabbable: string | null;
  axis: number;
  markers: TraceMarker[];
  formatTime: (t: number) => string;
  running: string;
  expand: string;
  uid: string;
  actions: LaneActions;
}) {
  const ids = openIds.split("\u0000");
  const open = row.filter((s) => ids.includes(s.id));
  const pct = (at: number) => Math.min(100, Math.max(0, (at / axis) * 100));
  return (
                  <div className="py-1.5">
                    <div className="flex items-center gap-3">
                      <div className="w-24 shrink-0 truncate text-xs font-medium text-muted-foreground">
                        {t.label}
                      </div>
                      {/* the lane above the bars holds the marker heads; their lines pass behind the bars, never over a name */}
                      <div className="relative h-8 flex-1">
                        <div className="absolute inset-x-0 bottom-0 h-6 rounded-md bg-muted-soft" />
                        {markers
                          .filter((m) => Number.isFinite(m.at) && m.track === t.id)
                          .map((m) => (
                            <span
                              key={m.id}
                              data-trace-marker={m.id}
                              title={`${m.label} · ${formatTime(m.at)}`}
                              className="absolute inset-y-0 z-1 w-px"
                              style={{ left: `${pct(m.at)}%`, backgroundColor: markerColor(m) }}
                            >
                              <span
                                aria-hidden
                                className="absolute top-px left-1/2 size-1.5 -translate-x-1/2 rotate-45"
                                style={{ backgroundColor: markerColor(m) }}
                              />
                            </span>
                          ))}
                        {row.map((s) => {
                          const left = pct(s.start);
                          const width = Math.max(pct(s.end ?? axis) - left, 0.4);
                          const c = spanColor(s);
                          const isOpen = open.includes(s);
                          const expandable = s.detail != null;
                          const name = `${s.label}, ${formatTime(s.start)} – ${
                            s.end == null ? running : formatTime(s.end)
                          }${s.end == null ? "" : ` (${formatTime(s.end - s.start)})`}`;
                          return (
                            <button
                              key={s.id}
                              ref={(el) => actions.register(s.id, el)}
                              type="button"
                              data-trace-span={s.id}
                              data-open-ended={s.end == null ? "" : undefined}
                              tabIndex={tabbable === s.id ? 0 : -1}
                              aria-label={name}
                              aria-description={expandable ? expand : undefined}
                              aria-expanded={expandable ? isOpen : undefined}
                              aria-controls={expandable && isOpen ? `${uid}-${s.id}` : undefined}
                              title={name}
                              onFocus={() => actions.focus(s.id)}
                              onClick={() => actions.toggle(s)}
                              onKeyDown={(e) => actions.keyDown(e, s)}
                              className={cn(
                                // design-ok: a bar on a time axis, square so its ends mark its times
                                "yunui-fine-print @container absolute bottom-0 z-2 flex h-6 min-w-0 items-center overflow-hidden rounded-md text-left text-2xs font-medium text-foreground transition-colors focus-ring-inset",
                                // the mark that says where it starts: an island inside the bar, never on its edge
                                "before:absolute before:inset-y-1 before:left-0.5 before:w-0.5 before:rounded-full before:bg-(--span-ink)",
                                s.end == null && "border-r border-dashed",
                                expandable ? "cursor-pointer" : "cursor-default",
                              )}
                              style={{
                                left: `${left}%`,
                                width: `${width}%`,
                                borderColor: c,
                                ["--span-ink" as string]: c,
                                // opaque, so the text keeps one contrast and marker lines stay behind it
                                backgroundColor: `color-mix(in srgb, ${c} ${isOpen ? 26 : 14}%, var(--color-card))`,
                              }}
                            >
                              {/* too narrow for a word: the name stays in the label and tooltip */}
                              <span className="truncate pl-2 pr-1.5 @max-[2.5rem]:hidden">{s.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {open.map((s) => (
                      <div
                        key={s.id}
                        id={`${uid}-${s.id}`}
                        role="region"
                        aria-label={s.label}
                        // opaque, over the marker line
                        className="relative z-3 mt-1 ml-27 rounded-xl px-3 py-2 text-xs text-muted-foreground"
                        style={{ backgroundColor: "color-mix(in srgb, var(--color-foreground) 4%, var(--color-card))" }}
                      >
                        <div className="mb-1 flex items-center gap-2 font-medium text-foreground">
                          <span
                            aria-hidden
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: spanColor(s) }}
                          />
                          {s.label}
                          <span className="font-normal tabular-nums text-muted-foreground">
                            {formatTime(s.start)} –{" "}
                            {s.end == null ? running : formatTime(s.end)}
                          </span>
                        </div>
                        {s.detail}
                      </div>
                    ))}
                  </div>
  );
});

/**
 * Parallel-track, time-proportional waterfall with expandable spans, point
 * markers, roving-tabindex keyboard navigation (arrows / Home / End, Enter or
 * Space to expand) and a real `<table>` fallback view.
 */
export function TraceTimeline({
  tracks,
  spans,
  markers = NO_MARKERS,
  duration,
  formatTime = defaultFormat,
  label,
  title,
  surface = "plain",
  labels,
  minWidth,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  view: viewProp,
  defaultView = "timeline",
  onViewChange,
  className,
}: TraceTimelineProps) {
  const uid = useId();
  const [expandedState, setExpandedState] = useState<string[]>(defaultExpanded ?? []);
  const expanded = expandedProp ?? expandedState;
  const [viewState, setViewState] = useState(defaultView);
  const view = viewProp ?? viewState;

  const finite = (n: number | undefined): n is number => n != null && Number.isFinite(n);
  const validSpans = useMemo(
    () => spans.filter((s) => finite(s.start) && (s.end == null || finite(s.end))),
    [spans],
  );
  const axis = useMemo(() => {
    if (finite(duration) && duration > 0) return duration;
    let max = 0;
    for (const s of validSpans) max = Math.max(max, s.end ?? s.start);
    for (const m of markers) if (finite(m.at)) max = Math.max(max, m.at);
    return max || 1;
  }, [duration, validSpans, markers]);

  const byTrack = useMemo(() => {
    const map = new Map<string, TraceSpan[]>();
    for (const t of tracks) map.set(t.id, []);
    for (const s of validSpans) map.get(s.track)?.push(s);
    for (const list of map.values()) list.sort((a, b) => a.start - b.start);
    return map;
  }, [tracks, validSpans]);

  const [active, setActive] = useState<string | null>(null);
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const firstId = useMemo(() => {
    for (const t of tracks) {
      const first = byTrack.get(t.id)?.[0];
      if (first) return first.id;
    }
    return null;
  }, [tracks, byTrack]);
  const tabbable = active && validSpans.some((s) => s.id === active) ? active : firstId;

  const setExpanded = useCallback(
    (next: string[]) => {
      if (expandedProp === undefined) setExpandedState(next);
      onExpandedChange?.(next);
    },
    [expandedProp, onExpandedChange],
  );

  const toggle = (span: TraceSpan) => {
    if (span.detail == null) return;
    setExpanded(expanded.includes(span.id) ? expanded.filter((id) => id !== span.id) : [...expanded, span.id]);
  };

  const focusSpan = (id: string | undefined) => {
    if (!id) return;
    setActive(id);
    refs.current.get(id)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, span: TraceSpan) => {
    const row = byTrack.get(span.track) ?? [];
    const i = row.findIndex((s) => s.id === span.id);
    const trackIdx = tracks.findIndex((t) => t.id === span.track);
    const neighbour = (dir: 1 | -1) => {
      for (let k = trackIdx + dir; k >= 0 && k < tracks.length; k += dir) {
        const list = byTrack.get(tracks[k].id) ?? [];
        if (!list.length) continue;
        // Nearest in time to the current span's start.
        return list.reduce((best, s) =>
          Math.abs(s.start - span.start) < Math.abs(best.start - span.start) ? s : best,
        );
      }
      return undefined;
    };
    let target: TraceSpan | undefined;
    if (e.key === "ArrowRight") target = row[i + 1];
    else if (e.key === "ArrowLeft") target = row[i - 1];
    else if (e.key === "Home") target = row[0];
    else if (e.key === "End") target = row[row.length - 1];
    else if (e.key === "ArrowDown") target = neighbour(1);
    else if (e.key === "ArrowUp") target = neighbour(-1);
    else return;
    e.preventDefault();
    focusSpan(target?.id);
  };

  const setView = (v: "timeline" | "table") => {
    if (viewProp === undefined) setViewState(v);
    onViewChange?.(v);
  };

  // The lanes are memoised: they reach the current handlers through this, which never changes identity.
  const latest = useRef({ toggle, onKeyDown });
  latest.current = { toggle, onKeyDown };
  const actions = useMemo<LaneActions>(
    () => ({
      register: (id, el) => {
        if (el) refs.current.set(id, el);
        else refs.current.delete(id);
      },
      focus: setActive,
      toggle: (span) => latest.current.toggle(span),
      keyDown: (event, span) => latest.current.onKeyDown(event, span),
    }),
    [],
  );

  const L = {
    view: labels?.view ?? "View",
    timeline: labels?.timeline ?? "Timeline",
    table: labels?.table ?? "Table",
    track: labels?.track ?? "Track",
    span: labels?.span ?? "Span",
    start: labels?.start ?? "Start",
    end: labels?.end ?? "End",
    duration: labels?.duration ?? "Duration",
    marker: labels?.marker ?? "Marker",
    running: labels?.running ?? "running",
    expand: labels?.expand ?? "Press Enter to show details",
  };

  const pct = (t: number) => Math.min(100, Math.max(0, (t / axis) * 100));
  const spanEnd = (s: TraceSpan) => s.end ?? axis;
  const rowLabel = (id: string) => tracks.find((t) => t.id === id)?.label;

  return (
    <div className={cn("flex flex-col gap-2", surface === "card" && "rounded-2xl border border-border bg-card p-4", className)} role="group" aria-label={label}>
      <div className="flex min-w-0 items-center justify-between gap-3">
        {title != null ? <h3 className="m-0 min-w-0 truncate text-sm font-semibold">{title}</h3> : <span />}
        <Segmented
          aria-label={L.view}
          options={[{ value: "timeline" as const, label: L.timeline }, { value: "table" as const, label: L.table }]}
          value={view}
          onChange={setView}
          className="shrink-0"
        />
      </div>

      {view === "table" ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{L.track}</TableHead>
              <TableHead>{L.span}</TableHead>
              <TableHead>{L.start}</TableHead>
              <TableHead>{L.end}</TableHead>
              <TableHead>{L.duration}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tracks.flatMap((t) =>
              (byTrack.get(t.id) ?? []).map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{t.label}</TableCell>
                  <TableCell>{s.label}</TableCell>
                  <TableCell className="tabular-nums">{formatTime(s.start)}</TableCell>
                  <TableCell className="tabular-nums">{s.end == null ? L.running : formatTime(s.end)}</TableCell>
                  <TableCell className="tabular-nums">
                    {s.end == null ? "—" : formatTime(s.end - s.start)}
                  </TableCell>
                </TableRow>
              )),
            )}
            {markers
              .filter((m) => finite(m.at))
              .map((m) => (
                <TableRow key={`m-${m.id}`}>
                  <TableCell>{m.track ? rowLabel(m.track) : "—"}</TableCell>
                  <TableCell>
                    {L.marker}: {m.label}
                  </TableCell>
                  <TableCell className="tabular-nums">{formatTime(m.at)}</TableCell>
                  <TableCell>—</TableCell>
                  <TableCell>—</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      ) : (
        <ScrollFade axis="x" depth={32}>
          <div className="@container relative pr-px" style={{ minWidth }}>
            {/* a marker for the whole trace is one line over all the lanes, behind their bars */}
            <div aria-hidden className="pointer-events-none absolute bottom-0 left-27 right-px top-5">
              {markers
                .filter((m) => finite(m.at) && !m.track)
                .map((m) => (
                  <span key={m.id} data-trace-marker={m.id} className="absolute inset-y-0 z-1 w-px" style={{ left: `${pct(m.at)}%`, backgroundColor: markerColor(m) }}>
                    <span className="absolute left-1/2 top-0 size-1.5 -translate-x-1/2 rotate-45" style={{ backgroundColor: markerColor(m) }} />
                  </span>
                ))}
            </div>
            {/* time axis */}
            <div className="flex items-end gap-3 pb-1">
              <div className="w-24 shrink-0" />
              <div className="yunui-fine-print relative h-4 flex-1 text-2xs tabular-nums text-muted-foreground" aria-hidden>
                {linearTicks(0, axis, TICKS).map((tick) => (
                  <span
                    key={tick}
                    className={cn("absolute top-0 whitespace-nowrap @max-[22rem]:even:hidden", tick > 0 && pct(tick) < 92 && "-translate-x-1/2")}
                    // near the end a label is anchored on the right, where it has room for its width
                    style={pct(tick) < 92 ? { left: `${pct(tick)}%` } : { right: 0 }}
                  >
                    {formatTime(tick)}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col">
              {tracks.map((t) => {
                const row = byTrack.get(t.id) ?? EMPTY_ROW;
                return (
                  <Lane
                    key={t.id}
                    track={t}
                    row={row}
                    // as strings, so a lane redraws only when something of its own changed
                    openIds={row.filter((s) => s.detail != null && expanded.includes(s.id)).map((s) => s.id).join("\u0000")}
                    tabbable={row.some((s) => s.id === tabbable) ? tabbable : null}
                    axis={axis}
                    markers={markers}
                    formatTime={formatTime}
                    running={L.running}
                    expand={L.expand}
                    uid={uid}
                    actions={actions}
                  />
                );
              })}
            </div>
          </div>
        </ScrollFade>
      )}
      {view === "timeline" && markers.some((m) => finite(m.at)) && (
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {markers
            .filter((m) => finite(m.at))
            .map((m) => (
              <div key={m.id} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  aria-hidden
                  className="h-1.5 w-1.5 shrink-0 rotate-45"
                  style={{ backgroundColor: markerColor(m) }}
                />
                <span>{m.label}</span>
                <span className="font-medium tabular-nums text-soft">{formatTime(m.at)}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
