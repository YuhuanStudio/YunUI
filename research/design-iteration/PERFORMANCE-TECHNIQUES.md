# Techniques for apps that use YunUI

Research and prototypes started from `7eb80bfe`; later measurements name their own base. Machine: macOS, 18 cores,
shared with other agents (load 7-30), so only large timing differences count. Sizes and counts do not depend on load.
"4x" is Chromium CPU throttling. The scripts and patches named here were working files and are not kept.

## Ranked

| # | Technique | Measured gain | Cost | Risk | Effort | Verdict |
|---|---|---|---|---|---|---|
| 1 | KaTeX, the HTML parser and (by others) Shiki fetched on demand | MarkdownRenderer first load 280 -> 107 KB gzip; content entry 370 -> 122; one KaTeX instead of two | first formula or tag of a client-only session shows as source until its chunk arrives | low | done | adopted |
| 2 | Deferred drawing of streamed words (`useDeferredValue`, words only) | 1000 messages, 4x: 5 s of stream took 20.5 -> 8.7 s, dropped frames 579 -> 18, typing INP p75 56 -> 32 ms (worst 104 -> 64) | longest pause between visible updates 306 -> 540 ms under that load | medium: the "only words wait" rule | done | adopted |
| 3 | Transcript rows in memoised runs of 20 | script per token / keystroke at 1000, 4x: stable `renderContent` 16.8 -> 8.9 / 11.1 -> 4.2 ms; inline renderers only 27.7 -> 21.2 / 22.1 -> 16.5 | about 70 lines | low | done | adopted |
| 4 | React Compiler in the published build | on `9f335984` no bench screen gains; inside the byte budget 235 ms of the catalogue's rerender time | +8 to +23% gzip when everything is compiled; identity memoisation | medium | scripts ready | rejected |
| 5 | scripts/mark-pure.mjs: wrapper local hid an import | a compiled build crashed while all source tests passed | none | none | done | adopted |
| 6 | Per-row store for actions in place of context | worse with inline handlers: 41.5 -> 54.2 ms per token | - | - | - | rejected |
| 7 | Coalescing commits on a 50 ms timer | 20.5 -> 16.5 s (deferral gives 8.7) | timer, hosts' tests | - | - | rejected |
| 8 | Streaming-first or lighter Markdown parser | parser chain is 214 of 9175 ms (2%) of a streamed answer | loses remark plugins and sanitising | high | high | rejected |
| 9 | Native MathML / Temml | no bytes with KaTeX (same engine); Temml 50 vs 76 KB gzip | stretched arrows, braces, vectors and calligraphic letters wrong in one engine or the other | high | low | rejected |
| 10 | Windowing package for long chats | not built | removes rows from the DOM: find in page, selection, readers | high | medium | rejected for now |
| 11 | Shiki worker, smaller highlighter, CSS Custom Highlight API | highlighting is under 1% of stream time now that it is throttled and long blocks fold | - | - | - | rejected |
| 12 | Canvas charts, OffscreenCanvas | 500-5000 points cost 1-15 ms per pointer move at 4x except ColumnChart | loses SVG accessibility | high | high | rejected (see Charts) |
| 13 | Popover/anchor, `<dialog>`, `@starting-style`, scroll-driven animation, `interpolate-size` | no measurable gain | two code paths for older Safari | medium | medium | rejected |
| 14 | JavaScript animations moved to WAAPI/CSS | nothing worth moving | - | - | - | rejected |
| 15 | Own class merger or build-time merging | merge run time is 10-50 ms in 9000; size about 8 KB gzip once per app | Tailwind grammar to maintain; hosts' `className` still needs it at run time | high | high | rejected |
| 16 | Radix to Base UI / Ariakit | first loads are already 4-8.5 KB and lazy; the simple controls were rewritten by another agent | behaviour changes | high | high | rejected |
| 17 | `<Activity>`, more `useDeferredValue` for search, `useSyncExternalStore` selectors, refs for hover and drag | picker 1.2 ms and palette 2.8 ms per key already | behaviour changes | - | - | rejected |

## How, by file

1. `src/lib/on-demand.ts` (one loader: fetch once, settled promise so `use()` does not suspend again, server fetches at
   start), `src/content/math-engine.ts`, `html-engine.ts`, `formula.tsx`, `markdown-renderer.tsx`, `math-renderer.tsx`.
   Checked in Chromium and WebKit with the chunk delayed 1.5 s: server rendering plus hydration keeps the server's
   HTML, no height change, no hydration errors. Caveat: in the first moment after a server boots, `renderToString`
   gives source and streaming SSR reveals the formula with React's inline script.
   Patches as delivered: `katex-on-demand.patch`, `html-on-demand.patch`.
2. and 3. `src/ai/agent-chat.tsx`: `Transcript`, `useDrawn`, `sameShape`, `Run`, `useRuns`; guards in
   `src/__tests__/agent-chat-runs.test.tsx`. `chat-runs-and-defer.patch` is the diff of those two files over
   `d2c69034..9f335984` (it may carry another agent's helper edits in the same file). Words only are deferred;
   structure, statuses, decisions, a send, the end of a stream and anything within a second of a click or typing in
   the transcript are drawn at once. 894 browser tests (chat and agent workspace, both engines) pass.
   Docs tell hosts to keep `renderContent` stable (chat page, three languages).
5. `mark-pure.patch`: unique local name, and `scripts/tests/dist-load.test.mjs` builds the package and loads it.

## Markdown, math, highlighting

Blocks were already parsed one at a time, so the streaming cost left is React and layout, not parsing.
`streamdown` is built on the same unified chain with `marked` for splitting; `marked` alone and `markdown-to-jsx`
save some bytes (about 21 and 29 KB gzip bundles) but drop the remark pipeline, CJK emphasis and sanitising.
Shiki and Mermaid on `on-demand.ts`: not shorter than what is there (Mermaid is one `await import`; Shiki needs its
own per-language promises), and it would make a server load them at start. No patch.

## Long lists

`content-visibility: auto` on far rows (Safari 18, Chrome 85) keeps find in page and readers; with runs of 20 the
React walk is gone too. Windowing packages, if ever needed: virtua 4.2 KB gzip, @tanstack/react-virtual 13.4,
react-virtuoso 21.6 (all MIT, released this month).

## Charts

Measured before the latest chart changes (`d2c69034`), 4x, per pointer move, 500 / 5000 points: area 6.8 / 14 ms,
time series 5.8 / 7.9, metric 6.2 / 15, sparkline 0.7 / 1.8, column 14 / 79 (10 047 elements). Only ColumnChart
needs work: above about 1000 columns draw one path or bin the values.

## Platform versions (from @mdn/browser-compat-data 8.1.14)

| Feature | Chrome | Safari | Firefox | Older browsers get |
|---|---|---|---|---|
| content-visibility | 85 | 18 | 125 | everything drawn |
| field-sizing (composer) | 123 | 26.2 | 152 | a measured height |
| anchor positioning | 125 | 26 | 147 | needs the JavaScript path |
| popover | 114 | 17 | 125 | |
| @starting-style | 117 | 17.5 | 129 | no entry animation |
| interpolate-size | 129 | no | no | no animation |
| animation-timeline | 115 | 26 | 159 | needs the scroll listener |
| Custom Highlight API | 105 | 17.2 | 140 | |
| overflow-anchor | 56 | 27 | 66 | |
| MathML Core | 109 | 5.1 | 4 | |

## React Compiler

**Reject on the final tree (`9f335984`).** `node tech-patches/rc/rc-measure.mjs <repo> <ref> <workdir> all 3`; report in
`rc-final/report.txt`. Never compiled, by name or by import of the helpers: `agent-chat`, `agent-timeline`, `picker`,
`unchanged`, `windowed-rows`, and every module importing the last two (they read refs while rendering on purpose, or
promise to see a change made in place).

- Every other module compiled: catalogue rerender time with unchanged props 1994 -> 1506 ms (-24%; it was -44% on
  `7eb80bfe`, before the hand work), renders 125 748 -> 90 048, catalogue mount unchanged.
- Bench screens, median of 3: no screen gains. Commit times are equal or higher, mounts mostly 10-20% higher (chat
  495 -> 694 ms, noisy), renders in the streaming chat lower without the time following.
- Gzip: entry `index` +20%, `patterns` +23%, `ai` +23%, `chat` +15%, Navbar +8%, `language` +4%.
- Within +3% per entry and nothing on Button, Navbar, `language`: 26 modules, 235 of 502 ms of per-module gain,
  concentrated in pieces that seldom redraw (code demo, blog pagination, media page header, artifact card).

So the build stays as it is. The dist-load test is in the tree either way; no compiled build was run through the
browser specs, since nothing is being adopted. Consumers who want it can run the compiler over their own code; it
does not touch `node_modules`.

First measurement, for the record (`7eb80bfe`): all modules -44% rerender time and +21% gzip; 68 modules -41% and +9%.
It exposed the `mark-pure` bug.

### Rules-of-React violations still in the source (compiler skips these functions)

From `tech-work/rc-violations-final.txt` (also 35 "not yet supported" sites in 21 files, not violations). Paths under `src/`.

- Hook taken from a value (`useYunUI().useT`), one helper `useTranslate(ns)` fixes all: `ai/capability-selector:73`,
  `ai/thinking-block:71`, `content/use-content-t:13`, `patterns/badges:17,39,73,94,113,122`, `patterns/code-block:260`,
  `patterns/media-page-header:28,77,83`, `primitives/combobox:75`, `primitives/custom-select:56`,
  `primitives/modal/ConfirmModal:56,130,154`, `primitives/modal/Modal:86`, `primitives/theme-toggle:25`.
- Ref read or written while rendering: `ai/agent-loading:107`, `chat/chat-nudge-bubble:92`, `chat/chat-streaming-text:205`,
  `content/content-image:49-58`, `lib/floating-panel:322`, `lib/hooks:34,69,327`, `lib/lazy-overlay:17`,
  `lib/unchanged:49` (by design), `lib/windowed-rows:85`, `live/presence:37,57`, `live/skeleton-swap:25`,
  `patterns/section-nav:78`, `patterns/settings-shell:92`, `patterns/trace-timeline:366`, `primitives/accordion:49`,
  `primitives/animated-number:89`, `primitives/button:66`, `primitives/chip:29`, `primitives/list-item:21` (these three
  only pass `ref` into `cloneElement`), `primitives/hold-button:30`, `primitives/hover-tip:99,111`,
  `primitives/metric-chart:166`, `primitives/modal/anatomy:26`, `primitives/radio-group:51,69`, `primitives/tabs:40`.
- Value changed that React treats as fixed: `ai/agent-chat:550,642` (by design), `ai/artifact-card:127`,
  `lib/lazy-overlay:65`, `patterns/sidebar:266`, `primitives/cells:84`, `primitives/distribution-charts:362`,
  `primitives/dropdown-menu:105,114`, `primitives/popover:142`, `primitives/radio-group:233`.
- Lint rule switched off: `content/code-block:333,411`, `content/image-lightbox:91`, `content/math-renderer:63`,
  `content/mermaid-diagram:235`, `lib/theme:187`, `lib/use-sliding-pill:109`, `live/live-bar:79`, `live/live-number:81`,
  `live/live-sparkline:38`, `patterns/account-locked-card:48`, `patterns/code-block-shell:103`,
  `primitives/picker:355,369,425`.

## What to do next, in order

1. Keep what is in; nothing else in this list earns its cost.
2. ColumnChart above about 1000 values (charts agent).
3. Keep a stable `renderContent`, `renderActions` handlers in host apps: it is the largest remaining per-token cost at
   1000 messages that a host controls.
4. Look at the compiler again only if a real host screen shows rerender cost inside a library component.
