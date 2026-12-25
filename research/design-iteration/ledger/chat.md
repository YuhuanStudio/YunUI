# chat group (src/chat, src/content)

New internal file: `src/chat/source-parts.tsx` (source mark, chip classes, URL rules; `siteName`, `getSafeChatHref`, `getSafeChatImage` moved there and still exported from `chat-context-cards`).

| Component | What was wrong | What changed | Left on purpose |
|---|---|---|---|
| ChatComposer | Three hand-made menus and rows; source menu text clipped / 3 lines on a phone; own chip; raw toolbar buttons; 20px radius and shadow; send button had no focus ring; Escape not stopped; highlighted row could be off screen; Tab away left list open | One `MenuRow` (name over up to 2 lines) and one `menuPanelClass`; `TextAction` toolbar; `ChatAttachment` as source chip with `IconAction`; 14px radius, `field-focus-within`, no shadow; `StateMessage` line for empty menus; Escape used up; arrows scroll the list; `mergeLabels` | Send/stop morph, progress ring, `min-h-[68px]`, text menus absolute and as wide as the composer. Menu rows are not `PickerRow`: options here are focusable buttons with their own name |
| ChatAttachment | Hover fill on a box that does nothing; spinner and progress bar together; 16px marks | No hover; spinner only without a figure; 32px minimum height; 14px marks; name has `title` | List component: nothing |
| ContextCards | `rounded-xl` + shadow + divider; own pill (h-24, shadow, hand-drawn svg); 7px badge already gone; raw 28px button; own empty box | 14px card, border only; shared source chip; `TextAction` Include/Exclude; `StateMessage` line; plain count | Icon tile `rounded-lg`, badge tones |
| ChatSources | Own disclosure button, svg chevron, globe-only stack, 36px rows | `TextAction` + `Chevron`; stack of one mark per site (icon, initial, globe); 32px `dropdown-item` rows with site mark, title, domain | `SourceFavicon` public behaviour (globe without icon) |
| StreamingText | Second copy of the disclosure and source list (boxed, mono); hand-drawn 28px action svgs; mono citation chip | Composes `ChatSources`; `IconAction` 24px actions with lucide icons; shared chip | Text fade and caret |
| InlineCitation | A third chip shape (pill, 24px); nothing on touch without `onOpen` | Shared chip; a press opens the preview when there is nowhere to go | Tooltip preview |
| ChatMessage | User bubble almost invisible on cards and tinted pages; 13px user vs 14px reply; round system avatar | Fill plus border, 14px text, 14px radius; one square avatar tile; note variant 14px card; 4px action gap | Role names (replaceable by `name`), inline variant |
| MessageVersions / Editor / EditButton | Own button class; 13px editor text (iOS zoom) | `IconAction`; 16px on phones | `Button` pair |
| ChatMessageList | Raw 32px pill; focus lost on a hiding button | `TextAction` 28px pill; focus moves to the list; reduced motion | Scroll follow (no layout read per token) |
| ChatHeader | Comment claimed a blurred bar | Comment fixed | 54/62px heights (hosts may align a sidebar to them) |
| ChatNudgeBubble | Raw close button; no Escape | `IconAction`; Escape when focus is inside | Arrow, `avoid` polling, tappable text |
| ChatEmptyState | Shadowed tile | No shadow; long text wraps | Neutral defaults already |
| SuggestionList | Filled boxes, full-width cards on a phone | Centred outline pills; follow-ups as quiet lines with an arrow | - |
| GenerationStats | 28px/15px trigger; tooltip unreachable on touch; muted ink on the inverted tooltip (unreadable); `labels.latency` used both as unit and row name | 24px `IconAction`; tap opens; popover surface; `labels.latencyName`; focus ring | Badge chips, live readings |
| CalloutBlock | Each callout announced as alert/status | `role="note"`; margins | Already `Alert` on `surface-*`; "important" stays accent |
| CodeBlock | Tall wrapping header; code not aligned with it; highlight rail clipped by the scrolling `pre`; blinked and re-highlighted on every render | 36px header, `TextAction`s; padding on the `pre`; disclosure + `Chevron`; last result stays while the next is made; effect keyed on line numbers' contents | Shiki themes, fold rules, `InlineCode` |
| ContentImage | Emoji error; shadow and hairline | Icon on `surface-error`; border only; reduced motion | Spinner placeholder |
| ImageLightbox | Five raw buttons; long alt squeezed to half width; Cmd+R / Cmd+- also rotated and zoomed | `IconAction` onDark; alt truncates; modified keys ignored | Black scrim |
| MarkdownRenderer | Whole answer re-parsed per token; task items were flex rows (bold/code became columns); native grey checkbox; table lost column alignment; `.card` hover on table and details | Memoised top-level blocks (whole-text fallback for references, footnotes, raw HTML, repeated headings); checkbox drawn like `Checkbox`; alignment kept; `Kbd` | Heading sizes, link style, chunk fade |
| MathRenderer | Emoji error; style read per formula | Icon, `surface-error`; `var(--error)` | - |
| MermaidDiagram | Own spinner and emoji error box; blinked on theme change; stray vertical scrollbar | `StateMessage` inside one frame; disclosure + `Chevron`; old drawing stays while redrawing | Hand-drawn look and fonts |

## Requests
- `styles/content.css`: diff line colours are `rgba()`; the line-number colour is a 45% mix; `.shiki-wrapper .line` min-height 24px against a 21.7px line.
- `src/primitives/alert.tsx`: body has `opacity-90` (dims text that must be read).
- Site docs / CHANGELOG: `labels.latencyName`; new follow-up and suggestion look.

## Unsure
- Source mark now shows the site's initial where ChatSources showed a globe. One assertion in `chat-context-components` changed for it.
- `chat-batch2` pinned secondary buttons for suggestions; updated to outline / ghost.
- ChatSources rows use `dropdown-item`, so their text is inset 20px under the answer.
- Block splitting: raw HTML or reference links keep the old whole-answer parse.
- A half-streamed mermaid fence still shows the error state until it parses (as before).
- Pictures are from a scratch bundle of these files (Chromium and WebKit, light/dark/true black, 700/390/320), not from the docs site, which I was told not to build.
