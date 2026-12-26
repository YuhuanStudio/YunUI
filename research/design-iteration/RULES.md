# YunUI design rules

Every component follows these. Where one says otherwise, the component is wrong.

## Names
Only these utilities, no other spelling (`styles/yunui.css`, "THE NAMES"):
- Ink: `text-foreground` (read first), `text-soft` (rows, controls), `text-muted-foreground` (notes), `text-faint` (decoration only, never text). Status: `text-success|warning|error|info`.
- Surface: `bg-background`, `bg-card`, `bg-popover`, `bg-muted`, `bg-muted-soft`, `bg-tile`. State: `bg-hover`, `bg-selected`. Status boxes: `border surface-info|success|warning|error`.
- Line: `border-border`, `border-hairline` (dividers inside a surface), `border-edge`.
- `primary` is the one solid action and follows a brand colour. It is not a synonym of foreground.
- No `dark:` colour, hex, `rgba()`, `var(--text-…)`, or opacity steps like `/60` on ink. Contrast: text 4.5:1. Dim an off control with `opacity-50`; do not dim content that must be read.

## Scale
- Control height 24 / 28 / 36 / 44. Rows 32, or 44 with a second line. Default control 36; inside a card, toolbar or list 28.
- **Shape says what a thing is** (owner's choice, 2026-12-25). `rounded-full`: everything pressed or filled in on one line, and the labels beside it (button, input, select, chip, tag, tab, icon action). `rounded-2xl` 18: what holds things (card, panel, dialog, alert, content block) and fields of several lines; a 36px capsule turns on the same 18. `rounded-xl` 12: a row, or a box, inside one of those, and any box under about 64px tall. `rounded-lg` 8: the tile behind an icon (12 above 36px). `rounded-md` 6: marks (checkbox, key, inline code).
- Type `text-2xs` 11, `text-xs` 12, `text-ui` 13 (interface text), `text-sm` 14 (reading text, titles in a card), `text-base` 16 section titles. Titles `font-semibold`, controls `font-medium`.
- Icons 12 in fine print, 14 beside 12-13px text and in rows, 16 beside 14px text. Stroke stays default.
- **No grey square behind an icon.** An icon stands bare: 16px in muted ink beside a title, 14px in a row, level with the first line of text. Only a thing with a picture of its own has a ground: a brand mark, an avatar, a cover. (Owner, 2026-12-26: the tiles are the old look.)
- Spacing steps 4, 6, 8, 12, 16, 20, 24. Card padding 16 (dense 12). Things that belong together are closer than things that do not.
- Pointer target at least 24px (`hit-area` when the drawing is smaller).

## Parts (`src/primitives/parts.tsx`)
- Field: `fieldClass`, `fieldBoxClass`, `FieldError`.
- Control: `Button`; `IconAction` (glyph only, needs `label`); `TextAction` (quiet words). Public `IconButton` when a rich tooltip is wanted.
- Row: class `dropdown-item` (menus, lists) or `nav-item`; `active` when chosen, `data-highlighted` for the keyboard. The line at the left is the ONLY mark of a chosen row: no check, no extra fill.
- Overlay: `panelClass`, `dialogClass`, `rowHeadingClass`.
- Windows (Dialog, Modal, ConfirmModal, Sheet) share `modal/anatomy.tsx`: 16px title level with the close button, words under it, buttons at the right, no lines; scrolled content fades under the title. Cancel is `secondary`. A title is never cut.
- Pinned: the row's own line, thin at rest; it fills out when the row is pointed at and turns to ink when chosen. One mark in three weights; never a rail or a glyph under or beside it (the two layers showed through each other, owner 2026-12-26). The pin button is at the far end, comes with the pointer, and the row's marks move over for it.
- Disclosure: `disclosureClass` + `Chevron`.
- Empty, loading, error: `StateMessage`. Status: `Badge` with a status variant, drawn as a coloured dot (or `icon`) and words in ordinary ink. Never a tinted box behind a status word. Other labels: `Badge` default or outline.
- Choosing: `Picker`, `Segmented`, `Chip`. Pages: `Pagination`.
- A raw `<button>` is right only for something none of these is (a card that is pressable, a calendar day). It then has `type="button"` and `focus-ring` or `focus-ring-inset`.

## Composition
- One solid button per view. The rest are `secondary` or `ghost`.
- No box in a box. **A card is one piece: no line runs through it from edge to edge**, not above a foot, not under a head, not between rows. A head is told by its weight, a foot by its quiet ink, both by space (12 to 16px). Rows that can be pressed have no lines: their fill is a 12px-rounded shape set 4px in from the card, so its corners follow the card's. Only rows of figures or settings that would run together may have a hairline, and it starts at the text and ends before the edge. What scrolls under a fixed head fades (`ScrollFade`); it gets no line. A progress bar is a short capsule inside the padding, never the card's divider. (Owner, 2026-12-26.)
- **The left line is an island, not a notch**: at `--line-x` from the inner edge, clear on all sides. It never touches or covers a border.
- **Think what the thing is before choosing a part.** A capsule, a card or a list is right only where the thing is one. A value in a sentence is words, so it is marked like words (ink, a light ground hugging the text) and nothing moves when it is taken; it does not become a select. Repeating the same glyph or label in every row says nothing: say it once, over them. An action is offered when it makes sense, not before (no "On" beside half a sentence). (Owner, 2026-12-26: "really think, do not apply without a brain".)
- What does not fit is arranged anew, not cut: at most ONE part of a row may end in an ellipsis. Figures, prices and units are never cut; they stand at the right, in columns, and their unit is said once.
- Borders or shadow, not both: cards have a border, floating things have `shadow-raised`.
- Words are in sentence case; no capitals with tracking, in labels, table heads or section names. A figure is a `StatCard`: bare icon and label, number, note; colour only on the number.
- One page colour: every page and its header and footer stand on `bg-background`.
- Monochrome. Colour is status, a brand mark or data.
- Text and marks line up: a second line starts under the first, not under the icon; columns of numbers are `tabular-nums` and right aligned.
- Long names truncate with `title`; nothing wraps inside a control; nothing overflows at 320px.

## Motion
- Something moves only because its state changed: 120-200ms with `--dur-*` and `--ease-*`, and never under reduced motion.
- Running = the line breathing or `TextShimmer`. A spinner only where nothing else shows the wait. No other endless animation.

## API
- `size: "sm" | "md" | "lg"`, `tone: "neutral" | "success" | "warning" | "error" | "info"`, `open` / `onOpenChange`, `labels={{…}}`. New names are added beside old ones; an existing prop is never removed or renamed. Every English default can be replaced.

## Nothing is exempt
Every component is up for renewal (owner, 2026-12-26: "all components have to be updated"). There is no list of things to leave alone; "it was tuned once", an old test or a code comment is no reason to keep a look that breaks these rules.
One thing is identity and stays, renewed but never removed: the short line at the left (and lying down, under a tab).
"Already right" needs a reason that says what the thing is and why this form fits it. "No lines", "is a capsule" or "follows the rules" is no reason.
A picture of something being typed in shows its caret (`screenshot({ caret: "initial" })`; Playwright hides it otherwise). The caret is part of the design: it stands clear of a ground's edge, or well inside it, and is never taller than it.
