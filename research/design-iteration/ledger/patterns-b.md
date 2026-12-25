# patterns-b

| Component | What was wrong | What changed | Left on purpose |
|---|---|---|---|
| MarketingHero | title up to 72px, subtitle 18-20px, endless bouncing chevron, backdrop-blur on facts, gradient ended in /70 ink, chevron with no target or ring | title 36/48/60, subtitle 15-18, still chevron in a 36px target with focus ring, blur and /70 gone | entrance animation, radial wash, pill eyebrow, reassurance chips |
| MediaGallery | actions hover-only (unreachable on touch, invisible to keyboard), scrim buttons with backdrop-blur and scale, preview was mouse-only, three hand-drawn failed/processing blocks, 36px raw toggle buttons, overflow of states in the 64px list thumb | IconAction on a dark chip at the top right (shown on touch, on hover/focus otherwise), preview button (`labels.preview`), StateMessage for processing/failed, mark only in the thumbnail, IconAction toggle, gap 12, one text block for caption and audio | lightbox, audio player, `empty` still renders nothing when not given |
| MediaInspector | two grey boxes, 12px muted headings, tap did not activate a box in Safari, own focus outline | one card, two sections split by a hairline, 14px titles, 11px caption/note, onClick activates, focus-ring | box geometry and highlight linking |
| MediaPageHeader | own copy of PageHeader, 32px title, hand-made error banner, action centred on the block | composes PageHeader and Alert, secondary small button, 13px tabular stats, import no longer through `../index` | useT strings; Empty/Loading/Error states already StateMessage |
| MembershipCard | backdrop-blur, captions at 70%, stats could not wrap, hover motion under reduced motion | same 80% ink mixed into the page (opaque), captions 80%, stats wrap, motion-reduce | the glows, watermark, sweep, chip (tuned upstream look) |
| MetricBar | 14px label and value, 12px dot | 13px label, 12px tabular value, 8px dot, title on long label | bar, host icon |
| NavStateIndicator | nothing | nothing | the line |
| NotificationBell / Item / Panel | raw bell button, no default names, dismiss hidden on touch, 320px panel at 320px screen, ad-hoc loading/empty, 14px rows, `text-primary` count | IconAction (`label` default), 13/12px rows min 44, dismiss visible on touch and hover/focus otherwise, StateMessage, max width, footer hairline, English defaults | rows are rounded hover rows (a popover list), not hairlined |
| OAuthButtons | 40px, scale + shadow on hover, hand-made spinner, a disabled coloured mark still looked on, every button dimmed including the loading one | Button outline, round, 36px, Spinner, off = grayscale + faint, loading one not dimmed, row wraps | round shape, brand marks |
| PageHeader | 32px title, action centred against title + description | heading-lg (24), action level with the title, actions wrap, long titles break | string-typed props |
| PageLayout | nothing | nothing | pt-28 for the fixed navbar |
| ProseArticle / BackLink | back link 14px, no ring, small target, icon 16 | 13px, 14px chevron, 24px min height, focus ring | `dark:prose-invert` (Typography's own inversion) |
| PullQuote | gradient ended in /70 ink, 32px glyph | full muted ink, 24px glyph, tighter spacing | gradient display line |
| QuotaRow | dimmed the whole paused row, 14/12px, 32px field, field kept a stale value after the host changed it, badges inside a truncating `<p>` | 13/11px, min 44 with hairline, muted name when paused, 28px field keyed by value | switch and word |
| RankedList | 14px, border-strength dividers, own empty line | 13/11px, 32 or 44 rows, hairlines, StateMessage line, titles | numbering |
| ReadingProgress | 48px, blur comment, lift + shadow on hover, hidden button still focusable, smooth scroll under reduced motion | 44px, one circle (ring on the edge, no second border), invisible when hidden, motion-reduce, instant scroll when asked, 16px arrow | ring geometry and listener |
| SectionHeading / Eyebrow | subtitle `text-body text-lg` (two sizes), loose title spacing | 15px muted subtitle, title then 12px | heading-xl for marketing bands, mb-16, stagger, pill |
| SectionNav | no sliding highlight, observer rebuilt for every inline `items` | shared sliding pill, observes by ids, title on long label, 11px count | anchor behaviour |
| SessionItem | 12-14px mix, `[&_*]` greyed everything, empty badges and unnamed revoke button without labels, hand-made badges and spinner | own box when alone, plain row inside `RowList`, IconTile 28, Badge, IconAction, Spinner, 13/11px, English defaults | `row` variant keeps the host's type size |
| SettingRow / SettingsGroup | 14px title, border-strength divider, two paddings | 13px title, 12px note directly under, hairline, 44 min, one padding | group card, stack behaviour |
| SettingsShell | 18px icons, no highlight, headings unlike Sidebar's, 32px-offset header vs rows, extra rule between groups | sliding pill, 14px icons, `.nav-section` headings at the row text indent, header aligned, same gaps as Sidebar | phone Select |
| ShortcutSheet | rows spaced but unaligned, 12px headings | 32px rows with hairlines, 11px headings | dialog |
| Sidebar | 18/20px icons, headings indented 14 vs rows 20, raw collapse button, no aria-current, no Escape on the drawer, closed drawer still tabbable | 14px icons, headings and logo on the row indent, IconAction, aria-current, Escape, invisible when off canvas, 28px logo | sliding pill, the line, scroll restore, Image alt now empty since the name is beside it |
| StatCard | four paddings/label/value styles, inline dropped trend and subtext | one surface (16, 12 compact), one label (`text-label`), one value, one note; inline shows trend and note | rolling digits, tones, order per prop |
| StatusIsland | grey cards inside a floating card, 20px corner, Escape taken before menus inside | hairline sections, rounded-2xl popover, 14px title / 13px rows / 11px notes, 32px nav rows, Escape in bubble phase | placement, scrim, swipe |
| StatusPill / Bar | pill as a button is under 24px | hit-area when `asChild` | the look (owner tuned) |
| StreamHealth | label and note sizes mixed, no dividers, `--text-muted` | p-4, hairline 32px rows, 11px source/state/note | state dot colours |
| TokenConfidence | 15px title, medium legend swatch looked like "high" | 14px title, hairline over legend, 11px notes, dotted swatch for medium | band colours, title tooltips |
| TraceTimeline | last axis label wrapped, marker lines through bar names, bar text on translucent fill, "q." stubs, own view switch, no card | right-anchored label, marker heads in a lane with lines behind opaque bars, label hidden under 40px, Segmented, optional `title` and `surface="card"` (plain by default) | roving focus, table view |
| WorkspaceLayout / GroupLabel | 13px description | 12px note | no rules between columns |

## Tests
- Added `session-item.test.tsx` (alone and in `RowList`) and a `surface` case in `trace-timeline.test.tsx`.
- `source-dist-convergence.test.tsx` "code actions" contrast fails; it is CodeBlock, not this group.
- `trace-timeline.test.tsx`: the view switch is now `Segmented` (tabs), so the query is `tab` + mouseDown.
- Related files pass. `agent-parts.test.tsx` has 2 failures in `ai/` code that is not in this group.

## Requests
- Docs: TraceTimeline has new `title` and `surface` props; a list of devices can use `RowList`.
- Adapter (not in this group): the default `useT` returns the key, so `MediaPageHeader` reads "sync", "error", "retry" without a provider.

## Unsure
- Page titles went 32 to 24px; marketing hero top size 72 to 60px.
- Marker position inside a bar is shown by its head above the bar only.
- MembershipCard no longer frosts what is behind it.
- SectionNav `offset` doc says it applies to scrolling; it only affects the spy (unchanged).

## Looked at (temporary harness built from source, Chromium and WebKit; not the site)
- 1200 and 390, light and dark (a sample of the captures opened): MarketingHero, Eyebrow, SectionHeading, PageLayout, ProseArticle/BackLink (without the Typography plugin, so body styles not judged), PullQuote, MediaPageHeader and its three states, MetricBar, StatusPill(Bar), SettingsGroup/SettingRow, SessionItem alone and in RowList, WorkspaceLayout/GroupLabel, SectionNav, NavStateIndicator, ShortcutSheet, ReadingProgress.
- Earlier pass, 800 light and 390 dark only: StatCard, QuotaRow, RankedList, Notification, PageHeader, StreamHealth, TokenConfidence, MediaInspector, TraceTimeline, MediaGallery, OAuthButtons, MembershipCard. 800 light only: Sidebar, SettingsShell, StatusIsland.
- Fixed from looking: ReadingProgress drew two concentric circles.
