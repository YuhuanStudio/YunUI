# Ledger: patterns-a

| Component | What was wrong | What changed | Left on purpose |
|---|---|---|---|
| account-locked-card | Hand-drew AuthShell; 48px round medallion; logo alt repeated the name; `loading` only disabled | Composes AuthShell; 40px IconTile with error tint; Button `loading` | 20px heading (AuthShell's, pinned by test) |
| archive-calendar | Days were full-width 32px-high boxes, no focus ring, hover used `var(--accent)`, `text-caption` mixed with 11px | Days are Calendar's `size-8 rounded-lg`, focus-ring, hover edge + fill; invalid dates filtered before sorting | Border and weight mark a day with an issue (code comment) |
| audio-player | 6px seek target; own buttons; solid 36px play; `play()` rejection unhandled; a broken source said nothing | Shared Slider (24px box, keyboard), IconAction, 28px controls, `labels.error` line, rounded-2xl | Download stays an anchor |
| auth-shell | Brand link had no focus ring; error box was silent to screen readers | focus-ring; `role="alert"`; panel `rounded-2xl` | Other pinned classes; no `.card` |
| avatar-uploader | 17.28px initials; gradient fallback; phone scrim permanently covered the picture; spinner visible only on hover on desktop; no default name; hover ring in primary | Type steps; `bg-tile`; touch shows a corner camera mark; uploading always shows the spinner, disables, `aria-busy`; "Change avatar" | Black scrim under a white glyph |
| background-effects | `var(--text-secondary)` inline; not hidden from AT | `currentColor` + `text-soft`; `aria-hidden` | Dot grid |
| badges | `dark:` amber on the Fellow glyph | `text-warning` | Capability glyph colours; `short` prop unused |
| banner | 13px / px-3 py-2 beside Alert's 14px / p-3; own dismiss button, unnamed without `dismissLabel`; repeated tone table | Alert's frame (p-3, gap-3, 14px, 16px icon), title and description on one baseline, IconAction dismiss top right, "Dismiss" default | neutral is `bg-muted` like Alert |
| blog-card | English "min read"; `flex-grow` on a 2-line clamp could show a third line; info-blue category; 48px hand SVG; unencoded tag URL; `0` rendered for readingTime 0; barrel import | `labels.readingTime`; neutral badge; lucide mark; 16px title, p-4; 24px tags (`blogTagClass`) | Hover image zoom (off under reduced motion) |
| blog-post-header | 20px lede; full-reload `<a>` tags; English "min read"; no locale | 16px lede; adapter Link with shared tag class; `labels`, `locale`; 24px avatar | `heading-xl` article title |
| bounded-message | nothing | nothing | |
| brand-icons | nothing | nothing | Brand colours and names |
| category-filter | A long category could overflow | Chip truncates with title | `mb-8` (hosts rely on the spacing) |
| code-block | Header wrapped, own buttons, chip in chip, error in soft ink | 36px header: language, count, tabs and copy as TextAction; disclosureClass + Chevron; keyword regex hoisted | Lightweight tokenizer; hover line numbers (comment) |
| code-demo | A quote in `prompt` broke the cURL body; a backslash broke the JS string | Escaped both | |
| connected-account-row | Same glyph twice; 36px tile, 8px clock, own unlink button, unnamed without `unlinkLabel` | 32px IconTile, 13/11px; badge dropped when it repeats `icon`; IconAction "Unlink"; inside `RowList` it has no box | `capitalize` on the name |
| cta-section | 48-64px padding, 32px headline, 18px body | 32-40px padding, 24px headline, 14px body | Top wash |
| data-states | TableState card drew a hover shadow and 32px padding; long SectionRow title could push the action | Plain bordered surface, 24px; truncate | StatGrid, DashboardPage: nothing |
| detail-row | `var(--text-primary)` inline; a long label overflowed | `text-foreground`; label truncates at 60% | A caption/value list, not a mark row: baseline layout kept |
| disclosure-card | Own trigger, 10px chevron | disclosureClass + Chevron (down closed, up open); title truncates; no animation under reduced motion | Summary only while closed |
| docs-page-actions | `bg-accent` hover (dark fill, dark text); copied a 404 page; unhandled clipboard failure; timer not cleared | TextAction and its look for the links; `res.ok`; `copyToClipboard` | Links stay anchors |
| error-boundary | Own 64px circle fallback | `StateMessage status="error"` with retry | |
| row-list (new) | Rows had no shared surface | One `rounded-2xl` surface with hairlines; context `useInRowList` tells rows not to draw a box | |
| faq | Three boxes, 24px padding, ring on the open one, no focus type or `aria-controls` | One surface with hairlines; 44px rows, 14px medium; `aria-controls` | Plus turns; `motion-collapse` |
| feature-card | 32px padding; shadow + border + backdrop blur; 18px title | p-5, IconTile 36, 14px title, 13px copy; hover edge instead of shadow | Top light, corner bloom, lift (off under reduced motion) |
| feature-locked-state | Own medallion screen; `.card` dashed box with hover shadow | `StateMessage` with a quiet dashed note | 60vh centring |
| fellows-banner | 40px tile, `btn` class by hand, own focus ring | 32px tile, `Button asChild` sm, focus-ring | Whole card is the link |
| hover-row | 6x4px padding, 6px corner | House row box: min 32px, 13px, rounded-lg | Stays `block`; no left line |
| link-row | Three boxes for three rows; 14/12px; 16px chevron | 20px mark, 13/11px, 44px, 14px chevron; a whole box alone or spaced by the host; `RowList` puts several on one surface | ChevronRight for external links too |

Tests updated: DisclosureCard chevron (turns over, was `-rotate-90`); ConnectedAccountRow tile found by `data-yunui="icon-tile"`; AuthShell panel `rounded-2xl`. New: `row-list.test.tsx`.

## Requests
- `patterns/index.ts`: `export { RowList, useInRowList, type RowListProps } from "./row-list";` (not `rowBoxClass`).
- SettingRow, SessionItem, QuotaRow, RankedList owner (later): `const listed = useInRowList()` and `!listed && rowBoxClass`, both from `./row-list`. Set no border class inside a list, or it overrides the hairline.
- `src/content/code-block.tsx` owner: use `codeHeaderClass` from `../patterns/code-block-header` for the header. In it: language 12px medium soft; count 11px muted; scroll cue `max-sm:hidden`; copy `TextAction` with `hover:bg-selected`; body `px-3 py-2`; fold row `disclosureClass` + `Chevron`, `rounded-none border-t px-3 text-xs`.
- `Alert` owner: Banner copies its current frame (`rounded-xl p-3 gap-3 text-sm`). If Alert changes, change both.
- Site demos and docs: once `RowList` is exported, wrap the LinkRow and ConnectedAccountRow demos in it and document it. The ConnectedAccountRow demo and docs snippet pass the icon again as `badge`.
- Docs props tables may need: `AudioPlayerLabels.error`, `BlogCard.labels`, `BlogPostHeader.labels` / `locale`. `BlogLabels` type is not exported from `patterns/index.ts`.

## Unsure
- Banner is now 14px, following Alert; 13px in both would also fit the scale.
- ErrorBoundary lost its 400px minimum height.
- ConnectedAccountRow hides `badge` only when it is the same element type as `icon` and there is no `avatarUrl`.
- Pictures were taken from a scratchpad bundle of `src` (no build): Chromium light and dark at 800px, WebKit at 320px. Not the docs site, not true black, not 768/1440px.
