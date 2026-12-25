# Reuse: duplicates inside YunUI

Evidence per cluster, as found before the change (paths under `src/`), and what was done.

## 1. Menus with their own open state
- `ai/account-menu.tsx:80-140`, `ai/language-switcher.tsx:52-100`, `primitives/theme-toggle.tsx:28-72`: each had state, refs,
  `useDismissOnOutside`, first focus, arrows/Home/End, Tab and Escape.
- Differences that were accidents: theme-toggle listened for Escape on `document` (a Dialog around it closed first), its Tab
  did not give focus back to the trigger, ArrowUp with nothing focused went to the third row. First focus came by rAF in two
  and `setTimeout` in one.
- Why not `DropdownMenu`: measured with esbuild (react, next, lucide, clsx, tailwind-merge external), gzip:
  `language` entry 3.9 KB, with DropdownMenu 35.0 KB; `navbar` 7.2 KB, with it 38.3 KB.
- Done: one internal hook, `lib/use-menu.ts`.
- Not fixed (was so before): these panels are portalled to `<body>`, so inside a Radix `Dialog` its focus trap keeps the
  focus off their rows. Escape and pointer work.
- `primitives/palette-swatches.tsx` is a radio group, not a menu: it shares only the key stepping (cluster 7).
- `primitives/combobox.tsx` is not a wrapper of `Picker` and should not be: the field itself is typed in (its comment).
  It already draws `PickerRow`. It shared the Escape listener with `picker.tsx:258-270` (now `useLayerEscape`).

## 2. Copied state
- `lib/use-copy.ts` is used by id-badge, json-view, tool-call, code-block-shell (both code blocks), markdown-renderer and
  docs-page-actions; `primitives/copy-action.tsx` draws the glyph swap. Checked: no other `setCopied`/timer remains.
- Left: id-badge (cross-fade over a mask) and tool-call (glyph only) draw their own swap on purpose.

## 3. Two code blocks
- `patterns/code-block-shell.tsx` already shares frame, header, copy, error, fold, keys; `CodeLines` shares rows.
- Still twice: about 30 lines of labels (`patterns/code-block.tsx:283-308`, `content/code-block.tsx:318-343`) and `escapeHtml`.
- Tabs exist only in the plain block; nothing to share.
- Done: `codeBlockText` in the shell, `escapeHtml` in `lib/code-block.ts`. `content/` is another owner's; edit listed below.

## 4. Thin bars
| where | what it is | verdict |
|---|---|---|
| `patterns/media-gallery.tsx:152` | task progress, no role or name | `Progress` |
| `patterns/metric-bar.tsx:40` | proportion, host colour, 6px | left: its test pins the sliver width on the `progressbar` element itself |
| `ai/model-usage-row.tsx:56` | share of a whole, `bg-muted` track (everything else uses the shared track) | `Progress` |
| `chat/chat-attachment.tsx:67,108` | upload progress | not mine; edit listed |
| `primitives/segmented-bar.tsx`, `stacked-progress.tsx` | several segments | not `Progress`; see look-alikes |

## 5. Spinners
`Loader2 … animate-spin` in button, picker (x2), toast, connected-account-row, avatar-uploader, inline-status,
chat-attachment (x2). Only Spinner, inline-status and chat-attachment stopped under reduced motion. `Spinner` itself is a
`role="status"` with words, which would change a button's name, so the shared piece is the glyph: `SpinnerGlyph`.

## 6. Formatters
- Real duplicates: call count (`token-usage.tsx:102`, `model-usage-row.tsx:40`); token and cost formatters lived in
  `chat/generation-stats.tsx` and `ai/` imported them from a chat component.
- Done: `lib/format.ts`.
- For the owner: two token formats are shown. `formatTokenCount` gives "1.20K" (stats, usage rows); `token-usage.tsx:75`
  gives "1.2K" (context meter, usage dialog). Both kept, since either change is visible.
- Left where they are, each used once and each with its own output: chart `compact` (already in `lib/chart-math.ts`),
  audio clock `audio-player.tsx:41`, trace `ms` `trace-timeline.tsx:114`, agent seconds `agent-loading.tsx:47`,
  distribution-chart percent. Dates are already in `lib/format-date.ts`.

## 7. Roving focus
Same behaviour (a step through a line, wrapping, Home/End): menus, toolbar, palette swatches. Shared: `lib/roving.ts`.
Different on purpose and left: calendar (date arithmetic, turns the month), heatmap (2D, clamps), trace timeline (nearest in
time on the next track), command palette and Picker (cursor, focus stays in the field), selection-actions (no arrow keys).

## 8. Anchoring and sliding highlights
- `lib/floating-panel.tsx` portals and positions; `lib/use-anchored-position.ts` shifts a panel that stays in place. No
  component in the library uses the second one any more; it is a public export, so it stays. Candidate to deprecate.
- `primitives/tabs.tsx:25-95` rebuilt `lib/use-sliding-pill.ts` in React state. Now uses the hook, which gained a list of
  attributes to watch (Radix moves `data-state` without re-rendering the list).

## 9. Small copies
`useIsomorphicLayoutEffect` x4 and the `prefers-reduced-motion` query x6 in my files: `lib/motion-env.ts`.
`chat/` and `step-slider.tsx` have their own copies; not mine.

## 10. Rows (left)
notification, session-item, connected-account-row, link-row, setting-row, model-usage-row, quota-row, list-item: the box
is already shared (`rowBoxClass`, `.dropdown-item`). What is left is a title over a note, with different sizes (11/12px),
wrapping, badges and marks beside it. A shared part needs an option for each and is longer than the lines it replaces.

## 11. Look-alikes: decided
Every export, prop, default and look stays; where two merged, the old name is a thin wrapper.

| group | decision |
|---|---|
| Badge / Tag | `Badge` takes `size` (`sm` 20px default, `md` 24px), `onRemove`, `removeLabel`. `Tag` is `Badge size="md"` |
| Alert / Banner | `Alert` takes `actions`, `meta`, `onDismiss`, `dismissLabel`, `titleInline`, and holds the one tone table. `Banner` wraps it (critical = error, no role unless given, `dismissible`). CalloutBlock stays |
| Accordion / FAQ | `AccordionContent` takes `keepMounted` (shut content in the page, inert). `FAQ` keeps its own light opening (no Radix: +8.6 KB gzip for the FAQ alone) and shares only the look, `primitives/accordion-look.ts` |
| StackedProgress / SegmentedBar | `SegmentedBar` takes `progressbar` and `valueText`. `StackedProgress` wraps it; `stackedFractions` stays exported |
| HoverRow, useAnchoredPosition | `@deprecated` for `ListItem` and `FloatingPanel` / `useFloatingPosition`. No runtime warning |
| CustomSelect | stays, not deprecated: it is `Picker` already, and its comment says new code can use `Picker` |
| Token counts | every usage surface shows the short form (`formatTokensShort`); `formatTokenCount` keeps two decimals |
| StatCard, MetricHero, Chip, StatusIndicator, Callout | stay as they are |

## Modal surfaces and floating panels
`FloatingPanel` portals to `<body>`. When its anchor is inside `[role=dialog]`, `[role=alertdialog]` or
`[aria-modal=true]` (found through shadow roots) it portals into that element and shows itself with the popover API
(`popover="manual"`), in the top layer: not clipped or displaced, and "inside" for any library's focus trap, scroll
lock and outside press. Without `showPopover` it stays on `<body>` as before (keyboard then does not reach it in a
Radix dialog). The wrapper in the surface is `display: contents`, gives the panel the page's type and colour, and
carries the reset of the browser's popover styles. It is the surface's last child while open (`:last-child` rules).
Proof: `site/visual/menus-in-dialog.spec.ts` (no surface, Dialog, Sheet, ConfirmModal, a second copy of Radix
Dialog, clipped, animating, shadow roots; div and document roots; Chromium and WebKit).

## Guard rules for `scripts/check-design.mjs`
Add to `RULES` (line rules). Each waits for the edits named, or it fails today.

```js
["spinner drawn by hand", /\bLoader2\b/],                      // primitives/spinner.tsx exempt; after edit 3
["copying by hand", /navigator\.clipboard|\bsetCopied\b/],      // lib/clipboard.ts exempt (.ts is not scanned)
["bar drawn by hand", /(?<![\w-])h-(?:0\.5|1|1\.5)(?![\w.])(?=[^"`']*overflow-hidden)(?=[^"`']*rounded-full)/],
                                                                // design-ok in progress.tsx, metric-bar.tsx; after edit 3
["formatter written again", /function (?:formatTokenCount|formatCostUsd|formatTokensShort|escapeHtml)\b/], // after edits 1, 2
["layout effect helper written again", /\? use(?:Layout)?Effect : use(?:Layout)?Effect/],
```
One file rule (not per line): a file with `role="menu"` uses `useMenu` or `DropdownMenu` (`modal/anatomy.tsx` only
names it in a selector, so match `role="menu"` in JSX attributes: `/<\w+[^>]*\srole="menu"/`).

## Edits wanted in files owned by others
1. `content/code-block.tsx`: replace the eight label constants with
   `const L = codeBlockText((k, f, v) => t(\`codeBlock.${k}\`, f, v), displayLanguage, lineCount)` (from
   `../patterns/code-block-shell`); replace its local `escapeHtml` with the one from `../lib/code-block`.
2. `chat/generation-stats.tsx`: delete `formatTokenCount` and `formatCostUsd`; add
   `import { formatTokenCount, formatCostUsd } from "../lib/format"; export { formatTokenCount, formatCostUsd };`.
3. `chat/chat-attachment.tsx:67,108`: `<Progress value={boundedProgress} label={title} indicatorClassName="bg-primary" className="bg-border" style={{ height: 2 }} />`
   (the first keeps its `absolute inset-x-2 bottom-0.5`); `:59,127`: `<SpinnerGlyph className="size-3.5 …" />`.
4. `styles/yunui.css:2680`: `.yunui-progress { height: 4px }` is unlayered and beats `h-0.5`, so the bar in
   `ai/agent-job-card.tsx:187` is 4px, not 2px. Wrap it in `:where()` inside `@layer components`, or drop it (`h-1` is the default).

## Long lists
`PickerRow` compares its option by what it holds (plain data and elements; functions by identity), because hosts build
`options` inside their render. A shut Picker or Combobox works nothing out but what its field shows. Combobox shares
Picker's windowing from 200 rows. Guards: `src/__tests__/list-redraws.test.tsx` (render counts).
