# Ledger: data

New internal file `src/primitives/chart-parts.tsx` (not exported): tone colours, one track colour, axis text, grid line, `useWidth`, tooltip, legend row, swatch, empty state.

| Component | What was wrong | What changed | Left on purpose |
|---|---|---|---|
| animated-number | React state written every frame | Writes the figure to the element; no render per frame | Spring rule, settleMs |
| area-chart | Own grid, tooltip and empty text; no keyboard; end points and top clipped by the stretched viewBox; x labels spread with justify-between, not under points | Real pixels with 6px inset, monotone curve, shared grid/tooltip/empty, focus + arrows/Escape, labels under their points | No y axis (no prop for it) |
| bento-grid | `glass-card` (blur class), padding 24, empty icon box added space, gap 24 | `bg-card border rounded-2xl`, padding 16, title 16, gap 16 | Top hairline light, 1px hover lift |
| column-chart | No focus ring; no empty state; edge max/marker labels ran outside; 10px marker text | focus-ring, `emptyLabel` (new), labels anchored inward, 11px, shared tooltip | 24px column cap, hover dimming |
| distribution-charts / bar | Value label at top of column, far from a short bar; three text sizes; axis lines did not meet the bars; 1px target for zero | Figure sits on its bar; hairlines at max and 0; 11px muted; hit-area on selectable bars | Every n-th label when narrow (values of hidden ones are only in the name/title) |
| distribution-charts / donut | White hole; rows dimmed when unavailable; own legend squares | Hole is a mask; rows are `dropdown-item`; no dimming; shared swatch and empty | List legend with value and percent |
| distribution-charts / heatmap | Ink 2.8-3.35:1 on middle steps; headers 12px; refs cleared by an effect | Ink is black or white from the blended canvas pixel (re-read on theme change); 11px headers; `bg-card` sticky cells; no stray vertical scrollbar | Compact cells under 24px (calendar map) |
| empty-value | nothing | nothing | 14px default |
| gauge | Track `border` colour; dot at 0%; unnamed without label; text did not follow size | Shared track; no arc at 0; name falls back to "Progress" (`ariaLabel`); 11/12/14 by size | The 10px label is the showcase's own node (see Requests) |
| inline-code | 4px radius; long token overflowed | rounded-md, break-words | 0.85em |
| inline-status | `pending` spun like `processing`; could wrap | Static clock for pending; nowrap, tabular; spin off under reduced motion | 12px icon |
| marquee | Ran off screen; repeats read and tabbed 4 times | Pauses out of view and on focus-within (with pauseOnHover); copies `aria-hidden` + `inert`; still under reduced motion | The loop itself |
| metric-chart | Own tooltip, legend, buttons (global CSS), empty; end dots and top clipped; slid off screen; Escape passed through | Shared parts; `IconAction`/`TextAction` tools; clip widened 6px; slide stops out of view; Escape consumed only when something is read | Expanded view in Modal; drag zoom; `close` label is unused by Modal |
| metric-group | nothing | nothing | |
| metric-hero | Endless pulse; 36px figure; heavy black dash; label row wrapped badly at 320 | Static dot; 30px; dash normal weight; row wraps by item | Green live dot |
| motion-number | nothing | nothing | Rolling digits |
| motion-presets | nothing (data only) | nothing | |
| progress | `h-2` class that CSS overrides to 4px; track `bg-muted` invisible on dark card; square fill end | h-1, shared track, round end | `yunui-progress` density rules |
| scroll-area | Keyboard could not reach it in Safari | Tab stop only while it overflows, inset ring | Thumb look |
| scroll-fade | Same | Same | Fade depth |
| segment-meter | Own tone map and track; square outer ends | Shared; outer cells round | 1.5px inner corners, 6px height |
| segmented-bar | Own legend; `bg-muted` track | Shared legend and track | 8px default |
| separator | nothing | nothing | `bg-border` rather than hairline |
| skeleton | Darker than needed; read by assistive tech | opacity-70, aria-hidden | Sweep (see Requests) |
| slider | 8px default; own track; disabled thumb not dimmed (`disabled:` never matched a span) | 6px, shared track, root dims on `data-disabled` | `sm` 4px |
| sparkline | No focus indicator; own tooltip, clipped at ends; Escape passed through | focus-ring, shared tooltip kept inside, polite reading, named group when `label` | Plain Sparkline geometry |
| spinner | "Loading..." fixed | `label` prop; still under reduced motion | Sizes 16/24/32 |
| stacked-progress | Own tone map; square fill end | Shared; round end | 4px |
| step-slider | Frame loop ran off screen; long label did not truncate | Idle loop stops out of view; label truncates | Pixels, knob, fill. The square fill end could not be found (see Unsure) |
| steps | `aria-current` only; long text could push | min-w-0, break-words | Circle look |
| table | Sort control a raw button; selected same grey as muted and lost on hover; header hover; 14px; 40px head | `TextAction` sort level with cells; `bg-selected` (also `aria-selected`); no header hover; 13px; 36px head; hairline rows; tabular for `align="right"` | 44px rows, uppercase head |
| text-shimmer | nothing | nothing | Leave as it is |
| time-series-chart | 10px mono axis, dashed two-way grid, own legend (`.btn`), tooltip, empty box, tinted readout box; fixed 54px gutter; points clipped | Shared parts; gutter fits labels; clip widened; readout without a box; Escape only when selected | Readout row, idle treatment |
| unit-value | Value and unit could wrap apart | nowrap | |
| live/bar-core, burst-core, hug-core, readout-core, spark-core | nothing | nothing | |
| live/held-text, hug-width, live-number, stable-height, presence, index | nothing | nothing | |
| live/live-bar | Square live end (scaled); own tone map and track | Moved with translate so the end stays round; shared | 8px |
| live/live-sparkline | Frame loop forever, also off screen or after the line left the window | Stops in both cases | Stroke 1.25 |
| live/skeleton-swap | Loading not exposed | `aria-busy` | |
| live/ticker | No way to know what is in view | `onScreen` helper (not exported from index) | |

Tests updated (they pinned a class or token): live-components (`bg-selected`), segment-meter (`--color-selected`), metric-chart (`data-chart-tip-row`).

## Requests
- `styles/yunui.css`: `.skeleton` base 4% and sweep 5%, one rule for dark (then drop `opacity-70`).
- `styles/yunui.css`: remove the now unused `.yunui-metric-head/-legend*/-key/-tool*/-tip*/-empty` rules (`.yunui-metric`, `-plot`, `-sr`, `.yunui-column-bar`, live slide rules are still used).
- `patterns/metric-bar.tsx`: use the same track (`bg-selected`) and 4/6/8 heights.
- `site` showcase: the Gauge "CACHE" label is `text-[10px]`; use `text-2xs`.
- `modal/Modal`: a `closeLabel` so MetricChart `labels.close` reaches it.

## Unsure
- Track colour is `bg-selected`, a state name, chosen because `bg-muted` disappears on a dark card.
- Legend entries are raw buttons, not `TextAction`: its transition trips the "chart adds no transition" test.
- StepSlider "square end on the fill in one state": not reproduced from the code or the old picture; nothing changed there.
- "accent" is blue in Bar/Donut/Heatmap (scheme tokens) and ink elsewhere; unchanged.
- Skeleton `opacity-70` also dims any child a host puts inside it.
- Heatmap ink reads the nearest opaque ancestor background; a gradient or image behind it is not seen.
- Checked in a scratchpad harness built from `src` (Chromium + WebKit, 1000 and 320, light and dark), not on the docs site. 390/768/1440, true black and brand themes, marquee, step-slider and live loops were not looked at.
