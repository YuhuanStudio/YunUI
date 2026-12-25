# Ledger: ai

| Component | What was wrong | What changed | Left on purpose |
|---|---|---|---|
| agent-row (new, internal) | Three drawings of one row | Row line, disclosure, status, decision buttons, mono block and state marks in one file; 32px, 14px mark and chevron, chevron at the end | Not exported |
| account-menu | Own rows 36px/14px, `text-caption`, panel p-1.5; focus lost to body after a choice or Tab; signed-out link had no focus ring | `panelClass` + `dropdown-item`, sign-out after a divider, focus back to the trigger, Escape caught on window | 36px trigger (navbar) |
| agent-compare | Title could not be read when truncated | `title`, semibold, placeholder 13px | Card per column |
| agent-loading | `primary`-coloured cells | `bg-soft` | Pixel grid and clock: it is the component |
| agent-run-status | Spinner beside a shimmer; green check; coloured marks | No spinner (Sparkles holds still while active), monochrome, red only for failed | Label roll, shimmer |
| agent-timeline | Own rows, 28px, spinner, green checks, Badge for decisions, pill diff chips | Built on agent-row; failed and waiting are words; one mono block for args, command, output, diff; new `labels.waiting` | `rounded-md` file chips; host `action` beside the row |
| approval-question | Chosen option had a mark and a fill; 14px options; hand-made field and two copies of the rows | One row list, the radio or checkbox is the only mark; 13px; `fieldClass`, `IconAction` | Card and footer shape |
| capability-badge | nothing | nothing | 500/600 colour source lives in the selector |
| capability-selector | Glyphs at -500 (under 3:1 on white); ring focus; 16px icons at 14px text | -600 glyphs, `focus-ring`, 13px, 14px icons | Tinted pills with `dark:` (no token for these hues); labels may wrap |
| diff-table | Round buttons; red/green text and solid marks; pill in a cell; shadow and border; no empty state | `Button sm`, 10% row tint with plain ink, quiet marks, `StateMessage` + `labels.empty` | Whole row is the control |
| footer | 14px links with 34px pitch, p-6, links without focus ring | 13px, p-4/p-5, 32px social targets, focus rings | Card, uppercase headings |
| fumadocs-button | Hover used `accent` (near black): ghost turned solid | `bg-hover`; `rounded-lg` | Its own variant API |
| id-badge | 18px target; `backdrop-blur`; 9px icons; "copied" invisible on touch | `hit-area`, `focus-ring`, 12px, mark shows while copied or focused | Overlay covers the end of the text |
| json-view | Top chevron drawn outside the card; 20px targets; "items" not replaceable | Fixed offset, 24px lines, `TextAction`, `labels.items` | Syntax colours (data) |
| language-switcher | Focus not moved in or returned on choice; no arrow keys; `!text-soft` and inline colour | Focus on current, arrows/Home/End, return on choice and Tab, `panelClass`, 16px globe | Trigger pill matches ThemeToggle |
| memory-list | 14px rows, 32px trash button, 2 line sizes | PickerRow anatomy (13 / 11, 44px), `IconAction md`; heading `rowHeadingClass` | Hairline dividers; sentence wraps |
| model-card | Dimmed empty description; `badge-warning` spans; `rounded`/`rounded-sm`; 11px glyphs | `Badge`, full ink, semibold name with `title`, 12px | Layout |
| model-entity | Boxed fallback tile; no `title` when truncated | `bg-tile`, `title` | `heading-lg` |
| model-icons | `size` scaled the glyph but kept a 16px box | Passes the size to the icon | -600 colours (commented reason) |
| model-manager-card | p-5, name at inherited size | p-4, 14px semibold name, 13px fields | Layout. The gap beside "Approved" is the demo's content, see Requests |
| model-usage-row | 14px, own two-layout trick, `primary/60` bar | PickerRow anatomy, numbers wrap under a long name | Share bar |
| navbar | Mobile rows 40px/14px and hand-made Sign Up; outside click never closed (the backdrop was trapped in the bar); no Escape | `dropdown-item` rows, `Button`, `useDismissOnOutside`, Escape returns focus, scrolls on short screens | Bar, blur, pill, desktop links and Sign Up |
| provider-icons | Fallback SVG had no name and could shrink | `role="img"` + label, `shrink-0` | White logo tiles; data maps |
| selection-actions | Hand-made round buttons, a spinner, hard-coded easing, motion ignored reduced motion | `Button sm` / `IconAction`, shimmer, `rounded-xl` bar, `--dur`/`--ease` | Anchoring logic; input width; actions scroll at 320px |
| thinking-block | Own header and steps, spinner, pulse dot, green check | Built on agent-row; selected step is the line, not a fill | Streaming caret; narrow meta stacks |
| tool-call | Own row (36px, 16px marks), spinner, ring box while waiting, strike-through for denied, hand-made buttons | Built on agent-row; Allow/Deny and Retry under the row; words for failed/waiting/denied | Group keeps its card; stagger and auto-fold |

## Behaviour changes to know
- `ToolCall` order is now Allow, Deny (one order everywhere).
- `statusIcon` (also used by AgentJobCard) draws a neutral check and a dot for running, no spinner.

## Tests touched
- `agent-process`: a running title is found by the row's name (shimmer paints the text twice).
- `usage-memory-admin`: forget button `size-8` to `size-7`.
- `study-library-batch4`: ModelUsageRow detail is its own line at every width (was `max-sm:block`).

## Requests
- `site/components/docs/demos.tsx` (ModelManagerCardDemo) and `site/app/(marketing)/showcase/page.tsx`: use `<Badge variant="success" icon={<CheckCircle />}>` for "Approved".
- Docs: mention the new `labels.waiting` (AgentTimeline), `labels.empty` (DiffTable), `labels.items` (JsonView).
- `agent-job-card.tsx` comment says the status line carries "the spinner or check"; it no longer spins.
- AgentJobCard could draw its steps with `agent-row`.
- CHANGELOG `[Unreleased]` entry.

## Unsure
- "Waiting for approval" in `text-warning`; done mark is faint and 12px.
- Disclosure headers ("Thought for 4s", "7 steps") are now full width with the chevron at the far end.
- AgentRunStatus and AgentLoading now differ: one still mark vs. a pixel loader.
- A selected thinking step and a running step both use the left line (solid vs. breathing).
