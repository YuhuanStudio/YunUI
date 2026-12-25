# Performance

# In a host app (the current task)

Bench: `research/design-iteration/bench/` (`node build.mjs <out>`, then `node run.mjs <out> screens|catalog|growth`;
`THROTTLE=1|4`, `ENGINE=webkit`, `PHONE=1`, `ONLY=chat,lists`, `N=1000`, `VARIANT=plain|nomenu`, `MINUTES=10`).
It takes the built `dist` and the shipped CSS as the README says, React's profiling build, no StrictMode, and
writes every prop inline as the owner's apps do. Numbers below: Chromium, CPU 4x, machine at load 20-30, one
run each unless said (not yet the 3-run medians; counts are exact).

| Case | Before | After |
| --- | --- | --- |
| Chat, 200 messages, everything inline: stream 80 tok/s for 10 s, commit / dropped frames | 8.9 ms / 668 | 3.2 ms / 181 |
| same, keystroke: commit / components drawn over 30 keys | 5.2 ms / 62 000 | 1.9 ms / 12 000 |
| Agent run, 150 tool rows, one data update: commit / components drawn over 10 updates | 6.4 ms / 14 150 | 2.1 ms / 2 260 |
| IconButton x100: mount / parent rerender (plain button 6 / 1.8) | 74.5 / 40.0 ms | 8.0 / 4.6 ms |
| Table, 1000 rows: check one row | 248 ms | 146 ms (menu in each row), 37 ms without the menu, 12 ms plain elements |
| Forms, 60 fields: one keystroke in the parent's state | 10-11 ms commit, 900 components | open |
| Dashboard: data update | 17 ms commit | open |

Found and not fixed yet, by size:

1. `DropdownMenu` mounted closed costs about 0.1 ms per row on every parent render and one window listener each
   (1000 rows: 110 of the 146 ms, mount 1133 against 334 ms). It needs the Radix root mounted only while open.
2. `TextShimmer` animates `background-position`: an agent screen is 31-39% busy at rest (CSS agent has it).
3. `Table` cells, `Checkbox`, `Badge` redrawn for all rows: 25 ms of the 37 over plain.
4. Segmented, Slider, AudioPlayer, ContextBreakdown, TimeSeriesChart, MetricChart: far over budget in the
   catalog (`bench/catalog.md`).
5. Transcript keeps every message rendered and painted (`chat-message-list.tsx`); MetricChart and TimeSeriesChart
   redraw on pointer move; HugWidth, LiveSparkline, FloatingPanel forced layouts (`PERF-READ-A.md` in scratch).

Not run yet: WebKit, 1x, phone size, 1000 messages, the 10-minute growth run (the scripts are in place).

---

Earlier work on the docs site and the library follows.

Numbers count only with their command and conditions. Scripts are in the session scratch folder
(`/private/tmp/claude-501/s/055768275969/scratchpad/perf/`): `size.mjs`, `perf.mjs`, `inp.mjs`, `cls.mjs`.
Machine: macOS, shared with other agents (load average 12-23 during several runs, so timings are noisy;
counts and bytes are not). Browser runs: Playwright Chromium, CPU throttled 4x, cache off, production build
served by `next start -p 3100`, median of 3.

## Ranked causes (by measured milliseconds at 4x, 1440px)

| # | Cause | Where | Cost | State |
| --- | --- | --- | --- | --- |
| 1 | Endless CSS animations restyling off screen | showcase sections | half of the main thread, for ever | done: paused off screen |
| 2 | Theme switch: every colour transition on the page runs at once | `site/app/providers.tsx` (no `disableTransitionOnChange`) | 870-1050 ms INP | done: 270-300 ms |
| 3 | Theme switch: style recalculation of 10 000 elements, twice | showcase mounted whole | about 360 ms | open |
| 4 | Load: style, layout and paint of 7 000 elements | showcase mounted whole | about 1 100-1 500 ms (CPU profile `(program)`) | open |
| 5 | Load: Shiki highlighting blocks nobody has scrolled to | `content/code-block.tsx` | 340 ms | done |
| 6 | Load: module evaluation of 3.3-3.9 MB of script | one docs route holds every demo | 234 ms showcase | open (see below) |
| 7 | Load: first forced layout, in the tabs indicator's measure | `primitives/tabs.tsx` (not mine) | 161 ms, layout that would happen at paint anyway | open, low value |
| 8 | Stream or keystroke redraws all finished replies | `ai/agent-chat.tsx` | 2.1 ms per update in jsdom, grows with the thread | done |
| 9 | Picker redraws every row on an arrow | `primitives/picker.tsx` | 8 ms per press at 500 rows | done |
| 10 | Slider flicker asks for every frame at rest | `primitives/step-slider.tsx` | 60 wakeups a second | done: 22 |

Causes came from a V8 CPU profile of an unmangled build (`npx next build --no-mangling`, then `prof.mjs`)
and a DevTools trace of the theme switch (`theme.mjs`).

## Next, in order

1. Fewer live elements on the showcase (lazy or `content-visibility` sections with measured intrinsic sizes,
   and anchors and layout shift checked in WebKit). It is causes 3 and 4 and the scroll long tasks.
2. Split the docs route's demos so a page loads its own (cause 6).
3. Measure the dev server on 3001, and repeat the timings on a quiet machine.

## Consumer bundle (`node size.mjs <dist>`, esbuild min+gzip, React external, before any change)

| Import | min | gzip | modules |
| --- | --- | --- | --- |
| Button | 30.9 KB | 10.1 KB | 14 |
| Picker | 120.2 KB | 41.2 KB | 72 |
| ChatComposer | 173.6 KB | 58.7 KB | 94 |
| AgentChat | 257.6 KB | 84.9 KB | 155 |
| Navbar | 50.3 KB | 17.3 KB | 28 |
| entry `.` | 417.5 KB | 134.7 KB | 230 |
| entry `ai` | 380.7 KB | 123.7 KB | 233 |
| entry `patterns` | 332.5 KB | 109.1 KB | 239 |
| entry `chat` | 223.2 KB | 74.8 KB | 129 |
| entry `content` | 1208.9 KB | 367.2 KB | 389 |
| entry `language` | 38.0 KB | 13.0 KB | 17 |

Tree shaking already works (27 of Button's 31 KB is tailwind-merge). Nothing was changed for these.
`content` is large because KaTeX is a static import there.

## Rerenders (vitest, jsdom; guard: `src/__tests__/render-count.test.tsx`, runs in CI)

| Case | Before | After |
| --- | --- | --- |
| AgentChat, 50 messages, one streaming: finished replies drawn per update | 25 of 25 | 0 |
| AgentChat, keystroke in the composer: replies drawn | 26 | 0 |
| median commit, stream / keystroke | 2.13 / 1.36 ms | 0.53 / 0.29 ms |
| Picker, 500 options (no windowing in jsdom), median commit on an arrow | 8.11 ms | 1.39 ms |
| Picker, same, median commit on a typed letter | 7.86 ms | 1.16 ms |

## Load (`node perf.mjs`, 1440px; before = a0a74a82 tree plus the offscreen pause)

| Page | JS wire | TBT before / after | longest task before / after | hydrated before / after |
| --- | --- | --- | --- | --- |
| /showcase | 1107 / 1074 KB | 1182 / 845 quiet, 1245 loaded | 413 / 432, 517 | 2226 / 2255, 2793 ms |
| /docs/chat | 970 / 972 KB | 149 / 103, 144 | 190 / 123, 140 | 694 / 662, 752 ms |
| /docs/chat/chat-composer | 970 / 972 KB | 133 / 146 | 142 / 144 | 706 / 734 ms |
| /docs/components/button | 970 / 972 KB | 32 / 61 | 65 / 76 | 521 / 661 ms |

Two "after" figures are a quiet run and a run at load average 23. **Load time on docs pages did not
measurably improve.** The showcase's blocking time fell about 25% in the quiet run (Shiki no longer runs at
load) and not measurably in the loaded one.

## Interactions (`node inp.mjs`, INP, 1440 / 390px)

| Interaction | Before | After |
| --- | --- | --- |
| switch theme on /showcase | 872 / 1048 ms | 272 / 296 ms (472 / 384 before the deferred repaint) |
| open the model menu | 64 / 56 ms | |
| type 20 keys in the composer | 40 / 24 ms | |
| drag the StepSlider | 32 / 24 ms | |
| open a dialog | 48 / 72 ms | |
| scripted agent run | 40 / 40 ms | |

Theme is still over the 100 ms target. What is left is two style recalculations of the 10 000-element page
(about 180 ms each at 4x). It takes fewer live elements: `content-visibility` or lazy sections on the showcase.

## Idle (10 s, 4x)

| Case | Before | After |
| --- | --- | --- |
| /showcase, top (unthrottled, before any change) | 13.8%, 600 style recalcs | |
| /showcase, top, 4x (same build, without / with the pause) | 47-54% | 0% |
| /showcase, scrolled to the end | | 0% |
| /docs/components/button (one spinner in view) | 1.1% | 0.8% |
| /docs/components/step-slider, slider at rest on screen | rAF every frame | 2.7%, 22 wakeups a second |

The step slider's flicker at rest is its design (20 pictures a second); only the empty frames between them went.

## Layout shift (`node cls.mjs`, how far `#chat` on /showcase moves after DOMContentLoaded)

| Engine, width | Before | After |
| --- | --- | --- |
| Chromium 1440 / 390 | 673 / 202 px | 7 / 3 px |
| WebKit 1440 / 390 | 666 / 193 px | 0 / 0 px |

Chromium's CLS was 0.000 both times (it anchors the scroll). Guard: `site/visual/layout-shift.spec.ts`.
An unsized Mermaid chart still grows on its first draw unless the host passes `intrinsicSize`
(`diagramSize` on `MarkdownRenderer`).

## Docs route: a page loads its own demos (in progress)

`node web.mjs js` (JS a page transfers, cache off):

| Page | before | lazy registry | plus `server-parts.ts` |
| --- | --- | --- | --- |
| /docs/components/button | 970 KB | 630 KB | 575 KB |
| /docs/components/switch, alert, id-badge | 970 KB | 628-631 KB | 573-575 KB |
| /docs/content/markdown-renderer | 1190 KB | 1019 KB | 963 KB |

How: `site/scripts/gen-lazy.mjs` (run by `next.config.ts`, so builds and the dev server have it) writes
`components/docs/lazy/` with each demo's own source cut out of the demo files (those files are untouched),
behind `next/dynamic` with server rendering; `remark-lazy-imports.mjs` sends the MDX imports of `yunui` through
the same registry. A server component importing a library barrel puts the whole barrel in the page: props
table and code fences now go through `components/docs/server-parts.ts`.

Target 520 KB: not met yet (575).

Cost to watch: the production build took 5.3-7.7 minutes in these runs on a machine at load 10-30, against
about a minute before. A control build without the registry is being timed; if the registry is the cause it is a
reason to undo or rework it.

`experimental.turbopackModuleFragments` (splitting the demo files by use, no generator) panics in Turbopack
16.3.0 (`module_fragments/graph.rs:746`).

## Where the docs pages' JavaScript comes from

`/docs/[[...slug]]` is one route whose server graph holds all MDX files, so every client module any page
imports ships with every page. Measured by building with parts removed:

| Build | JS wire |
| --- | --- |
| as is | 970 KB |
| demos not registered | 961 KB |
| one MDX file, demos registered | 822 KB |
| one MDX file, no demos (the floor: React, Next, fumadocs, next-intl, motion) | 418 KB |

**The 350 KB target is not met and cannot be with this chrome: its floor is 418 KB.** Getting from 970 to
about 450-550 KB needs every demo and every MDX `import` from `yunui` to go through a client registry of
`next/dynamic` components (demos.tsx split into modules; a remark plugin rewriting the imports). Not done.

## Tried and dropped

- `content-visibility: auto` on showcase sections: idle fixed and load style time 700 to 430 ms, but anchor
  jumps landed 100 px off. The offscreen animation pause gives the idle gain without that.
- `Suspense` around sections and previews: React 19.2 streamed them as 84 hidden blocks revealed by script,
  which moves the page. Reverted.

## Not measured

The dev server on 3001 (see the report), Safari timings, memory, real phones.

## Guards

- CI (`ci.yml`, vitest): render counts.
- Browser workflow: `site/visual/performance.spec.ts` (docs page script under 1010 KB, nothing endless
  running offscreen on the showcase, no animation frames on a docs page at rest), `layout-shift.spec.ts`,
  `gray-brand.spec.ts`, `lightbox-video.spec.ts`.

## Stylesheets in a host page

What the shipped CSS costs a page that uses it. Page: `render.mjs` server-renders about 5,000 elements of YunUI
components from `dist` (`app`) or 5,000 plain elements (`plain`); CSS compiled as a host would
(`build-css.mjs`: Tailwind 4.3.3, `yunui.css`, `content.css`, `@source dist`). Scripts are in the session scratch
folder, `perf/css/`. Chromium at 4x CPU throttle, median of 3 runs; WebKit unthrottled.

### Ranked causes

| # | Cause | Before | After | Command |
| --- | --- | --- | --- | --- |
| 1 | Reduced motion: the reset gave every element `transition-duration: .01ms` with the default `transition-property: all`, so every changed property of every host element started a transition | theme switch: Chromium 3263 ms to the next style, 6695 ms until settled; WebKit 109 / 519 ms | 58-72 / 81-85 ms; WebKit 67 / 89 ms | `node rm.mjs <engine> <css>` |
| 2 | Endless animations of `background-position` (text shimmer, skeleton) and `box-shadow` (StepSlider glow) repaint on the main thread for ever | one of them on screen or off: 17-26% of the main thread, 60 style recalcs a second | 0.0-0.1%, none | `node idle.mjs before/after` (3 s window) |
| 3 | Rules tried on every element (`:has`, `:is()::before`, `[class*=]`) | selector time 143 ms over a run of 18 recalcs | 111 ms | `node sel.mjs <css> app` (CDP SelectorStats) |
| 4 | `animate-enter` held `filter: blur(0)` for ever (a layer and a containing block per element) | every element that had entered | none | read in the stylesheet; not timed |
| 5 | `MotionNumber` forced a layout per number per change | one per instance | one per commit | read in the source; not timed |

Every other endless animation (nav line, progress, listening bars, streaming caret, pixel grid, marquee, spinner)
moves only `transform` or `opacity`: 0.0-0.1% with none running on the main thread (`idle.mjs`). LiveBar's frame
loop stops when the bar has settled. Kept, with the reason in the stylesheet: the StepSlider's glow under a brand
on its last step (a shadow outside a box that clips; needs new markup to move it to the compositor), and its canvas
flicker (about 20 pictures a second, stops off screen).

The host bench's `idle 5 s` line (agent screen) still reads about 300 style recalcs: its own frame counter requests
a frame 60 times a second, and each frame updates running animations. Without it (`anims.mjs` on the same build):
120 recalcs in 2 s before, 10 after (13 ms and 1 ms).

### Ordinary operations (median of 9 per run, ms), Chromium 4x, `app` page

`node bench.mjs chromium before,after plain,app`. Differences under about 15% are noise on this machine.

| Operation | before | after |
| --- | --- | --- |
| class toggled on `<html>` / on a row | 1.6 / 0.3 | 1.6 / 0.2 |
| row inserted / textarea typed / text streamed | 1.4 / 2.0 / 1.9 | 1.2 / 2.2 / 1.8 |
| hover to the next row | 2.0 | 1.9 |
| inline custom property on `<html>` | 56 | 50 |
| `.dark` toggled (motion allowed) | 343 | 299 |
| neutral palette switched | 327 | 248 |

No measurable change there, in WebKit either. A theme switch with motion allowed is mostly the components' own
colour transitions (56 ms with transitions off): a fix belongs in `applyTheme` (turn transitions off for the frame),
which is not a stylesheet's to decide. The token file does not change the cost of a full recalc (52 v 54 ms).

### Size

`optimize(..., { minify: true })`, gzip 9. Tailwind with `dist` scanned: 104.6 KB / 18.5 KB. With YunUI's two
stylesheets: 268.7 / 43.8 before, 272.2 / 44.6 after. Source files (raw / gzip): `yunui.css` 115.6 / 30.4,
`tokens.css` 101.4 / 13.1, `content.css` 6.4 / 2.3 KB. Nothing was removed for size: what is large is the 24
palettes (kept) and public classes.

## Weight in a host bundle

`node weights2.mjs <dist>`: every public export imported alone, esbuild 0.27.7 min + gzip, React and Next external,
`sideEffects` honoured, only the first load (what is behind `import()` is not counted).

- A small component is 9-11 KB, of which `cn` (clsx + tailwind-merge) is 8.9 KB, paid once per app, not per
  component. Yunxin ships tailwind-merge itself.
- `cn` at run time: 0.04 µs from the cache, 2.6 µs on a miss. The cache holds 500 strings; the host bench's screens
  use 15-37 distinct ones (a long chat 1,224 calls, a long list 11,018), all 354 catalogue components together 400
  (`cnrun.mjs`, `tm.mjs`). **No change to `cn` is proposed.**
- KaTeX (261 KB min) is a static import of `content`: a formula is drawn while rendering, on the server too. Loading
  it on demand would draw formulas a frame late on the client and drop them from `renderToString`. Left.
- Shiki's core and regex engine are static imports although highlighting is already asynchronous. Importing them
  inside `getContentHighlighter` takes the `code` entry's CodeBlock from 70.1 to 18.1 KB and MarkdownRenderer from
  280.0 to 234.4 KB (edit proposed, `content/code-block.tsx`; measured on a copy). Mermaid is already on demand.

### One import from the root in an app

Vite 8: a `Button` from the root brings only Button, `cn`, its spinner and icon (16 modules, 11.2 KB gzip).

Next 16.3.0, script a prerendered page loads (KB gzip); a page with nothing is 168 (Turbopack) / 166 (webpack):

| Page | Turbopack before | after | webpack before | after |
| --- | --- | --- | --- | --- |
| client component imports `Button` from the root | 178.6 | 178.3 | 176.1 | 176.1 |
| server component imports `Button` from the root | 306.3 | 178.1 | 177.0 | 177.0 |
| server component imports from root, patterns, model | 358.1 | 184.2 | 181.4 | 181.5 |

The public entries were `"use client"` files that only re-export. Turbopack took each as one client boundary, so a
server component's import brought the whole barrel. They no longer carry the directive (every module they
re-export does). webpack needs the opposite (without the directive: 308 KB), so `tsup` writes a second copy,
`<entry>.webpack.js`, chosen by the `webpack` export condition. Vite and other bundlers take `<entry>.js`.
`experimental.optimizePackageImports` did not help Turbopack.

## Guards for both

`node scripts/check-perf.mjs` (needs a built `dist`): gzip limits per entry and for the main components; no new
selector whose last part names no class, id or attribute; no `transition: all`; no endless animation without an
`endless: why` comment. Not yet in a CI workflow.
