# Console feedback proposals: TraceTimeline and MetricHero

Status: **implemented on branch `console-feedback`, awaiting owner design approval**
(AGENTS.md: new appearances/interactions need review; nothing here is released).
Source: building the Yunshu inference console on YunUI. No external code was ported;
both compose existing YunUI primitives and tokens.

## TraceTimeline (`@yuhuanowo/yunui/patterns`)

Problem: `AgentTimeline` shows ordered steps with no time scale. An inference request
needs queue / prefill / decode / verify drawn proportionally, in parallel tracks
(request lane, GPU, draft model), with points such as first token.

Design
- Layout: label column (6rem) + one shared plot. Axis labels at 0/25/50/75/100 % of
  `duration` (default: latest span end). Rows separated by `border-border/60`.
- Span: 24 px rounded-md button, 2 px left border in the tone color, background
  `color-mix(tone 20 %)` (34 % when expanded), `text-foreground` 11 px label. Same
  tone map as SegmentedBar/Sparkline (accent, success, warning, error, info, neutral).
  No end => dashed right edge, runs to the axis end ("running").
- Marker: 1 px line + small rotated square (diamond), legend row below with times.
- Expansion: a span with `detail` toggles a bordered `bg-muted/30` panel under its row.
- View switch: segmented "Timeline | Table" in the header (same look as SegmentedSelect).

State and interaction matrix
| State | Visual | Keyboard / AT |
| --- | --- | --- |
| rest | tinted span | one tab stop (roving tabindex); name "phase, start - end (duration)" |
| hover | color deepens via tooltip title | - |
| focus | `ring-2 ring-ring` | arrows within track, Up/Down nearest-in-time on neighbour track, Home/End |
| expandable | cursor-pointer | `aria-expanded`, Enter/Space toggles |
| expanded | 34 % tint + detail panel | panel is a labelled region |
| running | dashed right edge | name says "running" |
| table view | real `<table>` (Table primitive) | spans, then markers; all strings via `labels` |
| reduced motion | nothing animates | - |

Failure modes: NaN/non-finite times are dropped; zero-width spans get 0.4 % minimum
width; spans on unknown tracks are ignored; empty tracks render an empty lane.
Data boundary: host supplies tracks/spans/markers and `formatTime`; no clock, fetch or
copy inside the component.

Alignment: a request-timeline proposal from the Yunshu side was not present at
`docs/research/console-design/yunui-proposals/request-timeline.md` when this was written.
If it lands later, reconcile prop names (`tracks`, `spans`, `markers`, `duration`).

## MetricHero (core)

Problem: a live tok/s readout needs a large tabular number, unit, live/held state and
a trailing trend, without re-inventing the layout in every host.

Design
- Caption row: `text-xs` muted label + state chip (dot + "Live"/"Held").
- Number: 36 px semibold tabular-nums, unit 14 px muted baseline-aligned.
- Sparkline right-aligned (120x36, area), tone accent when live/idle, neutral when held.
- Live dot: `--success`, pulses only under `motion-safe`. Held dot: muted.
- Number is NOT animated by default (a value that changes many times a second should
  not trail); `animate` opts in to AnimatedNumber's spring. AnimatedNumber already skips
  the spring for reduced motion.

| State | Visual | AT |
| --- | --- | --- |
| idle | number + unit | group named by `label`, one sr-only summary |
| live | + pulsing success dot, "Live" | summary ends ", Live" |
| held | + muted dot, "Held", neutral sparkline | summary ends ", Held" |
| no value | em dash | "label: -" |

The visible digits are `aria-hidden`; one summary is exposed so rapid updates do not
flood a screen reader (no `aria-live`).
