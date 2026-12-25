# YunUI design rules

Every component follows these. Where one says otherwise, the component is wrong, unless it is listed under "Leave as it is".

## Names
Only these utilities, no other spelling (`styles/yunui.css`, "THE NAMES"):
- Ink: `text-foreground` (read first), `text-soft` (rows, controls), `text-muted-foreground` (notes), `text-faint` (decoration only, never text). Status: `text-success|warning|error|info`.
- Surface: `bg-background`, `bg-card`, `bg-popover`, `bg-muted`, `bg-muted-soft`, `bg-tile`. State: `bg-hover`, `bg-selected`. Status boxes: `border surface-info|success|warning|error`.
- Line: `border-border`, `border-hairline` (dividers inside a surface), `border-edge`.
- `primary` is the one solid action and follows a brand colour. It is not a synonym of foreground.
- No `dark:` colour, hex, `rgba()`, `var(--text-…)`, or opacity steps like `/60` on ink. Contrast: text 4.5:1. Dim an off control with `opacity-50`; do not dim content that must be read.

## Scale
- Control height 24 / 28 / 36 / 44. Rows 32, or 44 with a second line. Default control 36; inside a card, toolbar or list 28.
- Radius `rounded-md` 6 marks, `rounded-lg` 8 small controls and rows, `rounded-xl` 10 controls, `rounded-2xl` 14 cards, panels, dialogs. A box inside a box has the smaller radius.
- Type `text-2xs` 11, `text-xs` 12, `text-ui` 13 (interface text), `text-sm` 14 (reading text, titles in a card), `text-base` 16 section titles. Titles `font-semibold`, controls `font-medium`.
- Icons 12 in fine print, 14 beside 12-13px text and in rows, 16 beside 14px text. Stroke stays default.
- Spacing steps 4, 6, 8, 12, 16, 20, 24. Card padding 16 (dense 12). Things that belong together are closer than things that do not.
- Pointer target at least 24px (`hit-area` when the drawing is smaller).

## Parts (`src/primitives/parts.tsx`)
- Field: `fieldClass`, `fieldBoxClass`, `FieldError`.
- Control: `Button`; `IconAction` (glyph only, needs `label`); `TextAction` (quiet words). Public `IconButton` when a rich tooltip is wanted.
- Row: class `dropdown-item` (menus, lists) or `nav-item`; `active` when chosen, `data-highlighted` for the keyboard. The line at the left is the ONLY mark of a chosen row: no check, no extra fill.
- Overlay: `panelClass`, `dialogClass`, `rowHeadingClass`.
- Disclosure: `disclosureClass` + `Chevron`.
- Empty, loading, error: `StateMessage`. Status labels: `Badge` (with `icon`).
- Choosing: `Picker`, `Segmented`, `Chip`. Pages: `Pagination`.
- A raw `<button>` is right only for something none of these is (a card that is pressable, a calendar day). It then has `type="button"` and `focus-ring` or `focus-ring-inset`.

## Composition
- One solid button per view. The rest are `secondary` or `ghost`.
- No box in a box: inside a card, separate with space or a hairline.
- Borders or shadow, not both: cards have a border, floating things have `shadow-raised`.
- Monochrome. Colour is status, a brand mark or data.
- Text and marks line up: a second line starts under the first, not under the icon; columns of numbers are `tabular-nums` and right aligned.
- Long names truncate with `title`; nothing wraps inside a control; nothing overflows at 320px.

## Motion
- Something moves only because its state changed: 120-200ms with `--dur-*` and `--ease-*`, and never under reduced motion.
- Running = the line breathing or `TextShimmer`. A spinner only where nothing else shows the wait. No other endless animation.

## API
- `size: "sm" | "md" | "lg"`, `tone: "neutral" | "success" | "warning" | "error" | "info"`, `open` / `onOpenChange`, `labels={{…}}`. New names are added beside old ones; an existing prop is never removed or renamed. Every English default can be replaced.

## Leave as it is (the owner tuned these)
The left line and the bar under a tab; sliding highlights (Segmented, Sidebar, NavTabs); rolling digits; StepSlider pixels; the light on the top edge of FeatureCard and BentoCard; the button sheen; streaming text fade and caret; TextShimmer; hand-drawn Mermaid; StatusPill; uppercase `Label` / `text-label`; ModelCard, ModelManagerCard, CapabilitySelector (names and sizes only). When a code comment gives a reason for a look, keep the look.
