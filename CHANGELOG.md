# Changelog

All notable changes to `@yuhuanowo/yunui` are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/); this project
uses [Semantic Versioning](https://semver.org/) (pre-1.0: minor = features,
patch = fixes, anything may change between 0.x releases).

> **Cadence:** we deliberately stay on `0.3.x` for a long run — releases are
> almost always **patch** bumps. A `0.4.0` / `1.0.0` bump needs explicit owner
> sign-off. See [CLAUDE.md](./CLAUDE.md#versioning-policy).

## [Unreleased]

### Fixed

- `ScrollArea` could not be reached by Tab when it scrolls up and down. `Slider`: `aria-label` names the thumb, as `label` does.
- `Navbar` marks the link of the current page for screen readers (`aria-current`), not only with its line.
- The button back to the top is 36 px beside a mouse, 44 under a finger, as other icon buttons are.
- `AgentChat` dropped the `attachments` of a reply. They stand under its text.
- A `ToolCall` that waits for approval always shows all of what is asked, also in a group that wraps it. It cannot be folded.
- `MermaidDiagram`: Safari stopped for up to 0.2 s as a diagram came into view. Each shape is filtered in its own box; the
  drawing is the same to the pixel.
- **`NavTabs`**: the bar of the open tab went out of sight while the tab was pointed at.
- **`CodeBlock`** (both) and `MermaidDiagram` wrote their markup again on every render of the parent, also for the same text. On a page that updates by itself Safari moved the reader each time.
- **`StableHeight`**: Safari jumped as the panels changed. The height is held in the same change that swaps them, and only a scroll by the reader's own hand lets go of it.
- **`Modal`, `Sheet` and `CommandPalette` over a `Dialog`** could not be typed in or scrolled, and a press or Escape in them closed the dialog under them.
- "ResizeObserver loop completed with undelivered notifications" from `ChatMessageList`, `HugWidth`, tabs and sidebars.
- `StepSlider` was a white bar without its squares and knob in the dark theme, on a page that also loads `Steps`.
- `DataTable`: columns with `card: "none"` were drawn on cards. The bar of a selection stays in sight while rows far below are ticked (`--yunui-dt-bar-top`, `--yunui-dt-bar-bg`), and sizes its icons.
- `NavItem` with `href` runs `onClick` too. With `items` and `href` it is a link and a folder at once: the arrow at its end is a button of its own (`foldLabel`).
- `AgentChat`: thinking given as `reasoning` stood 12 px further in than the same given in `parts`.
- `InlineStatus` is 12 px wherever it stands. `CopyButton` holds no room for the words of a failure. The icon of a `FileDropzone` button follows the button's `size`.
- `MediaGallery`: in the grid a sound is ticked as a picture is, by a box that comes with the pointer; its words have the tile's whole width.
- `ChatComposer` folded too late when `meter` held something wide, such as a model menu, and Send stood outside the box. The meter counts for its real width.
- `SettingsShell` on a phone: only the title makes room for the close button, not a search field under it.
- Scrollbars are 4 px, 2 px off the edge and shorter at both ends, so that a rounded corner does not cut into them.
- Z-Image has the mark of its maker, Tongyi-MAI, not Qwen's.

### Added

- **Mentions inside the text** of `ChatComposer`: `mentions` and `onMentionsChange`. A mention is a capsule in the prompt that
  goes as a whole; `value` never holds it. `ChatMessage` and `AgentChat` draw it again in the sent message.
- The `@` menu: groups (`group`, `sourceGroups`), `keywords` that are searched and not shown, `disabledReason`, several words,
  and it opens after Chinese, Japanese and Korean text. `labels.sourcesButton`. Backspace at the very start takes the last source.
- **`VideoPlayer`**, the brother of `AudioPlayer`: captions, speed, picture in picture, full screen and keys.
- `Waveform`: `height`. `ChoiceCard`: `action` and `disabledReason`.
- `Button` `variant="destructive-solid"` and `IconButton` `tone="destructive-solid"`; the button that ends a call wears it.
- **A live conversation** (new entry `@yuhuanowo/yunui/voice`). `AgentOrb` is the agent where there is no text: light over small
  squares, with 13 states that each have several moves, six moments that happen once, a voice from a stream, a player or a
  function, and a `seed` that makes it one agent's own. Every square can be read, lit, coloured and painted; it shows text rows,
  pictures and videos; moves can be your own; `createOrb` draws it without React. `LiveCallShell`, `LiveCaptions`,
  `CallControls` and `CameraPreview` make the screen, the panel or the small capsule round it; the buttons take the size
  of the place they stand in. `callState` and `audioLevel` help.
- `ChatComposer`: `onCall` makes the round button begin a live conversation while there is nothing to send.
- **`AppShell`**: sidebar, floating bar, one scroller, notices and a status bar. `NoticeStack` for states that are still so.
- `Toolbar`: items that give way by `priority`, `truncate`, and a "More" menu for what does not fit.
- `Sidebar`: `content` and `contentPlacement` for a list of your own, `SidebarSection`, `SidebarSelectBar`.
- **`SectionCard`**, **`RecordList`** and `RecordRow`, **`LogViewer`**, **`TraceInspector`**.
- **`GenerationWorkspace`** and **`ResultStage`** for pages that make something; `MediaGallery`: results that are text, `activeId`.
- **`PageTurn`**, **`FigureGrid`**. `Alert`, `StateMessage`, `EmptyState`, `PageErrorState` and `Banner`: `details` for the raw
  error, folded away and with a copy button.
- **Messages to translate.** A string a host has not translated shows in English without a word. `missingMessages(messages)` and `yunuiMessages` from `@yuhuanowo/yunui/adapters` find them in a test, `npx yunui messages zh-TW.json --strict` on the command line; `npx yunui messages` prints all of them.
- `PageHeader`: `actions` may be a list (`PageHeaderAction`): buttons where there is room, the `primary` ones and a "More" menu where there is not.
- `Button` and `IconButton`: `disabledReason` keeps a button that is off in the Tab order and says why. `IconButton`: `badge`, `badgeLabel`.
- `DataTable`: headings between rows (`divider`), cells edited in place (`column.edit`), `rowHeight` by the table's width, one set of widths for several tables (`columnGroup`), `bulkBar="none"` for a bar of your own. `DataTableAction` is exported.
- `ActionBar`: `selection` for the count, "Select all" and "Clear".
- `Tree`: `actions` on a node, for buttons at the end of its row that are not the row.
- `ImagePreview`: a picture in a box of one height, with a checkered ground, a remove button and a press that opens it.
- `ImageLightbox` and `AudioPlayer`: `actions` as a list of `MediaAction`; `ImageLightbox`: `downloadName`.
- `SectionNav`: `hrefFor` and `onNavigate` for a router that lives in the hash, `level` for sections within sections.
- `Picker` and `ModelMultiSelect`: `onChange` also says what changed (`PickerChange`), so that two equal values can be told apart.
- `ToolCallGroup`: `round` and `usage`. `MermaidDiagram`: `label`. `ModelEntity`: `truncate="id"`.
- `StatusPill`: `surface="floating"` over content, `toneValue`. `StatusIndicator`: `info`. `StatCard`: `unit`, `wrapSubtext={2}` and any attribute on its root. `Figure`: `hint`. `LiveBar`: `legend`. `BoundedText`: `expandable`. `CustomSelect`: `size`. `CollapsibleTrigger`: `variant="line"`. `EmptyState`: `size="line"`. `formatBytes`, `formatDuration`: `digits`.

## [0.3.0] - 2026-12-28

### Upgrading from 0.2.21

The look is new throughout, so go through your screens once. No import path changed. What to check, most likely first:

1. **Heights and corners.** Buttons, fields and tabs are capsules and smaller (`md` is 36 px, was 43); cards turn on 18 px. `rounded-xl` / `2xl` / `3xl` in your own markup are now 12 / 18 / 24 px.
2. **Rows.** Rows of sidebars and menus are in full ink, their headings quiet with a line. The chosen row has the line at its left and no check mark. If you had dimmed rows or drawn separators yourself, take that out.
3. **Hover.** A `TableRow`, a `DataTable` row and a `.card` that cannot be pressed no longer answer the pointer. `interactive` on the row, or `card-interactive`, brings it back.
4. **Class names that are gone** are listed under Removed. Search your code for them.
5. **Tests.** `SegmentedSelect` is a tab list, model menus have `role="option"`, `IDBadge` holds its text twice, and `Steps` have no numbers. A change of theme has no transition to wait for. The menus of `ChatComposer` are fetched, so a test that opens one right after `render` has to await it.
6. **Page scrolling.** The stylesheet no longer sets `scroll-behavior: smooth`. Add it to your own CSS if you want it.
7. **Icons.** The default `iconBasePath` follows the new version. If you serve them yourself, run `npx yunui icons public/icons` again: some files are new and some changed under the same name.
8. **Vite and Rolldown.** Every component is a chunk of its own. A build that groups vendor code by importer can end up with a hundred small files per page; group what every page loads anyway: `codeSplitting: { groups: [{ test: /node_modules/, tags: ["$initial"] }] }`. Next.js needs nothing.
9. **`rehype-katex`** is no longer a peer dependency; remove it if nothing else of yours uses it.

### Changed

- `ChatComposer` and `AgentChat` fetch their menus, effort slider, connector panel and plan when they are used: about 13 to 16 KB less (gzip) on a chat page's first load.
- Fields, switches, checkboxes and radios answer the pointer quietly: a border one step up, or a soft halo.
- Only what can be pressed answers the pointer: a `TableRow` with a handler (or `interactive`), a `DataTable` row that can be opened, chosen or has a menu, and a `.card` that is a link or a button (or `card-interactive`).
- `TraceTimeline` fits its column; an inline `EmptyState` reads up to 28rem; chart colour 3 has 3:1 on white.
- **Groups of rows are told apart at rest.** In `Sidebar`, `SettingsShell`, menus, `Select`, pickers, `CommandPalette` and `ConversationList` a heading is small and quiet with a line to the edge, and the rows are in full ink. `DropdownMenuSeparator` and `SelectSeparator` draw a line again; next to a heading they draw none. A row's icon is a step quieter until the row is pointed at, reached with the keyboard or chosen; a row or icon with a `text-*` colour keeps it. In your own markup: `row-heading`, `row-rule`, and `row-glyph` on a box you put around an icon.
- Opening a menu, `Select` or `Dialog` over a very large page is a little quicker: the page behind keeps its position.
- `ConfirmModal` `warning` (the default) shows a warning triangle, as `Alert` does, not the arrows of a refresh; `icon` replaces it.
- `ToolCallGroup` `duration` takes a node, for a coloured `+9 −1`.
- `AgentPlan`: "Run plan" and "Edit" stand under the steps while it is proposed. `DiffTable` writes its rows as "Remove …" and "Add …"; name a column to keep the table. `ConnectRequest` says how many more wait in words. In `ApprovalQuestion` the "Other" row is itself the field.
- `NavTabs` and `TabsTrigger` call `onClose` first and choose the neighbour after it; return `false`, or a promise of `false`, to keep the tab ("save first?").
- `CalloutBlock` has no box: a line in the kind's colour stands beside it. It is no longer an `Alert`; style it through `data-yunui="callout"`.
- `Alert` and `Banner` have one quiet ground and no border; only the glyph is coloured, and an error keeps a faint tint. `kindLabel` is what a screen reader hears first.
- `IDBadge` is plain text that copies when pressed, without a pill. An id over 24 characters is cut in the middle and stands more than once in the DOM: query the button, not the text. `GenerationStats` shows the model that way.
- Several `StatusPill`s in a `StatusPillBar` are a line of readings; one alone keeps its pill. A neutral one there has a dot only with `dot`.
- `ArchiveCalendar` rings today only (`today`, or `null` for none). `DisclosureCard`s next to each other join into one card.
- `MediaGallery` marks a chosen picture by its checkbox only. `ConnectedAccountRow` has muted glyphs, and "Disconnect" level with the name.
- `DatePicker` writes a range in figures on two lines where the field is narrow. A `Field`'s count shows on focus or near its limit.
- **Looks that differ after this update.** Lines that ran across a card from edge to edge are gone (`.card-footer`, `ModelCard`, `ArtifactCard`, `AgentJobCard`), and so is the grey tile behind an icon. `.card-footer` also lost the 16 px above it.
- `Table`: no lines by default (`lines` draws them, inset), a hover fill set 4 px in with round corners, 4 px of padding round the table, and a footer told by weight. A border class on a `TableRow` no longer draws.
- A pinned `NavItem` or row is marked by its own line in three weights; the separate rail is gone.
- `ArtifactCard` changes: a row per file with its counts, `maxFiles`, `tag`, `onOpen`. `AgentJobCard`, `ModelCard` and the model picker are redrawn.
- A user's name and time in `ChatMessage` stand above the bubble. The assistant's avatar is level with the name.
- `FileDropzone` checks dropped files against `accept`; it took any file before. `onReject` tells which were refused.
- In `AgentChat` a user's name shows only when the thread has more than one author, markers that happen together share one line, and the way back to the latest message is a round arrow with a count.
- `NavTabs` and `Tabs` bring the chosen tab into view and fade where the row is cut.
- Calendars start the week on the locale's day where Intl gives it (Sunday for `en-US` and `zh-TW`), and write the month heading and weekday initials in the page's language.
- `SettingRow` decides from its control whether to stack: switches and buttons stay at the right.
- `AnimatedNumber` groups thousands.
- `QuotaRow` has a Pause / Resume button where it had a switch.
- `SessionItem` and `ConnectedAccountRow` say "Sign out" and "Disconnect" in words. In a narrow row the button moves to the third line and the address stays on one line. The current session shows its badge instead of the time.
- A running row that is not the chosen one has a grey line (`NavItem`, `SessionItem`).
- `MembershipCard` is a graphite card in every theme, with no chip unless asked.
- `BarChart` lays up to twelve categories down as rows where their names would not fit, by CSS container width.
- `DonutChart` slices without a tone use the accent and then neutrals. Charts of values that are never negative start at 0.
- `MetricBar` has no dot. A failed `MediaGallery` tile shows the reason, Retry and Delete, never Download.
- The stylesheet no longer sets `html { scroll-behavior: smooth }`: how a page scrolls is the host's choice. To keep it, add `html { scroll-behavior: smooth; }` to your own CSS.
- Text shimmer and skeleton animate by `transform` only, so a waiting screen no longer repaints 60 times a second. A colour emoji in a shimmering label stays in colour.
- True black dims `white` utilities class by class. A translucent or hover-only white utility is no longer painted solid.
- Under reduced motion only movement and fading keep a transition: a theme switch on a large page went from seconds to under 100 ms. `transitionend` no longer fires there for colour changes.
- Section links (`SectionNav`, `MarketingHero`) ask for smooth scrolling themselves.
- The public entries no longer carry `"use client"` (their modules do), with a second copy for webpack: a Next server component importing one component from the root now sends only that one with Turbopack.
- **A change of theme, brand or accent is direct**: no colour fades from one to the other, whoever makes the change (`applyTheme`, next-themes, a class of the host), and `runViewTransition(…, "theme")` no longer cross-fades the page. On a large page it is painted about four times sooner. Hover and press keep their transitions. You can take `disableTransitionOnChange` off next-themes' `ThemeProvider`: it is no longer needed, and it restyles the whole page on every load.
- A shut `Select` is its button, its words and the native select (8 components, 46 before); the list is built when it opens.
- **A long chat is light.** `AgentChat` opens at its end and keeps far messages as their words: find in page, selection, copy and print still reach all of them, and each is drawn in full as you come near. A thousand messages open in about 0.3 s instead of 1.9 on a slow machine and stay near 3,500 elements instead of 32,000. A server-rendered thread is a quarter of the size and hydrates about ten times faster.
- In `AgentChat` a streamed word goes to the one answer that writes it, and a keystroke leaves the transcript alone. While words stream or the reader types, inline renderers and actions of the other rows are brought up to date at the next pause, press or focus. Buttons of far messages are not in the page until the message is near, and the browser skips runs of messages out of sight, so scrolling a long thread costs less than half.
- **Vertical `Steps` are drawn as lengths of a line** instead of numbered circles and a connector.
- Tables whose rows are written inline update faster: unchanged shut menus, plain cells and badges are not redrawn. `Tooltip` builds its machinery when someone comes to it. `MediaGallery` skips tiles out of sight. The first `CodeBlock` in a language no longer freezes the page while its grammar compiles: only the rules the code uses are compiled, in short turns, one block after another.
- **Round shapes (what looks different after upgrading).** Buttons, fields, chips, tabs and other one-line controls and labels are capsules; cards, panels, dialogs and textareas turn on 18 px, rows and boxes inside them on 12 px. `rounded-xl` / `2xl` / `3xl` are now 12 / 18 / 24 px, including in your own markup.
- A `Badge` status variant is a coloured dot and ordinary words, with no tinted box.
- No capitals with tracking: table heads, `Label`, `.text-label` and section names are sentence case. `TableHead` `uppercase` is now off by default.
- `StatCard` has one layout (icon and label, number, note) and `tone` colours only the number. `inline` and `valueFirst` are still accepted and have no effect.
- Pages, headers and footers stand on one page colour.
- **Smaller, tighter sizes.** `Card` pads 16 px (was 20) with a 14 px title (was 16); page titles are 24 px (were 32); `MarketingHero` titles top out at 60 px (were 72). Tables, rows, menus and notes use 13 / 11 px text, and many controls are 28 or 36 px. Check screens that depend on the old heights.
- A chosen row is marked by the line at its left and nothing else: check marks are gone from `DropdownMenuCheckboxItem`, `DropdownMenuRadioItem`, `ModelSelect`, `ModelMultiSelect`, the `ChatComposer` menus and other lists.
- `SegmentedSelect` without `wrap` or `fill` is now a tray and a **tab list** (`role="tab"`, `aria-selected`), not a group of pressed buttons. Tests that query it by button need updating.
- Wrappers keep their names and props and now draw the shared component: `CustomSelect`, `ModelSelect`, `ModelMultiSelect` (`Picker`; `Combobox` draws its rows), `SegmentedSelect`, `SegmentedMultiSelect`, `SegmentedTray` (`Segmented`), `BlogPagination`, `SimplePagination` (`Pagination`), `EmptyState`, `PageLoadingState`, `PageErrorState`, `PageEmptyState`, `PageLoader`, `TableState` (`StateMessage`).
- `useT` without a provider returns built-in English, not the key. A host's own `useT` is unchanged.
- Dialogs, sheets, modals and the command palette share one header, footer and scrim. The toolbar, bento cards, feature cards and dialogs no longer blur what is behind them.
- Charts share one tooltip, legend, track and empty state.
- `ShinyButton` is 44 px tall (was 48), the `lg` button. `MemoryGroup` labels are `h3`.
- `Button` is smaller at every size: `md` 36 px tall (was 43), `sm` 28 (was 34), `lg` 44 (was 52), `icon` 36 (was 40), with less side padding and smaller corners. `ghost` keeps a transparent border, so it is as tall as the button beside it.
- `AgentTimeline`, `ToolCall`, `ThinkingBlock` and `AgentJobCard` share one row: 32 px, a 14 px mark, the chevron at the end, the line at the left breathing while it runs (no spinner), and words for failed, waiting and denied. An answered approval folds. Allow is the one solid button, and the order is Allow, Deny everywhere.
- `AgentJobCard`: one line for the title and status, a hairline for progress, compact steps that fold once the job is over (they stayed open).
- `QuizCard` and `MistakeCard` are learning components, moved to `src/ai/learning` (imports are unchanged) and grouped apart in the docs. The radio or checkbox is the only mark of a choice, and a result is an icon and text. The labels no longer add a full-width colon.
- `ChatEmptyState` is YunUI's centred `EmptyState`, and `AgentChat` draws its `empty` object with it. Its suggestions are centred outline pills; the follow-ups of `StreamingText` are quiet lines with an arrow. `ChatEmptyState` takes `disabled`; `EmptyState` `title` and `description` take nodes.
- `StepSlider` fills with the foreground colour, like `Slider`; the brand colour is opt-in with `data-accent-source="brand"`.
- `ChatNudgeBubble` is opaque, like every other YunUI panel.
- `ModelSelect` / `ModelMultiSelect`: from 100 models on, only the rows near the viewport are in the document. Looks, keyboard, selection and shorter lists are unchanged.
- **Formulas, code colouring and the HTML parser are fetched when an answer needs them.** `MarkdownRenderer` alone was 280 KB gzip, with two versions of KaTeX in it, and is 107 KB. The server still renders formulas and HTML. The peer dependency `rehype-katex` is no longer needed. In a page rendered only in the browser, the first formula or HTML tag shows its source for a moment.
- **Pages download only the components they use.** Each source module is now a chunk of its own (the core barrel is one file per component), so Next.js no longer loads every select, menu and chart for a page that shows one button: 45 to 60 KB less JavaScript (gzipped) on each page of Yunxin. Built files are also marked so that other bundlers drop unused components: `import { Button }` went from 68 KB to 10 KB with its dependencies. No import path, export or type changed.
- **Colour themes reach the components.** With a brand set, buttons, links, active rows and tabs follow it, and the neutral palettes tint the greys. A brand's solid fill in light mode is now its 500 step.
- Rows that carry the line at the left (`.dropdown-item`, `.nav-item`, `Picker`, `Sidebar`, menus) have the same 14 px at both ends, set by `--row-x`. They had 20 px at the left and 8 to 12 at the right.
- The source and command menus of `ChatComposer` are at most 28 rem wide, with the description beside the name where it fits.
- `ConfirmModal`: `danger` and `warning` open with the focus on Cancel, so a second Enter destroys nothing. `info` and `success` open on the confirm button.
- `ErrorBoundary` never shows the error's own message. `labels.message` may be `(error) => string` for a host that wants it.
- Deprecated, since they never had an effect: `SelectScrollUpButton`, `SelectScrollDownButton`, and `solid` and `surface` in `applyTheme()`.
- `Picker` chips fold into "+N" by the field's width.
- `Tag`, `Banner`, `FAQ` and `StackedProgress` are now built on `Badge`, `Alert`, `Accordion` and `SegmentedBar`. Names, props and looks are unchanged; `FAQ` questions are headings and answer to the arrow keys.
- `AccountMenu` shows initials when there is no picture. `ModelUsageRow` writes short token counts ("128K"). `ThemeToggle` names its themes Light, Dark, Black and System, and `variant` no longer changes its look.
- Deprecated: `HoverRow` (use `ListItem`) and `useAnchoredPosition` (use `FloatingPanel`).
- `ApprovalQuestion`: a single choice goes on to the next question by itself (never the last), and buttons that cannot be used are not drawn.
- One set of words and marks for agent states: "Failed" and "Denied" in place of "Error" and "Rejected", "Regenerate" where nothing failed. A row that waits for approval cannot be folded, and the title is the last thing to give way on a phone.
- `AgentAvatar` draws other marks than before for every seed: abstract shapes that read the same upside down, told apart in black alone.
- `AgentPlan` says its progress once, with Stop in the head. `ThinkingBlock` has no sparkle. `GenerationStats` writes a second or more in seconds. A closed `ChatSources` without favicons shows one globe. `MistakeCard`'s button says "Got it". A failed `ChatAttachment` is an ordinary box.
- The model menu in `ChatComposer` is a `Picker`: the trigger's name is "Select a model: …", options are found by `role="option"`, and focus stays in the search field. Tests that focused an option need updating.
- `Toolbar`, `StepSlider` and `ShinyButton` are smaller. `ShinyButton` has `size`.

### Added

- `Conversation` `meta`: a second line in `ConversationList`. `ModelMultiSelect` and `Picker` `allowRepeat`. `ChatSources` `onSelect` and `AgentReply` `onSourceSelect`. `ChatComposer` `keepPickers`: the model, effort and permission pickers work while it is `disabled`.
- `StatusIsland` `motion="morph"`: the card grows out of the pressed capsule, up or down, and moves to the next one (`anchorGroupRef`) without closing.
- `FileDropzone` `variant="button"`: a button that picks files, with the same checks; its words come from `useT("common.fileDropzone")`. `Toolbar` `surface="capsules"`. `SkipLink`.
- `NumberInput` `allowEmpty`. `UnsavedBar` `actions`. `AudioPlayer` `onTimeUpdate` and `ref.seek()`.
- `StatusIndicator` `shape` (`dot`, `ring`, `paused`, `dash`) and `label`. `ModelEntity` `layout="inline"`. `StatCard` `wrapSubtext`. `MetricBar` `valueWidth`. `TraceTimeline` `minWidth`.
- `DataTable`: columns with `width: "content"` and `hideBelow`, `rowProps`, `rowHeight`, and `null` rows as empty slots.
- `formatDuration(ms, locale)`, and `formatBytes(…, { base: 1024 })`. `GenerationStats` writes a minute or more as "2m 5s".
- About 350 more brand pictures (model makers from Hugging Face, providers from models.dev, everyday services), with YuhuanStudio, Yunshu and Yunxin among them. `getProviderIconOptions({ all: true })` lists all. They come from the CDN once this version is released; `npx yunui icons` copies them before that.
- `SettingsShell`: `closePosition="corner"` and `sidebarFrom`. `CalloutBlock` from the root entry, without the markdown renderer.
- `ContextMenu` at a place the host says: `open`, `at` and `onOpenChange`, without children. It keeps what is selected in the page (Safari let go of it), and `contentProps` reaches its panel: `data-*`, `onCloseAutoFocus`. `SplitHandle` alone. `CommandOutput`: `follow` and `onFollowChange`.
- `ChatMarker`: `kind="note"` and `tone="error"`. `NavItem`: rows of `items` take `title` and `data-*`, and `itemsFooter` folds with them.
- `useSkipOffscreen(…, { once: true })` for lists that scroll fast or change all the time. `holdTransitions()`, for a theme set elsewhere than on `<html>`.
- `Tree` and `moveTreeNodes`: files and folders with branches, chosen, renamed, dragged with motion, moved by keys, loaded late.
- `SplitPanes` / `SplitPane`, and `resizable` on `WorkspaceLayout`. `ContextMenu`, which `DataTable` rows with `rowMenu` open on a right press or a held finger. `HoverCard`, and `container` on `PopoverContent`.
- Folding `items` in `Sidebar` and `NavItem`. Horizontal, pressable `Steps` with failed and optional states.
- `ArtifactPanel`: what was made, beside the thread, with its versions, source, copy and download. `ArtifactCard`: `active` and `review` (each change accepted or rejected). `CommandOutput`, and `ToolCall` `outputContent`.
- Tables in replies can be copied and downloaded as CSV (`tableActions={false}` turns it off). `ConversationList`: `exportConversation` and `exportFormats`.
- `useSkipOffscreen(ref, parts?)`: on a long page only what is near the screen costs style, layout and animation. A change of theme on 11,000 elements went from 165 to about 30 ms.
- `ArtifactChange.status` (`added`, `deleted`, `renamed`): the mark at the start of a changed file's row, which stands for its `tag` where the card is narrow.
- `AgentAvatarGroup` (`/ai`): a group of agents as one mark, drawn by how many there are: two to nine share the nine squares, more grow a denser field, a `lead` is drawn whole and wears the others as a badge. `AgentAvatar` `progress`, `AgentHandoff` and `AgentActivity` speak in the same squares.
- `AgentAvatar` `tone="color"` has clearer colours; yellow and green were muddy.
- `YunUIProvider` `shadowRoots`: the shadow roots that hold YunUI components, so that `reducedMotion` stills their CSS too.
- `useT("common.status")` with `info`, `success`, `warning`, `error`, `accent`, `neutral`, `loading` and `dismiss`: the kind an `Alert` or `Banner` says to screen readers, its dismiss button, and a bare `Spinner`, translated once for the app. English stands in for a key you do not have.
- `AutomationSentence` can be written: `rules` (each with `prompt`, `missing`) or `suggest` offer the next words in faint ink and Tab takes them where they stand; `complete` decides when it can be switched on. Its values are words on a light ground, a time too. Editing in place needs Firefox 136 or later.
- `RecommendationCard` (`/ai`): what the agent suggests, why and how sure it is, with the other options under it.
- `ChatComposer`: a tooltip on the send button, `description` on a tool, `addItems` for the host's own rows in the "+" menu. `ContextMeter` and `ContextBreakdown` without a `limit` show the count alone. `ArtifactCard`: "Show less", and `actions` and `hint` on a file.
- `MediaGallery`: `loadSrc` (a picture is asked for when its tile comes near) and `viewToggle={false}`. `LanguageSwitcher`: `variant="field"` and `size`, as wide and tall as `Picker`.
- `IconButton` `size="lg"` and `Button` `size="icon-lg"`: 44 px. `Picker`: `showDescription` and `tooltip`.
- `Field`: `count="always"`. `SortableList`: `variant="card"` (default) or `plain`.
- `YunUIProvider` `reducedMotion`: the app's own "less motion" setting stills YunUI's movement, by scripts and by CSS.
- Icons for Modal, OVHcloud, Neon, Hostinger, Helicone, Requesty and Thinking Machines.
- `DataTable` and `TagList` (`/patterns`): sorting, choosing rows with a bar of `bulkActions`, filters, columns to resize, pin and hide, pending and failed cells, `activeRow`, and a form for phones (`card`, `cardCell`).
- `CopyButton`, `CopyField` (long keys cut in the middle, `secret`, `showOnce`), `useCopy`, `copyToClipboard`; `DetailRow` `copyValue`.
- `await confirm()` with one `<ConfirmHost />`. `ActionBar` and `UnsavedBar` (`/patterns`) with saving and failed states and a leave `guard`.
- `RelativeTime`, `formatRelativeTime`, `formatDate`, `formatDateTime`, `formatShortDate`, `formatLongDate`, `formatBytes`.
- `Input`: `prefix`, `unit`, `suffix`, `clearable`. `Textarea`: `autoGrow`, `maxRows`. `NumberInput`: `unit`, `size`, `scrub`, `steppers`. `Picker`: `validate` and `split` for typed tags.
- `JsonInput`: says the line and the reason of an error, lays the text out, and shows what the host's `validate` finds.
- `Field` (label, hint, error, count), `SortableList` and `useReorder`, `Inspector`, `DatePicker` `mode="range"`, `presets` and `withTime`. New; details of their look may still change.
- `FileDropzone`: `maxSize`, `maxFiles`, `paste` and a list of uploads (`items`, `onRetry`, `onRemove`). `Waveform` and `audioPeaks`; `AudioPlayer` `peaks` and `waveform`.
- `NavTabs` and `TabsTrigger`: `onClose` for tabs that can be closed. `Pager` (steps with dots or autoplay), `InsightCards`.
- `DropdownMenuSearch`, and `DropdownMenuRadioGroup` with a `defaultValue`. `ListItem` `selected`. `Spinner` `size`. `PageHeader` `mark`. `ConnectedAccountRow` `action`. `SessionItem` `actions`.
- `MediaGallery`: choosing several, favourites, groups by date, `itemActions`. `ImageLightbox`: `loadSrc`, `preload`, `download`. `Sidebar`: `collapseMode="rail"`.
- `ConversationList` (`/conversations`): search, groups by day, pin, rename, archive, delete with undo.
- `ChatComposer`: `queue` (messages waiting for the reply to end), `longPaste`, `quote`. `ChatMessageList`: `turnAnchor`, `onReachTop`, `turnNavigation`, `onQuote`, `selectionActions` and a handle; `ChatMessage`: `continued`, `foldLines`.
- `MessageActions`, `ReplyNotice`, `ChatMarker`, `ChatQuote`, `JumpToLatest` (`/chat`), and in `AgentChat` `actionBar`, `notice`, `followUps`, `groupSpeakers`, `foldUserAfter`. New; details of their look may still change.
- `AgentPlan`: a plan proposed, edited, run, stopped and approved (`onRun`, `onItemsChange`, `onApprove`, `onSkip`). `AgentTimeline` and `ApprovalQuestion`: requests that lapsed. `AgentAvatar` `color`.
- `AgentScreen` (`/ai`): what an agent sees on its screen, live or played back. `WorkflowCanvas` (`/workflow`): steps and connections to look at and edit.
- Optional props, today's behaviour by default: `NavItem` `running`, `runningLabel`, `action`; `SettingsShell` `onClose`, `closeLabel`, `footer`; `MediaGallery` `onRetry`; `FeatureLockedState` `action`; `ScrollFade` `axis`; `AnimatedNumber` `prefix`, `fixed`, `group`; `NumberInput` `defaultValue`; `locale` on the calendars; `QuotaRow` limit `unit`, `resumeText`, `resumeLabel`, `pausedText`; `ConnectedAccountRow` `unlinkText`; `NotificationItem` `unreadLabel`; `DetailRow` `labels`.
- One design language across the library, documented in the new `design-language` page: one set of names (`text-foreground` / `soft` / `muted-foreground` / `faint`, `bg-hover`, `bg-selected`, `bg-muted-soft`, `border-hairline`, `border-edge`, `surface-*`, `focus-ring`, `field-focus`), sizes `text-2xs` / `text-ui`, `shadow-raised` / `shadow-overlay`, and four control heights (24 / 28 / 36 / 44). `scripts/check-design.mjs` checks new code against it.
- `Picker`: one control for choosing from a list (one value or several, search, server search and paging, custom values, filters, pins, ghost variant).
- `Segmented`: one on (a sliding tray, or balanced lines with `wrap` / `fill`) or `multiple` (chips).
- `StateMessage`: empty, loading and error, in `line`, `panel`, `section` and `screen` sizes.
- `RowList` (`/patterns`): several `LinkRow`, `ConnectedAccountRow` or `SessionItem` rows on one surface; `useInRowList` for your own rows.
- `AgentPlan` (`/ai`): the agent's to-do list with a status and note per item.
- `AgentReply` / `AgentChat`: `parts` draws a reply in order (text, reasoning, tools, plan, question, artifact, job, node); `messages[].avatar` gives a row its own avatar. Type `AgentReplyPart`.
- `ArtifactCard`: fourteen kinds (`document`, `code`, `web`, `data`, `image` and others; an unknown one falls back to `document`) and `preview`.
- `AgentJobCard`: one line for the title and status, a hairline for progress, compact steps that fold once the job is over.
- `Pagination` works without `totalPages` (previous, "Page n", next) and has `showLabels`.
- New replaceable strings: `labels.waiting` (`AgentTimeline`), `labels.empty` (`DiffTable`), `labels.items` (`JsonView`), `labels.latencyName` (`GenerationStats`), `labels.error` (`AudioPlayer`), `labels.readingTime` (`BlogCard`), `labels` / `locale` (`BlogPostHeader`), `emptyLabel` (`ColumnChart`), `label` (`Spinner`, `BreadcrumbEllipsis`). `TraceTimeline` has `title` and `surface`.
- `ShortcutSheet` (`@yuhuanowo/yunui/patterns`): the keyboard-shortcuts help overlay, a `Dialog` of grouped "what it does" rows with `Kbd` keys. Docs page `patterns/shortcut-sheet` in three locales.
- `ChatAttachmentList`: several `ChatAttachment`s as one labelled, wrapping list (the composer's queued files, a sent message's files).
- `AgentChat` rows: `edit` on a user row (pencil, inline `MessageEditor`, `editingId` / `onEditingChange` for a host-opened editor) and `versions` on any row (the "2 / 3" `MessageVersions` switcher). Exported with `MessageEditButton` from `@yuhuanowo/yunui/chat`. `ChatComposer`: `onFiles` (files pasted into the prompt or dropped on the composer, with a dashed drop hint and `labels.drop`) and `onEditLast` (Up Arrow in an empty prompt). Docs page `chat/message-edit` in three locales.
- `SegmentedTray`: `Segmented` for one value, with `fillOnPhone`. The `--tray-track`, `--tray-selected` and `--tray-selected-ring` tokens are defined in the stylesheet for light, dark and true-black.
- `LiveBar`, `LiveNumber`, `LiveSparkline`, `HugWidth`, `HeldText`, `StableHeight`, `Presence`, `SkeletonSwap` and the live-motion cores they share (`ticker`, `reducedMotion`, `BurstGovernor`, `WidthRatchet`, `Readout`, `BarModel`, `sparkGeometry`): live readings and bars drawn at a readable pace on one shared animation frame, widths that hold steady, and enter / exit built on the system's `motion-enter` / `motion-exit`. `LiveBar` and `LiveSparkline` follow `SegmentedBar` and `Sparkline` (track, tones, stroke).
- `IconTile` is exported from the core entry too, and is one component in both: `size` takes px or `"sm"` / `"md"` (28 / 36 px), with new `shape="circle"`, `bordered` and host attributes. The default look is unchanged.
- `GenerationStats` `variant="inline"` also draws `model`, `inputTokens`, `outputTokens`, `firstTokenMs` and `costUsd`, and honours `formatLatency`.
- `UnitValue`: a figure with a smaller, muted unit after it, on tabular digits.
- `SettingRow` (stacked): the control is capped at 60% of the row from `sm` up and its child may shrink, so a wide input no longer squeezes the title.
- `GenerationStats` `variant="inline"`: the reply's numbers as one muted line split by "·" (in, out, tok/s, TTFT, total, think time), with `estimated`, `waitingLabel`, `formatNumber` and new labels (`in`, `out`, `think`, `seconds`). `live` draws streaming numbers at a readable pace (at most every `LIVE_READING_INTERVAL_MS` = 240 ms, ending on the last reported value) in a box that only grows while live. `details` / `detailsNote` / `detailsLabel` add a focusable tooltip with the exact numbers. The chips variant is unchanged.
- `ChatComposer`: `attach` (a file button), `tools` (switches such as web search, in the "+" menu; a chip while on), `connectors` (MCP servers, with a switch or "Connect" for each), `modes` (how much the assistant may do unasked), `meter` (a slot for the context gauge), `onVoice` with `recording`, and `effort` (a button beside the model that opens a `StepSlider`). On a narrow composer the buttons fold into one menu and the model's name stays whole.
- `ContextMeter`, `ContextBreakdown` and `UsageDialog` (`/ai`): how full the context is, what fills it, and a window with totals, models, plan limits and history, drawn in squares.
- `ConnectRequest`, `CredentialSetup`, `AutomationSentence` and `AgentAvatar` (`/ai`): asking for an account to be connected, entering its keys, a schedule written as one editable sentence, and an abstract mark made from a seed.
- `CodeBlock` (both): `lines` takes code the host has already highlighted, with line numbers and added / removed marks. Earlier lines stay in place while more arrive.
- `ImageLightbox`: `items` pages through images and videos (buttons, arrow keys, "2 of 5"), with `index` / `onIndexChange` and host `actions`.
- `AgentTimeline`: tasks can `wrap` and be `"paused"`; an approval takes `content`, `choice`, `queue` and `keyHints` (number keys answer).
- `ApprovalQuestion`: `pageMarks` to jump between questions, `notes`, and `canSubmitAnytime`.
- `ToolCall` status `"warning"` (done, with something to check) and `AgentJobCard` status `"stopping"`.
- For hosts that had to work around it: `ChatComposer` sends while a reply runs (`sendWhileLoading`), takes a row at the foot of the model menu (`modelFooter`) and lets the host drive its drag state; an `AgentReply` `tools` part takes every control of `AgentTimeline`; `AgentTimeline` tools have warning and waiting states and a duration, and an approval any number of extra answers; `ApprovalQuestion` answers to number keys and has a foot; `AgentPlan` steps wrap; both `CodeBlock`s take `wrap` and `onCopy`; `MessageEditor` can submit on Enter and show a hint; `ImageLightbox` shows a caption; `CredentialField` can be not secret.
- `ArtifactCard`: `changes` draws a change file by file, with counts, old and new line numbers and marked lines.
- `Badge`: `size` and `onRemove`. `Alert`: `actions`, `meta`, `onDismiss` and `titleInline`. `AccordionContent`: `keepMounted` (closed content stays in the page). `SegmentedBar`: `progressbar` and `valueText`. `Progress`: `indicatorClassName`.
- `CapabilityBadge` draws the audio, video, music, 3D and realtime capabilities. `AgentTimeline`: `labels.approved` and `labels.rejected`.
- `ChatAttachment`: `size="lg"` for a larger thumbnail, and `onOpen`. `MessageEditor` and `edit` on a chat row: `onSaveOnly`, "Save" without resending.
- `Picker`: `footer` may be a node, always shown.

### Fixed

- `AgentChat`: the composer and the transcript share both edges with any kind of scrollbar. `ChatHeader` keeps no gap for an empty slot. The words of a streaming answer are not scored as layout shift.
- `StatusIsland` stays until its exit has really ended, delays included. The "Scroll horizontally" hint of a code block is left out where it does not fit.
- Icons: Tencent showed China Telecom's mark; `kwaipilot` and `sparkdesk` named files that are not there; "Intelligent …" was Intel, "Telegram …" China Telecom and "K2 Horizon" Moonshot. `ModelIcon` shows the maker's tile before the provider's.
- The files under `icons/` whose origin was another project are replaced under the same names, and `THIRD_PARTY_NOTICES.md` says where each comes from.
- `Button size="icon"` and `Switch` keep their size in a full row. `ThemeToggle` no longer takes 8 px more than its button. The mark of a one-line toast with an action stands level with its words.
- `Sheet` takes the focus as it opens, and it, `Modal` and `CommandPalette` hear an Escape pressed before that. A hover tip no longer takes the Escape of a popover under it. `Tooltip` opens on the first hover under StrictMode.
- `ArtifactCard` broke on a `status` it does not know; it draws a plain file.
- A change of theme started colour transitions in shadow roots; `YunUIProvider` `shadowRoots` holds them there too.
- `NavItem` with `items` lost its arrow when `chevron` was given. `InspectorRow`: the control goes down to 72 px.
- `AgentAvatarGroup` with `lead` under 44 px read as the leader alone; the members share the squares there. `AgentHandoff` under 28 px is two blocks and an arrow.
- A code block in a streamed reply no longer loses its newest lines for a moment when its colouring arrives late.
- `AgentChat`: a reply that grew while the chat was out of sight took its new height only when the reader came back, and moved under their finger.
- `ChoiceCard`: cards made equally tall by their row have their titles on one line.
- `SettingsGroup`: the heading and its action are on one line of sight. `ApprovalQuestion`: the question marks start on the title's edge.
- `InspectorRow`: the control gives way (128 px down to 80) before the label wraps; `controlClassName` sets it.
- `ArtifactPanel` open from the start no longer covers a phone's page as a sheet; it comes when the reader asks.
- `MermaidDiagram` no longer redraws diagrams out of sight on a change of theme, which froze a long page for half a second.
- Keyboard focus: buttons and navigation rows had a ring too faint to see on white; every control now has the one focus colour. The ring of small, tightly packed controls (icon buttons, segments, tabs, pages, days, chips, ghost buttons) lies on their own shape instead of on their neighbour.
- A code block, table, equation or output is a stop for Tab only while there is something in it to scroll to.
- `ArtifactCard` with `onOpen` is pressed anywhere on its head, not on its words alone.
- `ChatEmptyState`: its words may be 512px wide, so a sentence that fits a wide chat stays on one line.
- `TabsList` never shows a scrollbar: one a few pixels too long had its tabs pressed into the upper half by it.
- What is in a `ChatMessageList`, `ConversationList`, `Sidebar`, `SettingsShell` or `DialogContent` no longer moves when it grows past its height and a scrollbar comes. Hosts whose scrollbars are not YunUI's 6 px set `--yunui-scrollbar` to their width, and `--yunui-scroll: auto` for the system's own bars.
- A date without a time (`"2026-01-15"`) is that day for every reader: `BlogCard`, `BlogPostHeader`, `formatDate`, `formatShortDate`, `formatLongDate` and `formatDateTime` showed the day before to readers in America.
- `ConversationList`, `BlogCard`, `BlogPostHeader` and `Footer` no longer make React draw the page again when the reader's time zone is not the server's.
- `Sidebar`: pressing a row, or Escape, no longer calls `onClose` on a wide screen, where the sidebar is no drawer; an app that collapses it there saw it shut at every press.
- `Sidebar` and `NavItem` show a row's name as a tooltip only while it is cut, not over words that can be read.
- A dialog's title breaks a long name without spaces (a file) instead of running out of the window; `Sheet` and subtitles too.
- A loading `StateMessage` is read as its own words, not as "Loading...". Letters and glyphs in an `IconTile`, a source's mark and `ModelEntity` have a contrast of at least 4.5 on grey grounds.
- `ArtifactCard`: the counts of a file with its own buttons stand in one column with the others.
- Short centred text (`EmptyState`, `ChatEmptyState`, `StateMessage`) no longer leaves one word on its last line.
- A submenu with no room beside its menu takes the menu's place, with a way back, instead of being cut off at a phone's edge. Arrow keys work in a menu inside a shadow root.
- `MediaGallery` leaves selecting mode when the selection props go, and draws label functions whose result changed. Counts in chosen tabs are readable.
- Sidebar: a row just pressed is no longer lit by its hover fill while the chosen row's fill is still sliding to it, and the chosen row's line keeps its full ink under the pointer.
- A `Picker` or menu panel opened inside a dialog takes the typeface and ink of the dialog, not of `<body>`, which an app may leave unset.
- `IDBadge` is easier to read on a chosen row.
- Model and provider icons: a model's own name counts before the path in front of it (`openai/grok-5` is xAI's). `hy3`, `k3`, `devstral`, `voxtral`, `granite`, `nova`, `pangu`, `wan`, `muse`, `inkling`, `sonar`, `solar`, `o3` and others are known; `palmyra` and `intellect` no longer get PaLM's and Intel's. A provider is found with a plan or region after its name (`tencent-token-plan`).
- `DropdownMenu`: a menu opened right after another one no longer closes when the first gives its focus back.
- `ChatMessageList`: the thread can be scrolled with the keyboard, also where nothing in it takes the focus.
- `AgentChat` shows a user's message with the line breaks it was typed with; several lines ran together into one.
- `AgentChat`: rows far from the screen no longer draw again only because the host wrote new handlers. They take them when they come near, are pressed or focused, or when renders pause. In a thread of 1000 messages (4x slowed), typing while a reply streams drops 4 frames instead of 77.
- Opening or closing a `DropdownMenu`, `Select` or `Dialog` no longer styles the whole host page again: 27,000 elements twice on a table of 1000 rows, now about 15.
- On a touch screen, a tap beside an open `DropdownMenu` or `Select` closes it and no longer presses what lies under it.
- "Select all" over many `Checkbox` rows starts no transitions in boxes nobody touches: 512 to 120 ms at the longest for 1000 rows (4x slowed).
- Long transcripts: rows away from the view are no longer laid out or painted.
- Charts: much cheaper updates and hover. `ColumnChart` draws the highest value of each group where there are more columns than pixels to show them; the arrow keys still visit every value.
- `LiveSparkline`, `HugWidth`, `AgentLoading`, `StepSlider` and `FloatingPanel` do less work at rest and while scrolling.
- With a brand chosen, a wrapped `Segmented`, a selected `ChoiceCard` and the line beside a highlighted line of code follow it. Brand colour used as text (today in the calendar, the current step, the step slider's name, the accent `Alert`) takes the readable shade on dark pages.
- `MermaidDiagram` fills its box again when the system asks for less motion: it was drawn small in the corner of a canvas four times too large.
- Agent and tool rows keep the words of a failed, waiting or warning state on a narrow screen, where only a coloured dot was left; the title is cut instead.
- Calendar rings no longer overlap. A long `DetailRow` value can be opened. Cut tables, heatmaps and traces fade at the right edge.
- `CapabilityBadge` shows English, not the key, when a host's messages lack it.
- A raw `.nav-item.active` draws its line.
- Heatmap hover redraws only its readout, and its text colour is read once per distinct fill. Timeline lanes and token text redraw only when they change. Media and blog covers load lazily; the status island measures once a frame.
- `Button asChild` and `asChild` on `Chip` and `ListItem` dropped the child's props (`Button` also its ref).
- `Modal`, `ConfirmModal`: the closing animation cancelled itself, a backdrop press did not reach `onBackdropClick`, Escape closed stacked modals together or closed a modal under an open popover, and `ConfirmModal` ignored `size`.
- `CommandPalette` trapped no focus and reset its cursor on every parent render. `DatePicker` opened on a heading button, so arrow keys did nothing. `Navbar`'s mobile menu did not close on an outside press or Escape.
- `FileDropzone` flickered while dragging over its children and opened the file picker from inner controls. `HoldButton` still fired after being disabled mid-hold, and a host `onBlur` replaced its cancel.
- `Toast` stayed white on dark pages. `Tabs` too long for their row hid the first tabs.
- `AudioPlayer` did not handle a rejected `play()` or a broken source. `CodeDemo` broke its cURL and JavaScript output on a quote or backslash. `DocsPageActions` copied a 404 page. `QuotaRow` kept a stale value after the host changed it.
- `ChatComposer` menus clipped text on phones; `GenerationStats`' tooltip could not be reached on touch; `ImageLightbox` rotated or zoomed on Cmd+R / Cmd+-; `MarkdownRenderer` re-parsed the whole answer on every token and lost table column alignment; `CodeBlock` blinked and highlighted again on every render.
- `TraceTimeline` wrapped its last axis label. `AreaChart`, `MetricChart` and `ColumnChart` clipped end points or edge labels; charts stop their animation frames off screen.
- Hover-only actions (`MediaGallery`, notifications, `IDBadge` copy feedback) are reachable on touch and by keyboard.
- `ChatMessage`: a user's message lines up with the reply column and the composer in a container wider than 820 px. It sat at the container's edge.
- `StreamingText` with `renderContent` showed two carets when the renderer draws its own.
- Provider icons match whole name tokens, as developer icons already do: a provider id that merely contains a known name no longer shows its icon.
- `ChatComposer`: the border and the "Drop files" hint of a file being dragged over it used a class that emitted no CSS.
- Docs: the AgentLoading, ToolCall and ScrollArea pages answered 500.
- `--color-accent-foreground` follows the theme (`--accent-foreground`: white in light, near-black in dark and OLED). It was a fixed `#ffffff`, so in dark the AudioPlayer play button (and `MediaGallery` audio rows) drew a white glyph on a near-white circle, and the accent hovers of the docs button and page actions turned their text white on white.
- Menus and popovers inside a shadow root closed on a press inside themselves.
- Under a brand colour, `Progress`, `Slider`, the line under the current `Navbar` link and the chosen `Segmented` tab stayed in the ink: the brand rule was in the components layer and lost to a utility class on the same element. They now read `--fill-ink`, `--line-ink` and `--brand-ink`.
- `Picker`: `filters` show with a short list too, and a list with pinned rows opens at its top.
- `HoldButton` filled at once under reduced motion. `StableHeight` did not let go when the page itself scrolled. `StatusIsland` left before its exit had ended.
- `Modal`, `ConfirmModal`, `Sheet`: the description and the body read as one paragraph; 12 px stand between them.
- Menus and lists opened inside a `Dialog`, `Sheet` or `ConfirmModal` could not be reached with the keyboard or scrolled with the wheel, and opened under a `ConfirmModal`. `toast.loading` drew no spinner.
- **Hidden characters are written out.** Direction overrides (such as U+202E), zero-width and control characters appear as `[U+202E]` in what `AgentTimeline` asks a person to approve, in `ToolCall` and in both code blocks. Copying still gives the original text.
- `ChatComposer`: a press inside a panel it opened moved the panel, and the press was lost. Panels open beside the button that opens them.
- Escape did not close `Modal`, `Sheet` or `CommandPalette` inside a shadow root. It also did not close a `CommandPalette` that showed results.
- The action of a toast is a capsule, as every other button. A `StatusPill` with `help`, and any `Tooltip`, works without a `TooltipProvider`.
- `--accent-foreground` follows the brand, as `--accent` does.
- The code blocks said "Scroll horizontally" for a line over 72 characters even when it fitted. It is measured now.
- **`MarkdownRenderer` rebuilt every answer on each token** when a host passed `renderLink`, `onCodeEdit`, `urlTransform` or `diagramSize` inline. It keeps its elements now, whatever is passed. An HTML block, a `[^` in code, a repeated heading or a list of link definitions no longer makes the whole answer parse again, and a Mermaid diagram is drawn once its fence is closed.
- A theme change (`applyTheme`, `useYunUITheme`, `ThemeToggle`) no longer runs a colour transition on every element of the page.
- `YunUIProvider` redrew every component below it when `adapters` was written inline.
- Closing a `Modal`, `Sheet` or `CommandPalette` on a touch device scrolled the page back from the top, in sight.
- `CommandPalette` lost its place when the results changed under the cursor.
- White text on brand buttons, and quiet text on filled boxes, now reach 4.5:1 in all twelve theme presets, light and dark.

### Removed

Global classes and keyframes in `styles/yunui.css` that no YunUI component used. A host that wrote these class names itself needs its own copy.

- Animation: `.animate-fade`, `.animate-float`, `.animate-slide`, `.fade-in-up`, `.scale-in`, `.delay-1`–`5`, `.stagger-1`–`6`, `.typewriter-text`, `.typing-cursor`, `.counter-animate`, `.particle`, `.magnetic`, `.underline-animated`, `.badge-pulse`, `.btn-shimmer`, `.yunui-pop-in`.
- Decoration: `.hero-gradient`, `.gradient-card`, `.gradient-card-inner`, `.gradient-text-animated`, `.glow-text`, `.glow-hover`, `.glow-accent`, `.border-glow`, `.grid-pattern`, `.noise-overlay`, `.blur-circle`, `.blur-circle-1` / `-2`, `.pricing-featured`, `.glass-dark`, `.glass-card-enhanced`, `.input-glass`.
- Surfaces, text and states: `.bg-surface`, `.bg-surface-elevated` / `-hover` / `-active`, `.bg-overlay`, `.text-default`, `.text-subtle`, `.text-inverted`, `.hover-surface`, `.hover-surface-strong`, `.divide-hairline`, `.scrollbar-hide`, `.modal-backdrop`, `.modal-content`, `.tab-active`, `.tab-inactive`, `.table-row-hover`, `.toggle-track`, `.toggle-thumb`, `.empty-icon`, the `.syntax-*` colours, and the true-black overrides of `ring-offset-white`, `from-gray-900`, `to-gray-800`.
- `MetricChart` internals: `.yunui-metric-head`, `-empty`, `-key`, `-legend*`, `-tip*`, `-tool*`.
- Keyframes: `blink`, `countUp`, `fadeInScale`, `fadeInUp`, `gradientShift`, `scaleIn`, `slideIn`, `twinkle`, `typewriter-fade-in`, `yunui-sheen`.

## [0.2.21] - 2026-12-22

### From Nook

- `StepSlider`: a few named steps along one scale (effort, quality, detail), chosen by sliding. A round white knob in a sunken track that fills with the brand colour and a field of small flickering squares, livelier the higher it goes, empty at the first step. The knob follows the pointer, is drawn to the stops, stretches with speed, gives at the ends and springs into place; a chosen step sends a wave through the squares, the step's name rolls, and the last step breathes. The value changes on letting go; a cancelled drag changes nothing. Arrow keys, Page Up / Down, Home / End. Under reduced motion it moves without any of this.
- `ChatComposer`: the `/` and `@` menus list the best match first (the whole name, its start, a word in it, any part of it, then a command's description). While a name is being typed the best match is the active one: Enter and Tab take it, and a command typed out in full is sent by Enter.
- `ChatNudgeBubble` `avoid`: a selector for things the bubble must not lie over (a player beside the dock). It rises above them, or steps to their right where there is no room above, drops its arrow while moved, and follows when they appear, move or go.

## [0.2.20] - 2026-12-22

### From Nook

- `Checkbox`, `Switch`: on a touch screen the pressable area reaches 12 px past the control (they are 18 and 16 px tall). The Markdown heading link shows without hover there.
- `FloatingPanel` / `useFloatingPosition`: scrolling a list inside the panel threw it back to the top. Every scroll, the panel's own included, triggered a measure, and the measure lifted the height cap, which resets the scroll offset. The panel's own scroll no longer measures, and a measure keeps the offset. Seen in `ChatComposer`'s model menu and `LanguageSwitcher`.
- `ChatComposer`: a press inside the model menu that leaves focus nowhere (a group label; any option in Safari, which does not focus a clicked button) no longer closes it.
- `FloatingPanel` carries `data-yunui-floating`, so a host surface that closes on an outside press can tell the panel is its own.
- `LanguageSwitcher`, `ModelSelect` / `ModelPicker`: Escape on an open list inside a dialog closes the list, not the dialog with it.
- `Combobox`, `CustomSelect`, `ModelPicker`, `CommandPalette`: a key that belongs to an input method is left to it. Enter to pick a Chinese candidate created or chose an option from the half-typed text.
- `Combobox`: Escape closes an open list wherever focus is (a press on the list's edge takes it off the input) and is used up there, so it does not also close the surface around it.

- `ModelAvatar` / `ModelIcon` / `ProviderAvatar` / `ProviderIcon`: `shrink-0`. Beside a long name in a narrow flex row the tile was squeezed into a tall box and its white background showed above and below the logo.

- `SelectTrigger`: one line — a long value is cut with an ellipsis instead of wrapping into a two-line box (it overflowed the trigger's fixed height); the chevron no longer shrinks.

- `HoldButton`: a button that acts only after being held (pointer, or Space / Enter) for `duration` ms, filling from the left while held; letting go early cancels. For steps that shouldn't happen by a slip — giving up a locked focus, ending early, wiping.

- `FloatingPanel` / `useFloatingPosition` `boundaryRef`: keep a floating panel inside an element's left and right edges as well as the viewport's (a menu in a sheet inset from the screen edge). `ChatComposer`'s model menu stays inside the composer with it; it ran 8 px past the companion sheet on phones.

- `Pressable`: an unstyled `<button>` (focus ring, `type="button"` by default, no look of its own) for controls the app draws itself, so a consumer never needs a raw `<button>` to pass `yunui audit --strict`.
- `@yuhuanowo/yunui/theme` entry: the palette list and `applyTheme` alone, for first-load code that must not pull in the whole barrel.
- Dark mode: `.btn-primary` / `.btn-accent` text under a brand accent uses step 700, so it passes 4.5:1 for every palette (step 500 failed for orange, amber and violet).

### Nook merge: reconciled with 0.2.19 (from Nook)

Where the Nook components and the 0.2.19 design system solved the same problem, the 0.2.19 mechanism stays and the Nook behaviour is ported onto it.

- `Sheet` keeps 0.2.19's CSS-transition floating card (bottom card with grabber on phones, `description`, `footer`) and gains the Nook `className` (merged last; the default panel is `sm:w-[24rem]`, so a wider drawer overrides at that breakpoint: `sm:w-[min(480px,calc(100vw-1.5rem))] sm:max-w-none`) and the panel-focus behaviour (`tabIndex={-1}`, `useFocusTrap(..., "container")`, no outline).
- `EmptyState` `size` is `"default" | "compact" | "inline"`: `compact` (Nook, a left-aligned icon tile) and `inline` (YunDesign, a centred glyph over a tertiary line) coexist.
- `IconButton` has `size`, `tooltip` (0.2.19) and `pressed` (Nook).
- `GenerationStats` is one component: Nook's `model`, `inputTokens`, `outputTokens`, `firstTokenMs`, `costUsd`, `compact`, `formatLatency`, `formatCost`, `tokensPerSecond={null}` plus 0.2.19's `ttftMs`, `cachedTokens`, `promptTokens` and rounded milliseconds. `labels` is the exported `GenerationStatsLabels` (`ttft`, `cached`, `prompt` added). The compact trigger is an `IconButton`.
- `BarChart` follows 0.2.19 (shrink to fit, every n-th label, value axis); the Nook `density="compact"` has no axis gutter and 28 px label slots. New `axis` prop (default `true`): `axis={false}` is the Nook look, per-bar values and no separate axis, for long formatted maxima.
- `SettingRow` follows 0.2.19: `stack` defaults to `true` (it was opt-in in Nook), `divider` added; pass `stack={false}` for a switch that stays beside its label.
- `SegmentedMultiSelect` uses the motion tokens; `MetricBar` keeps the 3% minimum sliver and the primary fill when no `color`, on the `yunui-bar-fill` mechanism; `StatCard` icon tile is `bg-tile` with `yunui-stat-icon`; the `ChatComposer` model menu is a `FloatingPanel` (`align="end"`, portaled) with the Nook model icon in its trigger.
- `MarkdownRenderer` runs `remarkCjkFriendly` (new dependency `remark-cjk-friendly`) and the streaming chunk fade.
- `.btn-ghost` resting colour is darker (light `#63636b`, was `#71717a`; dark `#9a9aa3`, was `#85858e`): the old values were 4.05:1 / 4.07:1 on the fill a ghost carries while the pointer arrives or leaves (an 8% hover fill on a card), which axe caught on the chat demo's state switcher in CI. Hover and press colours are unchanged.
- Nook's `transition-all` / fixed-ms durations in `OAuthButtons`, `PaletteSwatches`, `ToolbarItem` and `StreamingText` actions now use the motion tokens.

### Memory list, remote images (from Nook)

- `MemoryItem` redesigned: the remembered sentence is the primary text, one quiet `text-xs` line under it (`title` · `kind` · `meta`, no pill), and a small ghost forget button (`size-8`, 16px icon) centred on the row, shown on hover/focus for pointer devices and always on touch, danger colour on hover. New `MemoryGroup` (small section label + rows).
- `toast.undo(message, onUndo, { label, duration })`: a message with an Undo action.
- `MarkdownRenderer` `blockRemoteImages` (opt-in): only same-origin, `data:` and `blob:` images load; any other becomes a link showing its host. For text written by a model or taken from a page.
- `ModelManagerCard` `variant="row"`: on phones the control wraps under the text instead of squeezing it.

### Study library rows (from Nook)

- New `MistakeCard` (`/ai`; grades with the same tinted result boxes as `QuizCard`), `ArtifactKindTile` / `ArtifactKindIcon` and `ArtifactCard` `kind` + `variant="row"` (one mark per note / pack / quiz / source).
- `ContextCards`: per-chunk `actions` slot and `showHeader`.
- `SessionItem` `variant="row"` (+ `actionIcon`): a lean line for menus and lists.
- `ModelUsageRow`: on narrow widths the detail drops to a second line instead of truncating.

### Usage, memory and admin rows (from Nook)

- New: `ModelUsageRow` (`/ai`), `MemoryItem` / `MemoryList` (`/ai`), `RankedList` and `QuotaRow` (`/patterns`). English defaults, `labels` / formatter overrides.
- `GenerationStats` file now also exports `formatTokenCount` and `formatCostUsd` (re-exported from `/chat`), so every stat formats tokens and cost the same way.
- `ModelManagerCard` `variant="row"`: one lean line for a long list (icon, name, capability glyphs inline, ids, control at the end).
- `PageEmptyState` / `PageLoadingState` / `PageErrorState` take `compact`; the empty state's icon now sits in a rounded-square tile. `MetricBar` `icon={false}` hides the leading mark.
- `AgentTimeline` task rows show their state as an icon for every state (the word is screen-reader-only); previously only done/failed/cancelled printed a word.

### AgentJobCard, ChatNudgeBubble, ChatEmptyState (from Nook)

- `AgentJobCard` (`/ai`): a background job in a thread: tile + title, one `AgentRunStatus` line, progress bar, `AgentTimeline` task steps (open while running), `onCancel`, and a `result` slot; `compact` for placing it inside an existing row. English default labels, `labels` overrides (also takes the timeline's labels).
- `ChatNudgeBubble` (`/chat`): the assistant speaking up on its own. `variant="bubble"` floats by an `anchor` (element, rect or point) with an arrow, auto-flipping `placement`, `autoDismissMs`, `onReply`/`onDismiss`; `variant="inline"` is the in-thread card (a `ChatMessage` `note`).
- `ChatEmptyState` (`/chat`): avatar, greeting, subtitle and suggestions (`onSuggest`). Suggestions share one `SuggestionList` with `StreamingText` follow-ups, so the two look identical.

### Chat: stats, citations, inline notes (from Nook)

- `GenerationStats`: optional `model`, `inputTokens`, `outputTokens`, `firstTokenMs`, `costUsd`, `formatCost`, more `labels` (`model`, `firstToken`, `cost`, `inputTokens`, `outputTokens`, `details`), `tokensPerSecond={null}` to hide the derived rate, and `compact` (one info button whose tooltip lists every metric).
- `StreamingText`: in `renderContent` mode a resolved `cite`/`sourceId` token is written into the text as a fragment link (`citationHref` / `parseCitationHref`) so `MarkdownRenderer renderLink` can draw an `InlineCitation`; new `errorActions` slot under the error / cancelled message.
- `ChatMessage`: `variant="inline"` (one quiet line, e.g. a local command's result) and `variant="note"` (bordered card with badges + actions, e.g. a nudge).
- `Banner`: `role` prop. `AgentTimeline` approval block: `verb` is optional (the tool name is no longer forced into the UI).

### Sheet opens without a focus ring on its close button (from Nook)

- `useFocusTrap(ref, enabled, initial)` takes `initial: "first" | "container"` (default
  `"first"`, unchanged). `Sheet` now focuses its panel (`tabIndex={-1}`, no outline), so
  screen readers still start inside the drawer and Tab reaches the close button, but a
  mouse-opened drawer no longer shows a ring on ×.

### Sheet: panel `className` (from Nook)

- `Sheet` accepts `className` for its panel, so a host can widen a detail drawer
  (`w-[min(480px,calc(100vw-1.5rem))] max-w-none`); the body still scrolls inside.

### Icon tiles read on every surface (from Nook)

- New `bg-tile` utility: a 7% foreground tint with a hairline. `bg-muted` resolves to the
  same colour as popover / elevated surfaces, so icon tiles inside panels and menus were
  invisible and their icons looked bare. `IconTile`, `EmptyState` (compact),
  `ConnectedAccountRow`, `SessionItem`, `StatCard`, `InlineCitation`, `Notification` and the
  initial-letter `ModelIcon` fallback now use it.

### Brand icons and the icon tile (from Nook)

- `BRAND_ICONS` (patterns): marks for Spotify, Apple Music, YouTube, YouTube Music, SoundCloud, Bandcamp, 網易雲音樂, iCloud, Apple and Google Calendar (Simple Icons, CC0-1.0), plus the sign-in marks from `OAUTH_ICONS`; each has a display name.
- `IconTile` and `BrandTile`: YunUI's rounded-square muted tile for any glyph or brand mark, with the same radius steps as `ProviderIcon` / `ModelIcon` rounded tiles.
- `ConnectedAccountRow`: a provider glyph now sits in the rounded-square tile (it was a ringed circle), and the badge is a small rounded square; avatar photos stay round.
- `ChatComposer` test fix: the model-trigger test used a non-existent `onSubmit` prop.

### Agent chat for a full-height companion (from Nook)
- `ChatComposer` gains `minRows` (a one-line prompt that grows), `sourceChips={false}`
  (the host summarises the selected sources in one control instead of chips) and
  `menuButtons={false}` (no Sources / Commands buttons; `@` and `/` still open the menus).
- `AgentTimeline` tool rows take an `action` (e.g. Undo), drawn beside the row and
  outside its disclosure button; `active` makes the summary row shimmer while the run
  is live (a live reasoning row with no text yet stays visible).
- `StreamingText` gains `revealActions="hover"` (the action row appears on hover or
  focus; always on touch screens) and `extraActions` (host controls at the end of the
  row, e.g. a details tooltip).

### DatePicker (from Nook)
- Added `DatePicker`: a field that looks like `Input` (same height, border,
  radius and focus ring; `size="sm"` for cards and toolbars) and opens the
  `Calendar` in a popover. The value is a `YYYY-MM-DD` string; `min` / `max`
  fade and refuse days outside them, `clearable` adds a ✕, `formatValue`,
  `weekdays`, `formatMonth` and `labels` localise it. Replaces the browser's own
  date input, which ignored the theme.
- `Calendar` gains `disabled(day)`: those days stay visible (faded, struck
  through, `aria-disabled`) but a click or Enter never picks them.
- `Heatmap` gains `readout` (default `true`): `false` drops the line under a
  compact grid for short cards, and each cell then carries its value as a
  tooltip. Compact column labels skip the last two columns, where they ran
  off the right edge.
- `Combobox` pads its field only for the buttons it shows (it always kept
  80 px on the right): a narrow empty field keeps its placeholder readable.

### Agent loading and rendered streaming answers (from Nook)
- Added `AgentLoading` to `/ai`: a pixel-grid loader (`drive`, `dots`, `orbit`)
  with a shimmering label and an elapsed clock, for the wait before an agent's
  first token or a long tool call. Adapted from Beautiful UI's `LoadingState`
  (MIT, pinned commit); the Surfer video variant is left out. The clock counts
  from the host's `startedAt`, and reduced motion keeps the grid still.
- `StreamingText` gains `renderContent`: hand the visible text to your own
  renderer (e.g. `MarkdownRenderer`) while keeping the streaming caret, state
  messages, actions, sources and follow-ups.
- `GenerationStats` gains `formatLatency`, so the latency chip can read `8.8 秒`
  instead of a raw millisecond count.

### Calendar and compact empty states (from Nook)
- Added `Calendar`: a controlled month (or single-week) grid to pick a day and see
  which days have something on them (up to three coloured marks). Previous / next,
  a Today button when away from the current month, roving tabindex with arrows,
  PageUp / PageDown, Home / End and Enter / Space. Every string is replaceable
  through `labels`, `weekdays` and `formatMonth`. `calendarDay` helpers work on
  local `YYYY-MM-DD` dates.
- `BarChart` gains `density="compact"`: bars share the width (no 56 px minimum,
  no horizontal scroll) with smaller labels, for a week of values in a small card.
- `DonutChart` gains `density="compact"`: a tighter legend (smaller text, whole
  percents, no minimum width) for small cards.
- `Slider` gains `size="sm"`: a 4px track and a 12px thumb (with a 28px touch
  target) for media scrubbers and widgets.
- `Heatmap` gains `rowLabels="alternate"` (compact): every other row label is
  printed, for short grids; cells, the readout and screen readers keep every name.
- `Heatmap` compact no longer paints its row labels on an opaque, sticky
  background (it never scrolls sideways): on a tinted or glass card the label
  column showed as a solid strip.
- `EmptyState` gains `size="compact"` (a muted icon tile, left aligned, tight
  spacing) for dashboard tiles and widgets, and `className`.

### Floating controls and visual choices (from Nook)
- Added `Toolbar`: a floating (Navbar surface) or inline group of controls with
  the WAI-ARIA toolbar keyboard pattern — one Tab stop, arrows, Home/End.
- Added `ToolbarItem`: the 36px full-round item for `Toolbar` — icon-only with a
  tooltip, a labelled segment, `pressed`, or the one `emphasis` action. Floating
  toolbars sit at the 44px control height.
- Added `ChoiceCard`: a selectable card for choices judged by their preview
  (backgrounds, themes, fonts); a real toggle button with the SegmentedSelect
  selected outline.
- Added `PaletteSwatches`: the showcase's palette picker as a public radio
  group (arrow keys, foreground ring), for accent/brand choices in apps.
- `IconButton` gains `pressed` (sets `aria-pressed`, holds the hover surface).
- Fixed `BarChart` clipping its category labels at small heights and its
  y-axis maximum colliding with long formatted values; per-bar values replace
  the redundant axis.

## [0.2.19] - 2026-12-04

### Console gap components
- `Button` takes `variant="link"`: a text action with no fill, no padding, `leading-none` and an underline on hover (`.btn-link`); `asChild` works for trigger children.
- `IconButton` takes `size="xs" | "sm" | "md"` (`md`, the default, is the existing padded button; `sm` a 32 px box; `xs` an 11 px glyph with a 24 px hit area) and `tooltip?: boolean` (default `true`; `false` renders the bare button).
- `TableHead` takes `uppercase?: boolean` (default `true`, the uppercase tracked label; `false` gives a normal-case header, `text-xs font-normal`, as in the model comparison tables), including on a sortable header's button.
- New `ListItem` (`src/primitives/list-item.tsx`): a full-width, left-aligned `.dropdown-item` row as a button or `asChild` child, for result lists inside `<li>` / `divide-y`.
- `SelectTrigger` takes `size?: "md" | "sm"` (`md`, the default, is the 40 px trigger; `sm` a 32 px compact trigger).
- New `NavItem` (`src/primitives/nav-item.tsx`): a `.nav-item` sidebar row as a button (action, or disclosure with `expanded` and a `chevron` slot) or a Link (`href`, `active`). Full-width, left-aligned.
- New `.hit-area` CSS utility (`styles/yunui.css`): an invisible `::after` at least 24 × 24 px on both axes, centred on a small control, no layout change. `IconButton size="xs"` uses it.
- New `Chip`: an interactive pressed pill for filters (`pressed`, `aria-pressed`, `asChild`). `Badge` and `Tag` stay static: their tokens and shape are unchanged.
- `Button` takes `size="xs"`: 11px text with a compact line box (`.btn-xs`), for dense surfaces such as an alert capsule; with `variant="link"` it is an xs text action with no padding and the `hit-area` utility.
- `NavItem` takes `depth?: number` (default `0`): the row's nesting level in a tree, indented by one `--nav-indent` token step (0.75 rem) per level on the `.nav-item` left padding.
- `StatusPill` forwards its extra props (`data-*`, `aria-*`, `onClick`, ...) to its root element and takes `asChild`: the single child becomes the root (a `<button>` pill), with the pill classes and content. The default `<li>` rendering is unchanged.

### Floating dropdown panels
- `ModelSelect`, `ModelMultiSelect`, `CustomSelect`, `Combobox`, `ThemeToggle`, `LanguageSwitcher`, `AccountMenu` and the `ChatComposer` model menu now render their panel in a layer of its own: portaled to `document.body`, `position: fixed` to the trigger's rect, so no ancestor's `overflow` (or `transform`) can clip it. Before, the panel sat inside the trigger's DOM and `useAnchoredPosition` could only shift it within the nearest clipping box, so a 24 rem `ModelSelect` inside a 300 px scrolling side panel ran off the window edge. The panel opens below the trigger lined up with its `align` edge, flips above when it does not fit below and there is more room above (and keeps that side while a filter shrinks it), shifts sideways to stay 8 px inside the window, caps its width at the window minus 16 px and its height at the room on the chosen side, follows scroll, resize and size changes, and hides while its trigger is scrolled out of the box that shows it. The natural height is measured without the cap the panel applied last time, so a capped panel does not flicker between capped and uncapped. Because the panel is now the last child of `<body>`, Tab and Shift+Tab hand focus across by hand, with a focus sentinel at each end of the panel for engines whose Tab order skips buttons (WebKit) (Shift+Tab on the first control returns to the trigger, Tab on the last goes to the control after it; `CustomSelect`, which closes on Tab, exits from any control). Not covered: a picker inside a Radix modal `Dialog` (its outside-pointer and scroll lock would treat the portaled panel as outside). Panel classes, radius, border, shadow, width and the `yunui-pop-in` / `motion-pop` animation are unchanged; the focus, keyboard, Escape and `aria-controls` behaviour is unchanged, and a press inside the portaled panel is not an outside press (it joins `useDismissOnOutside` through `extraRefs`).
- New exports `FloatingPanel` and `useFloatingPosition` for hosts with their own dropdowns. A `ModelSelect` panel that was a DOM child of the trigger root is now a child of `<body>`: a host selector that reached it through the root, and the `useAnchoredPosition` return values of these components, no longer apply (`useAnchoredPosition` itself stays exported).

### Console entries
- Icons: `@lobehub/icons-static-avatar` 2.11.0 and `@lobehub/icons-static-svg` 1.106.0, `pnpm icons:sync` applied (50 new provider avatars, 359 slugs). The lobe set has no Hexgrad (Kokoro), Laya / convaiinnovations or OpenJev art; hosts draw a monogram tile for those, never an invented mark.
- Breaking: `ModelCard` moved from `@yuhuanowo/yunui/ai` to `@yuhuanowo/yunui/model-card` (its own entry: only a models page loads it); `ModelEntity`, `CapabilityIcon`, `isKnownCapability`, `IDBadge`, `ModelIcon`, `ModelAvatar`, `getModelIconPath`, `getModelDeveloperId`, `getProviderName` and `getDeveloperIdFromBaseModel` moved from `@yuhuanowo/yunui/ai` to the new `@yuhuanowo/yunui/model` entry (no re-export). Importing any one name from `/ai` loads the whole AI module (~13 KB gzip: cards, thinking block, tool calls); the console's Requests, Models and Playground first loads were 305-315 KB because model names pulled it in. `ProviderIcon`, `ProviderAvatar`, `ModelTypeIcon` and the chat blocks (`ThinkingBlock`, `AgentRunStatus`, `ToolCall`, ...) stay in `/ai`.
- Breaking: `ModelSelect`, `ModelMultiSelect` and their prop / option / filter / label types moved from `@yuhuanowo/yunui/ai` to `@yuhuanowo/yunui/pickers` (no re-export). The pickers are large; a page that only shows model names (`ModelEntity`, `ModelCard`) no longer loads them.
- `@yuhuanowo/yunui/language`: `LanguageSwitcher` as its own entry, so a host that shows it on every page does not load the whole AI entry (the console's shared first load carried ~20 KB gzip of pickers and model blocks for it).

- Fix: the developer icon lookup matches whole name tokens instead of substrings, so `inkling` (and `kling`, `bling`) no longer shows the Ling icon, and `flexai` / `vertexai` no longer show Grok; `Ling`, `ling-1t`, `qwen2.5-7b` and `mistralai` resolve as before, and `Z.ai` / `zero-one` now resolve to their own icons.

### Models (`@yuhuanowo/yunui/ai`)
- `getModelIconPath(developer, ...ids)`: the icon file for a model wherever the library has art (model-family icon first, then the developer's brand tile), `null` when none so the host draws its own tile. `getDeveloperIdFromBaseModel(baseModel)`: maps the Hugging Face model-card `base_model` owners to a developer id, skipping re-hosters (`mlx-community`, `unsloth`). New developer patterns: Z-Image / Tongyi resolve to the Qwen tile, Lance / Depth Anything to ByteDance; `liquidai` and `cloudflare` provider map entries.
- `ModelEntity`: the canonical model name + id + icon block in `row` (28px), `card` (40px) and `header` (52px, `as="h1"`, `eyebrow`) sizes. The id is always a click-to-copy `IDBadge` under the name, never the title; the icon slot has a fixed size from first paint and renders a neutral tile (`fallbackIcon`) when no icon is given, so a row never has an empty slot. `badges` inline after the name, `meta` right-aligned, names truncate in row/card.
- `ModelSelect` keeps its original look. Added on it: a check mark on the selected row, the capability filters behind one funnel button beside the search (a count shows how many are on; no chip row), and a panel that opens below the trigger (it flips above only when it does not fit, see "Floating dropdown panels"). `align` (`start` | `end`) right-aligns the panel to the trigger. `ModelMultiSelect`: the multi-value sibling in the same style (raised trigger with removable chips collapsing into "+N", two-line check-mark rows, a count and clear footer, optional `max` cap, Backspace removes the last chip).

### Core (`@yuhuanowo/yunui`)
- `EmptyValue`: a muted, normal-weight value that states why it is empty (`label`, `why` as tooltip and accessible description) instead of a bare dash in stats, cells and readouts.

### Agent interaction (studied from Arc's public docs and demos; implementation original)
- `ToolCall` / `ToolCallGroup` (`@yuhuanowo/yunui/ai`): one tool call row (mark, plain-words title that shimmers while running, quiet summary and duration, status icon that swaps with a drawn check, input and output a click away with copy and show more, inline Allow / Deny when awaiting a decision, reason and Retry on failure) and a group header ("Using 3 tools" with a shimmer, "Used 4 tools" with the failed count) that opens on a decision, folds 450 ms after the last call finishes unless the person touched it, and staggers its rows in 20 ms apart. Presentational: status, text, durations and handlers are host-owned; a polite live region announces status changes.
- `useStreamReveal` (`@yuhuanowo/yunui/chat`): paces a growing string on a 34 ms frame clock, a few whole words per commit with catch-up, CJK counted per character pair so scripts without spaces are never held; ends (or stops) reveal everything at once.
- `ChatMessageList` follows new content on a soft lerp (instead of jumping a line at a time), releases when the person scrolls up and shows a "Jump to latest" pill (`jumpToLatestLabel`).
- `ThinkingBlock` `doneLabel` (host-computed "Thought for 4 s") replaces the live title with one crossfade; disclosure height follows the spring. `AgentRunStatus` rolls a new activity in from below (old one leaves upward) and shows a host-reported `elapsed`.
- `ChatComposer`: send and stop are one button whose arrow lifts out while the stop square scales in; optional `progress` draws a thin ring around it.
- Tokens: `--ease-spring` (a critically damped spring sampled as `linear()`), `--ease-exit`, `--ease-in-out`, `--dur-spring`, `--dur-roll`, `--dur-settle`; `TextShimmer` settles to solid text when work stops.

### Analytics charts (`@yuhuanowo/yunui/charts`)
- `MetricChart`: the live/recorded metrics line chart. Hairline grid, sparse round ticks, one tooltip listing every series sorted with line keys (values first), end dots ringed in the surface color. Inside a `MetricChartGroup` every chart shares one crosshair time and one drag-to-zoom window (double-click or the reset button restores). Legend hover highlights a series and dims the rest, click isolates, shift-click hides. Optional EMA smoothing with the raw series faint behind, log value axis, min/max band, threshold bands, event markers, expand to a full view. Missing data is a gap: a line is never drawn across a null or a hole wider than `maxGap`. A live chart (`live` + `xDomain`) slides with the clock without a React render per frame and holds still while it is being read.
- `ColumnChart` (thin rounded columns with tooltip, marker lines) and `SparklineTip` (a sparkline with a pointer/keyboard readout).
- `--chart-1..8` categorical tokens (the validated palette, light and dark) plus `--chart-grid/axis/ink/marker/muted/surface`.

### Motion system
- Motion tokens (`--ease-out/standard/in`, `--dur-instant/fast/base/slow`, `--enter-offset`, `--enter-blur`, `--pop-scale`), generated into `tokens.css`; Tailwind's bare `transition-*` utilities now default to `--dur-fast` / `--ease-standard`.
- Every `transition: all` / `transition-all` is gone: explicit properties and tokens throughout; decorative infinite loops (float, gradient shift, twinkle, sheen, shimmer button) are static; entrances are opacity + 6 px + 4 px blur in 200 ms instead of 8-30 px in 300-600 ms.
- Utilities `.motion-enter`, `.motion-exit`, `.motion-pop` (origin-aware), `.motion-collapse` (grid rows), `.motion-press`; Radix popover, menu, select, tooltip and dialog grow from their trigger side and exit on opacity only.
- New `MotionNumber` (per-digit roll with a short blur, tabular, animated width), `useViewTransition()` / `runViewTransition()` (page and theme cross-fades), `useSlidingPill()` (one selection pill that slides; used by `Sidebar` and `NavTabs`).
- Skeleton is a low-contrast linear sweep; `StreamingText` fades new chunks in and has a soft caret; accordion and FAQ animate height through grid rows.
- Reduced motion keeps only a short opacity change.

### Changed
- Sheet: bottom card with grabber and swipe-to-close on phones, inset floating card from `sm`; new `description` and sticky `footer` props; 0.18 s ease-out.
- Popover, Modal, confirm dialogs, DropdownMenu, CustomSelect, Notification panels are opaque; scrims no longer blur.

### Main entry no longer ships Framer Motion
- `Sheet` slides with CSS transitions and keeps the exit transition through a presence flag; `AnimatedNumber` counts up with `requestAnimationFrame` (same props, same `shouldSpring` rule). `MotionDiv` / `MotionSpan` moved to the `@yuhuanowo/yunui/motion` entry. An app that does not use them saves about 39 KB gzip on every route.

### Toast action and CodeBlock defaultExpanded
- Added an action slot to `toast.success/error/info/warning`: a third argument `{ action: { label, onClick }, duration?, id? }` renders one button on the toast (for example Undo). Exported the `ToastAction` and `ToastOptions` types.
- Added `CodeBlock` `defaultExpanded` (content entry): a block longer than 16 lines renders fully on first paint instead of folded behind "Show all". The disclosure remains.

### App density and calm motion
- Added opt-in app density: `data-yunui-density="compact"` on `<html>` or a wrapper applies a compact type scale derived from YunDesign (page title 20/600, section title 14/600, body and table 13/400 at 1.55, label and caption 12, stat value 22/600 tabular). It remaps the Tailwind `text-xs` to `text-3xl` theme variables and restyles `PageHeader`, `SectionRow`, `CardTitle`, `StatCard` values, `Table` headers and cells, `.text-label` (sentence case) and `.text-caption`. Without the attribute nothing changes.
- Added the hook classes `yunui-section-title`, `yunui-card-title`, `yunui-stat-value`, `yunui-hero-value`, `yunui-table`, `yunui-th`, `yunui-td` and `yunui-num` (tabular figures). `StatCard` values are now tabular in every density.
- Changed `AnimatedNumber`: it springs on mount, and a later change springs only when it arrives `settleMs` (default 5000) after the previous one, so a polled value jumps instead of springing forever. It renders tabular figures.
- Changed density motion: `animate-enter` becomes a 150 ms opacity fade and the determinate `Progress` fill uses 150 ms; both stop under `prefers-reduced-motion`.
- Under compact density the `StatCard` icon tile is 28px and its top row margin 8px (hooks `yunui-stat-icon`, `yunui-stat-toprow`).
- `StatCard` subtext is one line with an ellipsis under compact density (full text in the `title`), so a longer sentence never makes a tile taller than its neighbours.
- Under compact density `SegmentedBar` and `MetricBar` fills no longer transition their width on each update (hook `yunui-bar-fill`).
- Under compact density the hard-coded `text-[10px]`, `text-[11px]` and `text-[0.6875rem]` classes, `.badge` and the sidebar `.nav-section` (sentence case) render at 12px, and the `SegmentedBar` legend value and `TimeSeriesChart` readout value reserve 8ch and 6ch (hooks `yunui-legend-value`, `yunui-readout-value`).
- Under compact density code viewports (`.yunui-code-scroll`, Shiki) are 13px in the library monospace instead of 14px platform monospace.
- Fixed `CodeBlock` (patterns) rendering every line on one row: the `<code>` is now `display: block`, so the `table-row` lines stack.
- `StatCard` subtext reserves one line (`min-height: 1.5em`) under compact density, so a sub-line appearing or disappearing never moves the tile.
- Added `valueMinCh` to `StatusPill`: a reserved numeric slot (left-aligned, so the label and value stay together) so a changing reading never resizes the pill.
- Added the `yunui-fine-print` hook: the 10 to 11px fine print of `StatusPill`, `TimeSeriesChart` legend and readout, `DetailRow` units and `TraceTimeline` labels becomes 12px under compact density (chart axis ticks 11px).
- Verified by test that `TimeSeriesChart` and `Sparkline` do not re-animate lines or areas on data updates.

### Default look, from YunDesign
- Changed the default look: window tier (`--bg-window` #f7f7f8 / #0b0b0d behind cards), flat cards (no shadow, no `.stat-card` blur, hairline edge as in YunDesign's flat `yunSurface`), solid-filled `Switch` on state, a tint step on `.btn:active` (none under reduced motion), and a thin 4px `Progress`. From YunDesign. The `Slider` is unchanged (a 12px thumb is too small a target).
- Changed `Sidebar` to sit on the window tier (`--bg-window`) instead of `--bg-base`.
- Added the `--bg-window` token and the `yunui-switch`, `yunui-switch-thumb`, `yunui-progress` hook classes.

### YunDesign ports
Opt-in and additive: no token, default variant or existing class changes. After YunDesign (Swift) in YunAudio.
- Added `SegmentMeter` (core): segmented meter with a warning/danger headroom band, peak-hold marker and `linear`/`log`/`broadcast` curves; `role="meter"`. Plus `meterPosition` and `segmentBand` helpers.
- Added `idle` to `TimeSeriesChart`: 35% opacity and two faint hairline rules at thirds. Default off.
- Added `ScrollFade` (core), the `.scroll-fade` class and `--scroll-fade-depth`: a constant-depth bottom fade shown only while more content is below.
- Added `wrap` (balanced line breaks) and `fill` (equal-share lines) to `SegmentedSelect`, and the pure `balancedBreaks`. Default markup unchanged.
- Added `DisclosureCard` (patterns): collapsible card whose summary is shown only while collapsed.
- Added `DetailRow`, `DetailList` and `Figure` (patterns).
- Added `WorkspaceLayout` (fixed inspector column, no rules between columns) and `GroupLabel` (patterns).
- Added `BoundedText`, `boundedMessage` and `collapseRepeatedMessage` (patterns): collapse an exact repeated sentence, clamp lines, full text in the tooltip.
- Added `HoverRow` (patterns) and `size="inline"` for `EmptyState`.

### Status pills
- Added `StatusPill` and `StatusPillBar` (patterns): capsule status chips with optional dot, label, mono value, tone and tooltip help, in a wrapping bottom band that renders nothing when empty. Mirrors YunDesign's `YunStatusPill` as used in YunAudio and Pocket3-Controller, mapped to YunUI's monochrome tokens.

### Console feedback (from building the Yunshu inference console)
- `Progress` gains `indeterminate`: sliding bar, `aria-busy`, no `aria-valuenow`;
  static half-strength bar under `prefers-reduced-motion`.
- `GenerationStats` gains `ttftMs`, `cachedTokens`, `promptTokens` chips (labels
  `ttft` / `cached` / `prompt`) and rounds millisecond values for display
  (`144.89999…` now prints `145 ms`).
- `SegmentedBar` gains `marks` (`{ value, label?, tone? }`) for a peak or a
  soft/hard limit; labelled marks also appear in the legend.
- Icons: the jsDelivr default is unchanged (zero-setup, decided in 0.2.2); added
  `yunui icons <dest>` to copy the bundled set for offline / local-first apps and
  documented it (README, `iconBasePath` JSDoc, utilities page). Corrected the stale
  "assets are not bundled" line in the utilities docs.
- New `TraceTimeline` (`/patterns`): time-proportional parallel tracks with labelled
  spans, markers, expandable rows, roving-tabindex keyboard navigation and a real
  table fallback view. New `MetricHero` (core): big tabular number + unit +
  live/held state + optional sparkline. Both are drafts pending owner design
  approval (see `research/console-feedback/PROPOSALS.md`); three-language docs and tests included.

### Analytics primitives
- Added reusable `TimeSeriesChart`, `BarChart`, `DonutChart` and `Heatmap` core
  exports, developed for Yunshu's engine console. Data and aggregation remain
  host-owned; null observations stay distinct from measured zero.
- Time series preserve numeric spacing and collection gaps, with multiple
  series, legend controls, synchronized cursors and keyboard inspection.
  Distribution charts expose accessible values and optional selection callbacks.
- Added three-language documentation and a typed analytics consumer recipe.
  Existing AreaChart, Sparkline and Gauge APIs remain compatible.

### Agent Chat implementation
- Added owner-approved `StreamingText` and `ContextCards` to `/chat`, and
  `SelectionActions` and `DiffTable` to `/ai`, adapted from pinned Beautiful UI
  MIT source. Consumers can directly reuse answer sources/follow-ups, retrieved
  context, selected-passage editing and proposed-change decisions. All stream,
  retrieval and write outcomes remain host-owned; controls never simulate success.
- Integrated the new public units into the real chat/docs/showcase, three-language
  API pages, generated catalogue and typed consumer recipe. Fixed the narrow
  Chromium CodeBlock filename header by letting its existing controls wrap.
- Implemented the owner-authorized D4 appearance directly in the public chat,
  thinking, timeline, run-status and questionnaire components. Conversations
  use right-aligned user bubbles and inline assistant activity; existing host
  contracts and legacy type unions remain supported. Model workspace and model
  card appearances are outside this refactor.
- Both CodeBlock entries now use a compact 14px surface and fold blocks over
  16 lines to an eight-line preview. Full-source copy/edit, metadata and syntax
  rendering remain intact; disclosure preserves the reading position.
- Tool entries add an optional `outputContent` slot for host-composed public
  content components. Docs, showcase and typed consumer recipes use the actual
  components and keep runtime data and execution in the host.
- Integrated the approved D3 changes into ChatComposer, chat message/header/
  attachment, thinking, timeline and run status, with YunUI themes, typography,
  Avatar and form controls. Further Beautiful UI visual migration remains under
  owner review; D3 does not complete the whole AI redesign.
- Host-controlled source/command/model menus support caret-safe completion,
  immutable data and accessible keyboard navigation. Legacy imports and named
  timeline/status unions remain compatible; new entries have separate types.
- Added controlled ApprovalQuestion with stable answer IDs, busy and dismiss
  callbacks, separate from tool authorization. Consumer recipes retain rejected
  drafts and newer edits while a send is awaiting host acceptance.
- Updated public documentation and recipes; MIT provenance and notices are
  included in the package. No simulated backend execution is shipped.

### Documentation backend
- Search now indexes English, Simplified Chinese and Traditional Chinese page
  titles and summaries so localized component names return the relevant docs.
- Unsupported vector search returns a clear HTTP 400 instead of an internal
  server error; full-text search behavior remains compatible.

### AI and chat control fixes
- Provider/model icons retry the new source after provider, URL or icon base
  changes instead of carrying a previous image failure into the new identity.
- ModelSelect uses instance-specific, collision-safe option/listbox IDs and
  accepts host pin/unpin labels. Provider group names such as `__proto__` cannot
  collide with object prototype keys.
- ModelSelect separates Pin controls from option ownership, preserves keyboard
  focus after regrouping, handles Escape throughout an open picker, and uses
  readable existing tokens for provider labels and metadata.
- Navbar responds to its own container width to avoid overlapping navigation
  in narrow layouts. Account and language popovers apply collision shifts
  correctly when anchored to the right edge.
- AccountMenu supports its declared menu keyboard navigation and restores focus
  after Escape. Account identity changes close stale menus. LanguageSwitcher
  exposes accurate disclosure semantics, disables pending choices and keeps
  buttons from submitting a surrounding form.
- ModelSelect honors disabled options for pointer and keyboard selection, and
  returns focus to its trigger after Escape or selection.
- Collapsed AgentTimeline details are inert and hidden from assistive technology
  while retaining the existing disclosure animation.
- Approval actions and ChatComposer Stop are disabled without host callbacks.
  ChatComposer preserves IME commit Enter events identified by keyCode 229.

### Agent adoption
- Generated catalogue of real public exports, exact imports, custom props,
  aliases and installed declaration paths; typed recipes compose YunUI's current
  landing, dashboard and chat components.
- `yunui list/find/info`, a read-only strict integration doctor, and opt-in
  `yunui init` project guidance for Codex/Claude. Initialization preserves owner
  instructions, handles package aliases and CSS-relative dist scanning, and
  avoids network installs or global configuration edits.
- Consumer origin audit identifies copied native controls and surfaces avatar /
  empty-state candidates for review. Generic Navbar is available from `/patterns`
  as the same implementation as the compatible `/ai` export.
- Strict doctor excludes tests, stories, generated code and reference/research
  drafts. Commented, quoted and type-only imports cannot masquerade as active
  runtime CSS integration; real static/dynamic imports and HTML links still work.
- AI refactor drafts require owner review of each appearance and interaction
  design; Beautiful UI source is retained as a pinned local reference checkout.

### Security
- **Untrusted Markdown HTML is sanitized by default.** Scripts, iframe/srcdoc,
  embedded objects, raw SVG/MathML, forms, styles, event handlers and unsafe
  attributes are removed before trusted KaTeX rendering. Standard formatting,
  GFM, callouts and code rendering remain supported. This closes a reproduced
  iframe/srcdoc script-execution path in 0.2.18.
- **URL rewrites retain safe-protocol filtering.** A host `urlTransform` cannot
  accidentally reintroduce `javascript:` or `data:` links after input cleanup.
- **Safe heading and footnote IDs.** Raw and generated IDs receive the
  `user-content-` prefix against DOM clobbering; local links follow those IDs.
- **Bounded line highlights.** Requested code ranges are capped at actual code
  length rather than looping over arbitrarily large numeric ranges.

### Fixed
- **Code payloads retain indentation and blank lines**, and tabbed blocks display
  the selected source, including intentionally empty tabs. Content highlighting
  settles without repeated effects when no highlight-line array is supplied.
- **Clipboard failures do not claim success.** Legacy fallback nodes are removed
  even when copying throws, and focus returns to the invoking control. Code block
  edit, copy and tab buttons do not submit a surrounding host form.
- **Markdown fences forward supported metadata** for line numbers, bounded line
  highlights and filenames through a narrow sanitizer allowlist.
- **ContentImage retries on `src` or `srcSet` changes**, resets stale load/error
  states and closes an old preview; delayed events from previous images are ignored.
- **Image previews are keyboard accessible.** Enter/Space open a named zoom action
  after load, focus is visible and restored on close, and caller handlers compose
  with built-in behavior (including `preventDefault`). Images inside links keep
  link navigation without nested zoom controls. `zoomLabel` overrides the name.
- **Lazy images work without IntersectionObserver** by loading eagerly; both src
  and srcSet otherwise wait until the image is near its scroll viewport.
- **Markdown navigation preserves footnotes and ordered-list start values**;
  heading copy links become visible on keyboard focus.
- **Auxiliary accessibility and keyboard sweeps fail on incomplete checks**:
  navigation/HTTP errors, redirects to login, wrong themes, browser errors and
  unreachable or invisible focused controls no longer produce a false pass.

### Validation
- Regression coverage exercises image resource changes, keyboard previews,
  unsafe HTML/URLs, headings/footnotes/math, and real harness failure fixtures.
  Browser verification covers Chromium and WebKit, all three themes and mobile,
  tablet and desktop. Existing screenshot baselines are preserved.

### Fixed
- **SegmentedSelect:** the selected option was indistinguishable from the others —
  its `accent-subtle` fill equalled the unselected `muted` fill in light and was
  within a few levels of it in dark/true-black. It now uses the `.btn-primary`
  language: a full-strength foreground outline with a faint tint, visible in all
  three themes. Covered by a regression test.

## [0.2.18] - 2026-10-01

Maintenance release consolidating the changes since 0.2.17. Existing label
props remain supported; no package split or broad component refactor is included.

### Added
- **Shared product compositions:** `AccountMenu`, `ArchiveCalendar`, `SectionNav`,
  `AuthShell`, `DashboardPage`, `StatGrid`, `TableState`, `MembershipCard`, and
  the marketing kit (`SectionHeading`, `Eyebrow`, `FeatureCard`, `MarketingHero`,
  `HeroAccent`, `ProseArticle`, `BackLink`, `PullQuote`, `CTASection`).
- **`CommandPalette`** and `useCommandPaletteShortcut`, plus public
  `useAnchoredPosition`, `useDismissOnOutside` and `useScrollableTabStop` hooks.
- **Caching capability badge** distinct from other model capabilities.
- **`MarkdownRenderer.linkOrigin`** supplies a stable host origin for absolute
  internal links. Without it, HTTP(S) and protocol-relative links open externally;
  relative and fragment links stay internal, consistently during SSR and hydration.
- **`ImageLightbox.label`** overrides its accessible dialog name.

### Fixed
- **Content syntax highlighting works again.** Shiki now renders with the same
  canonical `github-light-default` / `github-dark-default` names it loads, rather
  than silently falling back to plaintext after a missing-theme error.
- **Highlighted code lines preserve syntax contrast.** Their soft tint is reduced
  so restored syntax tokens also pass AA on highlighted rows in the showcase.
- **InlineCode documentation hydrates cleanly.** Its three localized previews
  no longer produce invalid nested paragraphs during MDX rendering.
- **Markdown external links no longer trigger hydration errors.** Their rendering
  no longer depends on `window.location`, and configured internal links compare
  exact URL origins instead of matching a hostname substring.
- **Content engines recognize `true-black` and `data-theme`.** Shiki and Mermaid
  follow all supported theme markers, including runtime changes.
- **Keyboard-operable diagram previews.** Enter/Space open Mermaid zoom; the
  lightbox has dialog semantics, contains focus, restores the trigger on close,
  and shares nested body scroll locking with the other overlays.
- **Sidebar active matching** no longer highlights a section root alongside its
  child route; compiled package artifacts include that fix.

### Fixed
- **GMI Cloud now has a provider icon and canonical display name.** The `gmi`
  provider previously fell through to the monogram tile in every consumer.
- **Every overlay animation was dead.** `animate-in` / `animate-out` / `fade-in-0` /
  `zoom-in-95` / `slide-in-from-*` come from the `tailwindcss-animate` plugin, which
  is Tailwind **v3-only**. Under v4 every one of those classes compiled to *nothing*,
  so dialogs, sheets, popovers, tooltips, dropdowns, the combobox and the theme/
  language menus all snapped open and shut with no transition — in YunUI and in every
  app consuming it. The neighbouring `duration-200` emitted fine, which hid the
  failure. Fixed by importing `tw-animate-css` (the v4 successor, API-compatible,
  a plain stylesheet rather than a JS plugin) from `styles/yunui.css`.
- **Semantic colour helpers had no working variants.** `.bg-error-soft`,
  `.text-error`, `.bg-accent-subtle` and friends were hand-written rules inside
  `@layer components`, which Tailwind's variant machinery cannot see — so
  `hover:bg-error-soft`, `hover:text-error` and `hover:bg-accent-muted` emitted
  nothing. Banner dismiss buttons, session/account-row delete buttons, notification
  actions and the segmented-select active chip had **no hover state at all**. They are
  now declared with `@utility`, so every variant works. Added the missing
  `text-accent-solid`, `border-accent-solid`, `border-accent-subtle` and
  `border-accent-muted`, which consumers were already using against no definition.
- **`ShinyButton`'s sheen never moved.** `@keyframes shimmer` existed but no
  `--animate-shimmer` was registered, so `animate-shimmer` was a dead class; and the
  sheen layer sat at `-z-10` under a `relative` (not `isolate`) parent, so it painted
  behind the button's own opaque fill. Both fixed.
- **`CTASection` and `MarketingHero` gained `isolate`**, so their `-z-10` radial
  washes cannot escape the component and vanish behind an opaque ancestor.
- **Semantic tones no longer use the raw Tailwind palette.** `Banner` and `StatCard`
  were built on `blue/amber/red/green/emerald/purple-500`, which are *not* the same
  colours as `--info`/`--warning`/`--error`/`--success` — so a Banner and an Alert
  reading the same severity rendered as two different hues, and neither followed a
  brand theme. Both now route through the token helpers. `StatCard` gains semantic
  tone names (`warning`/`success`/`info`/`error`/`accent`); the old colour names stay
  as aliases, so nothing breaks.
- **`<Card hover>` uses the house hover.** It invented its own
  (`hover:border-ring hover:shadow-lg`), contradicting the `.card:hover` that every
  raw `className="card"` surface gets; it now applies `card-interactive`.
- **Modals sit on the overlay shadow ramp.** `Modal`, `ConfirmModal` and
  `ConfirmCloseDialog` used `shadow-2xl` — a far heavier drop than anything else in
  the system — and `Modal` used `bg-background/95` where every other overlay uses
  `bg-popover/85`. All three now use the standard `shadow-lg shadow-black/5` recipe.
- **Bare `border` no longer renders as `currentColor`** in `SegmentedSelect`,
  `ModelSelect` and `FeatureLockedState` (they now set `border-border`), so the
  border stops shifting hue with the text colour.
- **Misc token cleanup**: the offline status dot (`zinc-400` → `muted-foreground/60`),
  `ModelCard`'s tier pill (hand-rolled two-theme amber → `bg-warning-soft text-warning`),
  and KaTeX's error colour (hardcoded `#cc0000` → the live `--error` token).

### Fixed
- **`BentoCard` hover speaks YunUI's language again.** It carried the stock
  bento-grid trick of sliding its content sideways (`translate-x-2`) on hover,
  which reads as jitter and matches nothing else in the system. It now uses the
  house treatment: a quiet lift, a deeper shadow, a top hairline highlight and a
  soft corner glow that fades in — the same "發亮" feel the landing pages use.

### Performance
- **`useAnchoredPosition` no longer thrashes layout on scroll.** An open floating
  panel (select / combobox / custom-select / model picker) subscribes to the
  capture-phase scroll of every ancestor; it now coalesces those events into one
  `requestAnimationFrame` measurement instead of running a `getBoundingClientRect`
  reflow per scroll event, and the listener is `passive`. Resize and the
  `ResizeObserver` stay synchronous so content changes still remeasure promptly.
- **`Sidebar` persists its scroll position at most once per frame.** It was writing
  `sessionStorage` synchronously on every scroll event; the write is now
  rAF-coalesced and the listener is `passive`.

### Changed
- **Label props follow one rule now, and it is written down.** They had drifted
  into a shape nobody could predict: `SessionItem` took four separate `*Label`
  props, `NotificationPanel` three, and `Pagination` and `BlogPagination` — the
  same control twice — disagreed on whether it was `previousLabel`/`nextLabel`
  or `labels: { previous, next }`. The rule is now in CONTRIBUTING.md: `label`
  for the component's own name, `ariaLabel` for a container whose `label`
  already means something else, `<x>Label` for exactly one auxiliary string, and
  a `labels` object for two or more. One-string components are deliberately left
  alone — `labels={{ back: "…" }}` is worse than `backLabel="…"`.

  **Backward-compatible migration**, for four components:
  `SessionItem` `currentLabel`/`inactiveLabel`/`runningLabel`/`revokeLabel` →
  `labels.{current,inactive,running,revoke}`; `NotificationPanel`
  `unreadLabel`/`loadingLabel`/`emptyLabel` → `labels.{unread,loading,empty}`;
  `Pagination` `previousLabel`/`nextLabel` → `labels.{previous,next}`;
  `ChatComposer` `sendLabel`/`stopLabel` → `labels.{send,stop}`.
  The old props are retained as deprecated aliases in this release. `labels`
  takes precedence per field, so existing 0.2.17 consumers keep their copy.

### Fixed
- **`Pagination` announced its page buttons in English, always.** Every numbered
  button was named with a hardcoded template literal — ``aria-label={`Go to page
  ${n}`}`` — with no prop behind it, so a Chinese page read out English to screen
  readers with no way for the host to override. It takes `labels.page(n)` now,
  defaulting to the old wording. The CONTRIBUTING grep that is supposed to catch
  this only matches *literal* attributes, which is exactly why it survived; that
  gap is now documented next to the check, and the rest of `src/` was swept for
  the same shape.
- **`--text-tertiary` was tuned against the wrong surface in dark.** It was
  measured against `--bg-elevated` (#18181b) on the reasoning that cards are
  harder than the page background — right as far as it went, but it missed the
  soft status tints (`bg-accent-soft`, `bg-info-soft`, … at #27272a), which are
  lighter still. At #85858e that is 4.07:1, so `.text-label` inside a tinted
  card failed AA. This only became visible once the `.nav-section` failure above
  stopped masking it. Now #91919a: 4.77 on the tints / 5.67 on elevated / 6.37
  on base, still clearly below `--text-secondary` so the three-step hierarchy
  survives. Light is unchanged — its soft tint is #f4f4f5, where the existing
  value already measures 4.81:1.
- **`--color-fd-muted-foreground` had no bridge in light or dark either.** Only
  `true-black` overrode it, so the other two themes inherited fumadocs' own
  #737373 — which clears AA on pure white (4.74:1) and fails on every surface it
  actually lands on: 4.39:1 on #f6f6f6, 4.35 on #f5f5f5, 4.20 on #f1f1f1. Now
  bridged to `--text-tertiary` in all themes (4.89 / 4.84 / 4.68, 5.28 on
  white). Found on Yunxin's docs, whose surfaces are slightly grey; YunUI's own
  site sits on white and never showed it.
- **The whole `true-black` fumadocs bridge was losing the cascade.** Fumadocs
  ships its LIGHT token defaults as `:root:not(.dark)` **unlayered**.
  `true-black` sets `class="true-black"` with no `dark`, so that selector
  matches it — and unlayered CSS beats every `@layer` regardless of specificity,
  so the `.true-black` bridge in `@layer components` never applied. Docs body
  text rendered at fumadocs' light `#525252` on black: **2.53:1**. Moving it out
  of the layer was necessary but not sufficient: `:root:not(.dark)` is (0,2,0)
  and a bare `.true-black` is (0,1,0), so it still lost. The bridge is now
  `:root.true-black:not(.dark)` at (0,3,0), unlayered, deliberately one step
  above. Found by sweeping accessibility in `true-black` for the first time —
  see `site/visual/axe-theme.mjs`.
- **Code blocks rendered the LIGHT syntax theme in the `true-black` theme —
  1.35:1.** Fumadocs emits `--shiki-light` / `--shiki-dark` per token and flips
  them with `.dark .shiki … code span`. next-themes maps one theme to one class,
  so `true-black` sets `class="true-black"` with no `dark` beside it and that
  switch never fired: GitHub's light palette on #0a0a0a. A `.true-black`
  counterpart existed but sat in `@layer components`, where fumadocs' own light
  rule in `@layer utilities` beat it — later layer wins, specificity is not
  consulted. It is unlayered now (a marked section at the end of `yunui.css`),
  and covers both DOM shapes fumadocs emits (`.shiki` on the wrapping figure,
  and on the `<code>` itself). Measured worst token after the fix: 7.45:1.
- **`CodeBlock` line numbers were invisible when you hovered to read them.**
  `--text-muted` (2.57:1 in dark before opacity) at `group-hover:opacity-50`
  works out to roughly 1.4:1. They still only appear on hover, but now in
  `--text-tertiary` at full opacity: 6.37:1 dark / 6.72:1 true-black / 5.28:1
  light.
- **`--color-fd-card` was bridged only in `true-black`.** Light and dark used
  fumadocs' own #f1f1f1 / #191919 while every YunUI card beside them used
  `--bg-card` — two card colours on one page, which is what the `fd-*` bridge
  exists to prevent. It also cost contrast: fumadocs renders code blocks on this
  surface, and GitHub's palettes are calibrated against their own canvas, so the
  light comment token measured 4.03:1 on #f1f1f1 and 4.55:1 on white. Every
  intermediate grey still failed, so it was white or nothing.
- **`.nav-section` failed AA on every page that has a sidebar.** The uppercase
  10px section headings ("PLAYGROUND", "GENERATE", …) used `--text-muted`, which
  in dark is `#52525b` on `#09090b` — 2.57:1, against a 4.5:1 requirement that
  10px uppercase gets no allowance from. The same correction had already been
  made twice in this stylesheet, with the same wording in the comment; this was
  the third instance and it was missed. Now `--text-tertiary`, measured at
  5.44:1. axe flagged it on all 23 Yunshu routes.
- **`Modal`'s focus trap never armed, and the trap leaked.** Two defects, found
  by driving a real dialog in Chromium and WebKit rather than by reading the
  hook. `useFocusTrap` bailed on `if (!container) return` with deps of `enabled`
  plus a ref object whose identity never changes — so once it bailed it never
  ran again, and portal dialogs render `null` until their SSR-safety `mounted`
  state is set, so the container arrives a commit later. `Sheet`, `ConfirmModal`
  and `ConfirmCloseDialog` pass `&& mounted`; `Modal` passed bare `isOpen` and
  its trap silently did nothing — a dialog opened with focus still on the button
  behind it. Separately the keydown listener was bound to the container, which
  only fires for keys pressed while focus is *already* inside — the one case a
  trap does not need to handle — so Tab from outside walked straight past it. It
  is on `document` in the capture phase now, and the hook retries on the next
  frame instead of giving up, so the next component to get this wrong degrades
  to a frame of delay rather than to silence.
- **`CodeDemo` was hardcoded to one gateway.** All three snippets baked in
  `https://api.example.com/v1` and `deepseek-r1`, and the docs stated it "takes
  no props" — so any app but the original rendered a landing page telling readers
  to call example.com. `baseUrl`, `model`, `apiKeyPlaceholder`, `prompt`,
  `labels` and `className` are props now, defaulting to the previous literals so
  rendered output is unchanged until you pass something. Values are interpolated
  through quote escaping, so a prompt containing a quote can't break the snippet.

### Infrastructure
- **CI gates on three things a typecheck cannot see.** `dist/` must reproduce
  from `src/` (consumers install by git pin, so the committed `dist/` *is* the
  package and could drift silently); `scripts/check-emitted-css.mjs` asserts that
  every literal `className` in `src/` produces a selector in the built stylesheet
  — the failure mode behind `bg-error/10`, `hover:bg-error-soft` and the dead
  `tailwindcss-animate` classes, all of which look perfectly ordinary in review —
  and also fails on `fd-*` leakage from fumadocs; and the axe sweep now exits
  non-zero, including failed routes and browser runtime errors. CI additionally
  runs content functional regressions in Chromium and WebKit across light, dark
  and true-black at mobile, tablet and desktop widths, and uploads browser evidence.
  Pixel baselines remain Chromium-only; WebKit uses behavioral checks and captures.

## [0.2.17] - 2026-08-06

### Added
- **`ModelSelect` gains `renderHeader` + `filterResetKey`** — `renderHeader` renders a caller-owned
  toolbar pinned to the TOP of the open panel, always visible even when the result list is empty
  (unlike `renderFooter`, which hides on an empty set) — the place for a domain control that must
  stay reachable, e.g. a browse-mode switch above the picker. `filterResetKey` imperatively clears
  the internal search + provider/capability filters when its value changes, WITHOUT remounting, so
  the panel keeps its open state/scroll/focus and never flashes a stale-filter "no results" after the
  option set is swapped out from under the filters (again: a browse-mode switch). Both are optional
  and fully backward-compatible.

### Fixed
- **`MermaidDiagram` restores its documented `.mermaid-container` DOM contract.** The content
  stylesheet already scoped responsive SVG rules to that class, but the rendered diagram omitted
  it, leaving host styling and stable diagram selection disconnected from the actual output.
- **`CodeBlock` no longer pulls Shiki's full language catalogue into host builds.** The content
  renderer now uses Shiki core with explicit lazy grammar/theme loaders and the JavaScript regex
  engine. Common application and LLM-output languages retain VS Code-grade highlighting; unknown
  fence labels fall back to escaped plaintext. This keeps `MarkdownRenderer` on demand in practice,
  instead of making Next/Vite discover and compile hundreds of unused language modules.
- **Overlays are no longer see-through** — dropdown menus, selects, comboboxes, popovers, the
  language & theme switchers, the mobile navbar sheet and the notification panel were painted with a
  60%-opaque `bg-background/60` frosted panel, so content behind them showed through and read as if
  it were still clickable. They now use `bg-popover/85` (still frosted via `backdrop-blur`, but
  opaque enough to occlude what's underneath) and the correct `--popover` surface token.
- **Button labels never wrap** — the `.btn` base now sets `white-space: nowrap`, so a button
  label can no longer break onto multiple lines in a narrow container. A CJK label like `使用`
  in a cramped table action column used to split vertically into `使`/`用`; it now stays on one
  line (the column widens / the table scrolls instead). Matches the standard button convention.

### Added
- **Sortable `TableHead`** — `TableHead` gains optional, backward-compatible sort props:
  `onSort` makes the header a sort control (renders its content as a `<button>` with an
  asc/desc/unsorted chevron and sets `aria-sort` on the `<th>`), `sortDirection`
  (`"asc" | "desc" | false`) is the column's current state, and `align`
  (`"left" | "right" | "center"`) aligns both the content and the control (use `"right"`
  for numeric columns). Omit `onSort` and it behaves exactly as before. Fills the
  data-table column-sorting gap without a separate component. `TableHead` is also now
  `whitespace-nowrap` so short header labels never wrap — CJK labels in particular no
  longer break mid-word (能力 → 能/力) in narrow columns / WebKit.
- **`AgentTimeline` (`@yuhuanowo/yunui/ai`)** — an agent turn rendered as an
  ordered, INLINE sequence of typed blocks (reasoning / tool call+result /
  assistant text / approval), in the neutral `.card` language. Unlike the
  `AgentSteps` panel, the answer is a `text` block among the tool/reasoning
  blocks in conversation order (no result-on-top / steps-below split); tool
  rows expand into `$`-prefixed monospace output, failures use semantic
  `red-500/5` tints, and an `approval` block renders an amber allow/deny gate.
  Prop-driven and copy-free — the consumer maps records onto `AgentTimelineBlock`,
  localizes every label, and supplies a markdown renderer. Verified on Chrome +
  Safari/WebKit, desktop + mobile.
- **`AgentRunStatus` (`@yuhuanowo/yunui/ai`)** — a layout-stable live surface for the
  single activity an agent is doing *now* (a shimmering label + pulsing dot trio,
  announced via `role="status"`/`aria-live`). Complements `AgentTimeline`: the status
  stays put for the whole run while timeline rows become durable history. `phase`
  (`thinking`/`acting`/`observing`/`reflecting`/`responding`/`waiting`) is a semantic hint.
- **`TextShimmer` (`@yuhuanowo/yunui`)** — a restrained animated text sweep for transient
  work states ("Thinking…"); the label is exposed to assistive tech exactly once while the
  duplicated paint layers stay `aria-hidden`. `active` pauses the sweep without a layout shift.
- **`ChatAttachment` (`@yuhuanowo/yunui/chat`)** — a compact attachment surface shared by
  the composer and sent messages: name/meta, an optional `preview` or `icon`, a determinate
  upload `progress` bar, `status` (`idle`/`loading`/`error`) affordances and an `actions` slot.
- **`InlineCitation` (`@yuhuanowo/yunui/content`)** — a claim-adjacent evidence marker for
  grounded AI output. A compact inline pill previews the concrete source (title, location, a
  bounded excerpt) on hover/focus and delegates opening to the host via `onOpen`.
- **`ReadingProgress` (`@yuhuanowo/yunui/patterns`)** — reading position + back-to-top as one
  floating control: a circular ring fills with scroll progress around an up-arrow button (no
  full-width hairline). `bar`/`backToTop` toggle each half; `threshold` and `labels.backToTop`
  are configurable. One rAF-coalesced scroll listener; the ring animates via `stroke-dashoffset`.
- **`SettingsShell` (`@yuhuanowo/yunui/patterns`)** — the canonical settings layout: grouped
  desktop sidebar navigation, a compact mobile `Select`, and one scroll-safe content lane; works
  in a dialog or full page. Controlled via `value`/`onValueChange`, sections from `groups`
  (`SettingsNavGroup`/`SettingsNavItem`). The host owns the active panel; YunUI owns navigation.
- **`NavStateIndicator` (`@yuhuanowo/yunui/patterns`)** — the shared active/running marker that
  sits beside a selected item in `Sidebar`/`SettingsShell`; a presentational `<span>` driven by
  `active`/`running` data-states. Extracted so bespoke navigation surfaces can match the system.
- **`CustomSelect` server-backed search + infinite scroll** — `onSearch` (debounced by
  `searchDebounceMs`, default 250) drives results from a backend, paired with `loading`;
  `onLoadMore` + `hasMore` append pages as the list nears its end. Both optional and independent
  of the existing client-side `searchable` filtering.
- **`Combobox` gains `clearable`** (default `true`) — a clear (×) action for the current value;
  set `clearable={false}` when the field must always hold a value.
- **`useAnchoredPosition` flips above the trigger** when there isn't room below, and remeasures
  open panels as layout changes — hand-rolled floating panels now match the collision behavior of
  the Radix-based overlays.
- **`getModelDeveloperId` (`@yuhuanowo/yunui/ai`)** — model-family icon resolution is centralized,
  so a model id resolves to its developer/family icon through one shared helper.

### Fixed
- **Untrusted Mermaid/KaTeX is sanitized** — `MermaidDiagram` renders with a strict
  `securityLevel` and KaTeX with `trust: false`, so diagram/math content coming from model
  or user input can't inject scripts or navigate via crafted labels (XSS hardening).
- **`Tooltip` content escapes clipping ancestors** — tooltips now portal out, so they're no
  longer cut off by an `overflow: hidden`/`clip` parent.

### Removed
- **`AgentSteps` (`@yuhuanowo/yunui/ai`)** — the earlier Codex-style execution
  panel (result-on-top / steps-below split) is removed, superseded by
  `AgentTimeline`, which renders the same agent-turn data as an inline ordered
  sequence of typed blocks. No consumer shipped against `AgentSteps`.

### Documentation
- **The library's non-component API had no documentation at all.** Ten hooks, the
  whole runtime theming API, `cn`, the four date formatters, the provider-icon
  helpers and the capability colour map were exported and mentioned **nowhere**
  in the docs corpus — a consumer could not discover `useDismissOnOutside`,
  `applyTheme` or `getIconPath` short of reading `dist`. Three new pages, in all
  three locales: **Hooks**, **Theming** and **Utilities**.
- **`useAnchoredPosition` and `useScrollableTabStop` are now exported.** Both were
  internal, and both solve problems consumers hit on their own — hand-rolled
  dropdowns running off the bottom of a phone, and scroll containers Safari and
  Firefox will not focus.
- Filled the last four naming gaps: `useYunUI` (on Hooks), `Tfoot` (Table),
  `ConfirmCloseDialog` (Confirm Modal) and `ProviderIconImg` (Provider Icon).
- **The fourteen compound sub-exports are documented.** `CardHeader`/`CardTitle`/
  `CardDescription`/`CardContent`/`CardFooter`, `SelectLabel`/`SelectSeparator`/
  `SelectScrollUpButton`/`SelectScrollDownButton`, `DropdownMenuGroup`/
  `DropdownMenuPortal` and the `fadeIn`/`staggerContainer`/`staggerItem` variant
  presets were all exported from the barrel and appeared **nowhere** in the docs
  corpus — not even named on their family pages. Now on Card, Select,
  DropdownMenu and Motion, in all three locales, with a live Card-parts preview.
- **The "components carry no copy" rule now says what the code actually does.**
  The library ships English *defaults* behind overridable props (`labels`,
  `closeLabel`, …), which is a different and defensible rule — but CLAUDE.md and
  CONTRIBUTING.md claimed zero copy, so the two could never both be true. Both
  now state the real contract, with the grep that checks it. That grep currently
  returns nothing: no bare `aria-label="…"` literals remain in `src/`.

### Fixed
- **The syntax theme failed AA in both modes.** `github-light`'s constant colour
  (`#e36209`) measures 3.49:1 and `github-dark`'s comment colour (`#6a737d`)
  3.93:1, each against its own background — both text, both under the 4.5:1
  floor. Swapped to the `-default` variants GitHub itself moved to, which have
  no failing text token in either mode and are visually near-identical.
- **A YunUI `Checkbox` could not be given an accessible name at all.** It renders
  a `<button role="checkbox">`, so `<label>` — wrapping or `htmlFor` — does not
  name it; and the component dropped every prop it did not explicitly list, so
  `aria-label` was silently discarded too. Between the two there was no way to
  name one. It forwards its props now, the doc comment no longer recommends the
  method that cannot work, and three tests pin it.
- **Six components carried unnamed ARIA roles.** `Switch` (`role="switch"`),
  `Progress`, `Gauge`, `MetricBar` and `ChatAttachment`'s upload bar
  (`role="progressbar"`), and `Slider`'s thumb (`role="slider"`) all rendered
  without an accessible name — announced as an unlabelled control, or a bare
  percentage with no idea what it measures. Each takes a `label` now (MetricBar
  reuses its visible one).
- **`TextShimmer` announced nothing.** It put `aria-label` on a role-less
  `<span>`, which ARIA prohibits and browsers ignore, while both paint layers
  were `aria-hidden` — so "Thinking…" was invisible to a screen reader. It
  renders a real `sr-only` copy now. Same for the markdown task-list checkbox,
  which was an unlabelled readonly control and is now correctly hidden.
- **`SegmentedBar` and `Sparkline` claimed `role="img"` with no name**, telling a
  screen reader there is a picture and nothing about it. The role is now
  conditional on a `label`.
- **Pagination's Previous/Next had no name on a phone.** The word is
  `hidden sm:inline`, which left a bare chevron below `sm` — in both
  `BlogPagination` and `SimplePagination`.
- **Tinted badges failed AA.** The capability pills, `FellowBadge`, `SourceBadge`
  and the capability selector used `-600` ink on a 10% tint of the same hue:
  amber measured 2.96:1, cyan 3.29:1, pink 3.98:1 against the 4.5:1 floor. Light
  mode is `-700` now; dark keeps `-400`. Meaningful glyphs moved `-500` → `-600`
  for SC 1.4.11's 3:1. `.badge-info` and `StatCard`'s toned labels likewise.
- **Nested frosted glass never worked, and the code blamed the wrong thing.** The
  mobile menu inside `Navbar` carried `bg-popover/95 backdrop-blur-2xl`, but the
  bar it is nested in has its own `backdrop-filter` — which makes that bar a
  *backdrop root*, so a nested `backdrop-filter` samples an empty backdrop and
  renders nothing. Proven by measurement: forcing the panel's backdrop-filter to
  `none` produced a byte-identical screenshot, while removing the bar's changed
  it. The 95% fill meant the page read straight through the open menu — the hero
  headline was legible behind it. The panel is opaque now, with the dead blur
  removed. The `Navbar` comment that attributed this to `transform` has been
  corrected.
- **Three more inputs were 14px on mobile**, so iOS Safari zoomed the page on
  focus — and two of them (`Combobox`, `CustomSelect`) open *inside a dropdown*,
  so the zoom landed mid-interaction. `ModelSelect`'s search too. All now
  `text-base md:text-sm`, matching the earlier fix to Input/Textarea/etc.
- **`LLMCopyButton`, `ViewOptions` and `buttonVariants` shipped unstyled.** They
  were written against `fd-*` utilities, but the `--color-fd-*` variables are
  declared only inside YunUI's true-black scope, never in `@theme` — so Tailwind
  generates no `bg-fd-primary` / `hover:bg-fd-accent` / `ring-fd-ring` at all in
  a consumer that has not separately installed fumadocs' theme. Confirmed absent
  from YunNEWS's built stylesheet. Rewritten onto YunUI's own registered colours.
- **`Table`'s scroll wrapper is now keyboard-reachable when it overflows.**
  Chrome makes overflowing scroll containers focusable on its own; Safari and
  Firefox do not, so a wide table of plain cells had no keyboard route to the
  columns past the right edge. New `useScrollableTabStop` measures actual
  overflow, so tables that fit gain no dead tab stop, and `scrollLabel` names the
  region when it does become focusable.
- **Live docs previews linked to routes this site does not have** — the Footer
  preview offered /models, /pricing, /about, /blog, /careers; Navbar /models and
  /pricing; LinkRow /help; Notification /notifications; AccountMenu /login. All
  eight 404'd when clicked. Demo links now point at `#`.
- **`/changelog` had two `<main>` landmarks** — the marketing shell already wraps
  every page in one.

### Added
- **`Navbar` gained the slots its two forks needed.** YunUI's own marketing site
  and YunNEWS each kept a private copy of this bar — not out of reluctance, but
  because the API could not express "a mark-only brand" or "a GitHub link / a
  search button in the right-hand cluster". New: `brand`, `actions`,
  `mobileMenuHeader`, `mobileMenuFooter`, `label` (the `<nav>` accessible name)
  and `className`. `mobileMenuFooter` deliberately *replaces* the automatic
  language row in the mobile menu, so a host can lay that row out itself instead
  of getting two. YunUI's site fork is retired in this release.
- **`MembershipCard`** — the Fellows membership card, extracted class for class
  from Yunxin, which was the one place it existed.
- **`CommandPalette` rows can be real links.** Give an item an `href` and the row
  renders as an anchor through the adapter's `Link` instead of a `<button>`, so
  ⌘-click, middle-click and "open in new tab" work. A search result *is* a link;
  losing that meant a reader checking three results had to reopen the palette
  between each one. Also gained a `footer` slot (result counts / keyboard
  legend), a spinner in the input row while `loading` keeps the previous results
  on screen, and proper `role="listbox"` / `role="option"` /
  `aria-activedescendant` wiring so the highlighted row is announced.
- **`useDismissOnOutside`** — one hook replacing six hand-rolled copies of
  "close this panel when the user presses outside it" (`CustomSelect`,
  `Combobox`, `ThemeToggle`, `LanguageSwitcher`, `ModelSelect`, `AccountMenu`).
  No two agreed: four registered their listener permanently, so it ran on every
  click in the host app whether the panel was open or not, and four listened for
  `mousedown` only — meaning on a phone, tapping away did not close them. The
  hook takes the correct half of each: listeners exist only while open, and
  cover mouse and touch.
- **`PageLayout` now puts `id="main-content"` on its `<main>`** (overridable via
  `mainId`). Yunxin's root layout ships a "Skip to main content" link on every
  page, but `#main-content` only existed in the dashboard layout — so on the
  homepage, /models, /fellows, /about, /blog and /contact the skip link pointed
  at nothing at all. Those pages all route through `PageLayout`, so this fixes
  them without touching Yunxin.
- **Docs for the nine components that had none.** `Kbd`, `Steps`, `Separator`,
  `AvatarGroup`, `MotionDiv`/`MotionSpan`, `NumberInput`, `PasswordInput` and
  `SearchInput` were exported from the barrel but appeared nowhere in the docs
  site — no page, no sidebar entry, not in search. Eight new pages (Motion covers
  both re-exports) in all three locales, with live previews and props tables.

### Changed
- **Dropped two dead dependencies**, `@radix-ui/react-presence` and
  `@radix-ui/react-switch`. Neither is referenced anywhere in the source or the
  build — `Switch` is hand-rolled on a plain `<button>` — so they were pure
  install weight for every consumer.
- **`AuthShell` is now a faithful extraction of Yunxin's auth screens.** It had
  been written as an *improvement* on them — the panel used the house `.card`
  (a 20px radius with a shadow and a hover transition) where all nine Yunxin auth
  screens use a flat `p-6 bg-card border border-border rounded-xl`. Adopting it
  would therefore have silently restyled sign-in, sign-up, forgot/reset password,
  verify-email, resend-verification and the OAuth callback. Yunxin is the
  original and stays the reference: the shell now reproduces its markup class for
  class, and a test pins those strings so they cannot drift. Gained the `error`,
  `icon` and `centered` slots those screens actually use.
- **The last hardcoded English strings are now overridable.** The library is meant
  to carry no copy at all, but `DialogContent` and `Sheet` shipped a literal
  `aria-label="Close"`, `Combobox` shipped `"Clear"` / `"Toggle options"`, and
  `LLMCopyButton` / `ViewOptions` shipped six visible labels. All are now props
  (`closeLabel`, `labels`), with the English text kept only as a default so the
  components stay usable untranslated.
- **`ModelSelect` selection bar inset refined to 5px** (from `left-1.5`/6px),
  set as an inline style since Tailwind's `1.25` step isn't core and could be
  dropped by a consumer's JIT scan.
- **`AgentTimeline` now speaks YunUI's semantic status vocabulary** — the error /
  success / warning affordances moved off raw Tailwind `red-*`/`emerald-*`/`amber-*`
  onto the `--error` / `--success` / `--warning` tokens, so they track the active
  theme (light / dark / brand) instead of drifting from the system's palette.
- **`./package.json` is now an export** so tooling and consumers can read the
  package version at runtime (the docs site uses it for its version badge).
- **Dependencies refreshed to latest** — React 19.2.8, the Radix primitives,
  Tailwind 4.3.3, `shiki` 4, `framer-motion` 12.43, `lucide-react` 1.28 and more.
  No API changes; `typescript` intentionally held at 6.x (7.x isn't yet compatible
  with the `tsup`/`rollup-plugin-dts` build toolchain).

## [0.2.16] - 2026-07-02

### Fixed
- **`ModelSelect` selection bar sat flush against the row edge.** The selected /
  hover accent bar was `left-0`; inset to `left-1.5` so it no longer crowds the
  panel edge next to the model icon.
- **`ChatMessageList` auto-scroll hijacked the whole document.** Its
  stick-to-bottom used `endRef.scrollIntoView()`, which scrolls *every*
  scrollable ancestor — including the window. On a full-height chat page it was
  invisible, but when the list is one section of a long page (e.g. the showcase)
  the entire window jumped down to the chat on mount. Now it pins only its own
  overflow container (`scrollTop = scrollHeight`) and never touches the document
  scroll; internal stick-to-bottom is unchanged.
- **`MediaGallery` grid hover actions were near-invisible, and images had no
  built-in zoom.** The download/delete controls used page-level outline button
  variants (`primary` = near-black icon on a transparent fill, `destructive` =
  coral outline) rendered on top of the image + hover scrim, so they read as
  empty outlines with no visible glyph. They are now solid, theme-aware circular
  controls (card fill + ring + shadow, foreground/error icon) that stay legible
  on any image in light and dark. Completed images are also click-to-zoom by
  default via the **same `ImageLightbox`** that `ContentImage` uses (zoom /
  rotate / download / keyboard); a host `onPreview` still overrides it.
- **`ModelManagerCard` no longer looks top-heavy when it has actions but no
  row-select control.** The top control bar (`min-h-7 mb-3`) rendered whenever
  `selectSlot` OR `actions` existed, so a card with only `actions` (no
  multi-select checkbox) floated the action button alone top-right above a dead
  band, with the icon/name pushed to a second row. The bar now renders only for
  `selectSlot`; without it the actions ride on the identity row (right-aligned,
  aligned with the name). Multi-select admin mode (with `selectSlot`) is
  unchanged.
- **`Sheet` body now has default padding (`px-5 py-4`, matching its header).**
  Without it every consumer's sheet content sat flush against the panel edges
  (e.g. settings drawers with sliders touching the border).
- **`ThemeToggle` pill no longer shows a lopsided blank stretch in dark mode.**
  The Sun stayed in-flow while `scale-0` (still occupying layout) and the Moon
  was absolutely positioned against the button, so dark mode rendered the icon
  off-center beside an empty slot. Both icons now stack in one 14px slot; the
  pre-mount skeleton also shrank from `w-16` to the trigger's real footprint.
- **`TabsList` gained `max-w-full`** — as an `inline-flex` it sized to content,
  so a long tab strip dragged the page sideways on narrow screens instead of
  engaging its own `overflow-x-auto`.
- **Scrollbar thumb is token-based** (`--border-default`, hover
  `--border-strong`) instead of black-alpha, which was invisible on dark and
  true-black backgrounds.
- **Dark-mode readability of the shadcn `muted` bridge.** `--color-muted-foreground`
  and the `.text-label` utility mapped to `--text-muted` (#52525b in dark) —
  only 2.57:1, so every consumer label/caption/section-header that used
  `text-muted-foreground` (the shadcn convention for readable secondary text)
  washed out. Both now map to `--text-tertiary` (#71717a, ~4:1). Light mode is
  unchanged (its `--text-muted` already equals `--text-tertiary`). Fixes the
  app-wide "washed-out details" seen across consumer surfaces.
- **`Gauge` / `Slider` tracks were invisible in dark mode.** Both used
  `--color-muted` (= `--bg-elevated`) for the unfilled track, which blends into
  dark cards — the gauge ring and slider trough effectively disappeared. Now use
  `--color-border`.
- **`Slider` thumb no longer clips at the track extremes.** The Root gained
  `px-2.5` (half the 20px thumb) so a thumb at min/max stays inside its box
  instead of overflowing/clipping past the panel edge — very visible in narrow
  containers (e.g. a settings drawer on mobile).
- **`TabsTrigger` icon + label spacing.** Added `gap-1.5` so an icon child no
  longer sits flush against the label text.

### Changed
- **Content + chat stacks fully restyled in YunUI's flat design vocabulary.**
  Follow-up to the earlier token pass: every `src/content/*` and `src/chat/*`
  component now uses the flat design tokens and class API that the rest of YunUI
  (patterns / ai) uses — `--bg-elevated` / `--bg-card` / `--border-hairline` /
  `--border-default` / `--text-primary·secondary·tertiary` / `--accent` and the
  `.card` / `.badge` / `*-soft` classes — instead of the shadcn `@theme` aliases
  (`bg-muted` / `border-border` / `text-muted-foreground` / `bg-primary`) it was
  lifted from Agent with. This guarantees the content/chat surfaces match YunUI
  even inside consumer apps that define their own shadcn tokens.
- **`CodeBlock` rewritten to YunUI's original code-block design** — the `.card`
  container, window-chrome traffic-light dots, a language `.badge`,
  `--bg-elevated` header / `--bg-base` body and `--accent-subtle` hover buttons,
  matching `patterns/CodeBlock` (keeps Shiki highlighting). Was a divergent
  terminal-header design lifted from Agent.
- **`MarkdownRenderer` root is `not-prose`** — it styles every element itself, so
  a host `.prose` (Tailwind Typography) was double-styling the output (a second
  table frame + dead margins, shoved callout titles, code that looked different
  inside vs outside prose). The custom component map is now the single source of
  truth, immune to host prose.
- **Markdown links carry a persistent underline** (subtle `--border-default`,
  darkening on hover) so links read as links, not body text.
- **Content stack now speaks YunUI's design language.** `CalloutBlock` maps its
  GitHub admonition tones onto the semantic token utilities (`bg-info-soft` /
  `text-success` / `border-error-soft`, "important" → accent tokens) instead of
  hard-coded palette colors, so callouts re-theme with the design system.
  `CodeBlock` and `MarkdownRenderer` drop raw `bg-[#f6f8fa]` / `bg-green-100` /
  `bg-yellow-200` for `bg-muted` / `bg-success-soft` / `bg-warning-soft`.

### Fixed
- **Markdown callouts (`> [!NOTE]`) rendered as a raw blockquote** with the
  marker text showing — react-markdown emits a leading `"\n"` text node so the
  paragraph was never the first child. The blockquote handler now finds the first
  real element and preserves inline nodes, so callouts become `CalloutBlock`
  (which composes `Alert`).
- **Shiki code was double-spaced** — block `.line` spans separated by literal
  `"\n"` text nodes rendered an extra empty line under `white-space: pre`.
  `content.css` collapses the inter-line newlines while each `.line` keeps `pre`.
- **Emphasized code lines (`highlightLines`) were clipped and off-brand** — the
  highlight used indigo and, on horizontal scroll, only spanned the visible width
  (cutting mid-token). Now tinted with the host `--accent` (indigo fallback) and
  `code` is sized to its widest line so the highlight covers the whole row.
- **Task-list checkboxes rendered browser-grey** — a native checkbox tick is
  colored by CSS `accent-color`, not `text-*`; switched to `accent-(--accent)`.
- **Code blocks drew a nested "box-in-box"** — a leaked host/prose `code` style
  (border + radius + chip background) bled into Shiki's `<code>`. `content.css`
  now neutralizes it, so code sits flat on one clean surface.
- **Touch a11y** — code-block copy/edit buttons and `ChatMessage` hover actions
  were `opacity-0 group-hover` (invisible/unreachable on touch); now visible on
  coarse pointers (`opacity-100 md:opacity-0 md:group-hover:opacity-100`).
- **iOS focus-zoom** — `ChatComposer`'s textarea was `text-sm` (<16px); now
  `text-base md:text-sm` so mobile Safari doesn't zoom on focus.
- Aligned content surfaces to YunUI's radius language (`rounded-lg`→`rounded-xl`
  on callouts, code blocks, tables, details, mermaid, images), the composer focus
  state to the ring convention, and the last raw colors (`border-gray-300`,
  `bg-destructive/10`) to semantic utilities.
- **Content stack infinite render loop** — `MermaidDiagram` (stuck on
  "Rendering diagram…") and `MathRenderer` (CPU thrash) looped forever because
  `useContentT()` and the default adapter's `useT` returned a fresh function on
  every render, which was in those components' effect deps. `useT`/`useContentT`
  now return stable references, and the async effects no longer depend on the
  translator. Only surfaced under real rendering — caught by screenshot QA.
- **`ChatMessage` header collided badges with the timestamp on narrow widths** —
  a `flex items-center` header meant wrapping badges (e.g. a model chip plus a
  `GenerationStats` token/throughput/latency row) overlapped the right-aligned
  timestamp on mobile. The header now aligns to the top, wraps the name/badges
  group, and keeps the timestamp on the first line — clean at every width.
- **`ContentImage` spun forever when a `ChatMessageList` shared the page** — the
  lazy-load `IntersectionObserver` rooted itself at the first
  `[data-scroll-container="true"]` element (which `ChatMessageList` sets). If the
  image sat *outside* that list (the normal content + chat page), it never
  intersected, so the `src` was never assigned and the spinner never resolved.
  The observer now only uses that container as root when it actually contains the
  image, else falls back to the viewport. Caught by screenshot QA on the showcase.

### Added
- **`MermaidDiagram` is hand-drawn (Excalidraw-style) for every diagram type.**
  Uses Mermaid 11's native `look: "handDrawn"` for the types it supports
  (flowchart, state, class, ER…) and, for the ones it leaves straight (sequence,
  gantt, pie, journey, gitGraph, timeline, mindmap…), post-processes the SVG with
  a turbulence-displacement filter applied to strokes/shapes only (text stays
  crisp), so all diagrams read as a sketch.
- **`MermaidDiagram` click-to-zoom** — new `enableZoom` (default `true`) opens the
  diagram in a full-screen lightbox on a theme-matched panel (readable in light
  and dark). `ImageLightbox` now accepts arbitrary `children` (not just an
  `<img src>`), so any inline SVG can reuse its zoom/rotate/close controls.
- **Localizable labels for the last hardcoded strings** — `AreaChart`
  `noDataLabel`, `AudioPlayer` `labels` (play/pause/seek/download aria), and
  `ChatComposer` `sendLabel` / `stopLabel`, so every user-facing string in the
  new components is host-overridable.
- **`ChatComposer` `allowSendEmpty`** — allow sending with an empty textarea
  (e.g. when attachments alone form a valid message).
- **`ScrollArea` / `ScrollBar` (primitives)** — a styled, cross-browser custom
  scrollbar around any overflowing content (Radix-based). Adds
  `@radix-ui/react-scroll-area`.
- **`Card` sub-components** — `CardHeader`, `CardTitle`, `CardDescription`,
  `CardContent`, `CardFooter` for composing structured cards (previously `Card`
  was a single container).

### Docs / site
- **Showcase Content + Chat sections are now localized.** They were the only
  sections with hardcoded English section/demo titles + descriptions and nav
  labels; every string now flows through the `showcase` message namespace
  (en / zh-CN / zh-TW), matching every other section.
- **Showcase gained the missing demos** — a `GenerationStats` metric row in the
  chat assistant message (tokens / throughput / latency, beside the model badge)
  and a standalone `ContentImage` (a self-contained local SVG scene, so the
  lazy-loaded, click-to-zoom frame always renders without an external fetch).
- **SegmentedBar docs page no longer 500s** — its "Total and remainder" demo
  passed a live `formatValue` function inline from the (server-rendered) MDX,
  which React Server Components reject. Moved to a client demo component
  (`SegmentedBarLegendDemo`), matching the AreaChart pattern.
- **`Select` parts** — `SelectLabel`, `SelectSeparator`, `SelectScrollUpButton`,
  `SelectScrollDownButton` (round out the Radix Select surface).
- **`PopoverAnchor`** — position a Popover relative to a separate anchor element.
- **`Badge` structural variants** — `secondary`, `outline`, and `destructive`
  (alias of `error`) alongside the existing semantic variants, for
  shadcn-style call sites.
- **`@yuhuanowo/yunui/content` (new subpath) — the content-rendering stack.**
  Rich rendering for LLM/chat/doc content, extracted from the Agent (garvea)
  project (the most complete of our three apps) so all of them share one
  canonical implementation: `MarkdownRenderer` (GFM tables/task-lists, KaTeX
  math, Shiki code, Mermaid diagrams, GitHub-style callouts, heading anchors,
  lazy zoomable images), plus standalone `CodeBlock`/`InlineCode` (Shiki),
  `CalloutBlock`, `MathRenderer`/`InlineMath`/`BlockMath`, `MermaidDiagram`,
  `ContentImage` and `ImageLightbox`. Decoupled via props: `urlTransform`
  (rewrite image/link URLs) and `onCodeEdit` (open code in an editor). The heavy
  engines are **optional `peerDependencies`** (`react-markdown`, `remark-gfm`,
  `remark-math`, `rehype-raw`/`-katex`/`-slug`, `katex`, `shiki`, `mermaid`) and
  Shiki/Mermaid load on demand, so `content.js` itself stays ~36 KB. Ships
  `@yuhuanowo/yunui/content.css`; consumers also import `katex/dist/katex.min.css`.
- **`@yuhuanowo/yunui/chat` (new subpath) — the chat pattern.** Presentational,
  slot-based building blocks for AI chat UIs (no data/model types, no i18n):
  `ChatMessage` (avatar + header/badges + body + footer + hover actions),
  `ChatMessageList` (smart stick-to-bottom scroller), `ChatComposer`
  (auto-growing textarea, Enter-to-send, send/stop, attachment + toolbar slots)
  and `ChatHeader` (backdrop-blur shell with slots). Pairs with
  `@yuhuanowo/yunui/content`. No new dependencies.
- **`GenerationStats` (chat)** — a compact metric-pill row for an assistant
  message (tokens, throughput tok/s, latency, and any custom pills), sitting
  beside the model badge in a `ChatMessage` header. Presentational; the host
  formats and supplies the values.
- **`AreaChart` (primitive)** — an interactive line/area chart for a time series:
  smooth bezier curve, gradient area fill, dashed grid, and a hover guide with a
  value tooltip. Container-width (ResizeObserver), pure SVG. The "full" chart
  counterpart to `Sparkline`. Extracted from Yunxin's analytics charts so both
  apps (and Yunshu) share one canonical chart.
- **`Sparkline` (primitive)** — a tiny inline SVG line/area chart for a single
  number series (throughput, GPU utilization, latency), tone-colored and
  container-width. No chart library.
- **`Gauge` (primitive)** — a circular 0–100 percentage ring with a centered
  value or custom label; the arc color follows a semantic `tone`.
- **`SegmentedBar` (primitive)** — a proportional multi-segment bar toward a
  `total` (memory allocation, request mix) with an optional value legend.
  Complements `MetricBar`'s single fill.
- **`FileDropzone` (primitive)** — a drag-and-drop / click-to-browse upload
  target that reports files via `onFiles`; presentation + interaction only.
- **`AudioPlayer` (patterns)** — a compact controls bar around an HTML5
  `<audio>`: play/pause, seek, time, and an optional download button.
- **`MediaGallery` (patterns)** — one canonical result surface for generation
  pages: a grid/list of media results (image · video · audio) with per-item
  status (pending/processing/completed/failed), a progress bar, signed-URL
  expiry detection, and hover download/delete/preview. Extracted so Yunxin's
  image/video/audio galleries and Yunshu's generation pages share one component.
- Full docs (3 locales), showcase demos and prop tables for all of the above.
  Motivated by the Yunshu webui rewrite onto YunUI and the tri-repo unification.

## [0.2.15] - 2026-06-27

### Added
- **`PageLayout` (patterns)** — the standard full-height page shell: a navbar slot,
  a `flex-1` `<main>` offset (`pt-28`) to clear the fixed navbar, and a footer slot.
  Navbar/footer are passed as slots so the shell stays decoupled from their props;
  `hideFooter`, `transparentBg` and `mainClassName` cover the common variations.
  Extracted from Yunxin's hand-rolled shell (used by 8+ marketing pages).
- **Original OKLCH palette system — 24 palettes.** The design-token scheme layer is
  now generated from an in-house OKLCH model (`scripts/gen-tokens.mjs`) with
  perceptually-even ramps; added `teal`, `lime`, `amber`, `plum` and `fuchsia` (19 →
  24). The brand/accent/neutral roles can target any of them at runtime.
- **`YUNUI_THEME_PRESETS` — 12 curated multi-color themes.** Named
  `{brand, accent, neutral}` combos (Aurora, Sunset, Forest, Ocean, Grape, Ember,
  Lagoon, Blossom, Royal, Citrus, Orchid, Mono), exported with
  `YunUIThemePreset` / `YunUIThemePresetName`. Apply with `applyTheme(preset)`.
- **Theme-effect utilities** (in the stylesheet, token-driven so they restyle with
  the active brand/accent): `.bg-brand-gradient`, `.text-brand-gradient`,
  `.glow-brand`, `.glow-accent`, `.bg-brand-sheen`.

### Fixed
- **iOS Safari no longer zooms the page when focusing a field.** Mobile Safari
  auto-zooms when a focused input/textarea/select has font-size < 16px (our fields
  use `text-sm` = 14px). Added a touch-only (`hover:none` + `pointer:coarse`) rule
  flooring form fields at 16px; desktop keeps the 14px look. Verified in WebKit and
  Chromium under iPhone emulation.
- **Escape closes the `LanguageSwitcher` / `ThemeToggle` dropdowns (cross-browser).**
  They previously only closed on outside-click. Added Escape-to-close with focus
  return to the trigger — via a **document-level** listener, because WebKit/Safari
  on macOS doesn't focus a `<button>` on click, so a container `onKeyDown` would
  never receive the key (caught by testing in the WebKit engine). `CustomSelect`
  now focuses its trigger on mouse-open for the same reason, so its keyboard nav
  works in Safari too.
- **`Combobox` is keyboard-navigable.** Added ArrowUp/Down/Home/End/Enter listbox
  navigation, `role="listbox"`/`role="option"`/`aria-selected`, and
  `aria-activedescendant` — previously mouse-only.
- **Accessible names + ARIA on the dropdowns.** `aria-label` on the `ModelSelect` /
  `CustomSelect` / `Combobox` / `SearchInput` search fields (placeholder alone isn't
  a label); `aria-expanded`/`aria-haspopup` on the `ThemeToggle` trigger; the Navbar
  mobile-menu scrim is `aria-hidden`.
- **Navbar respects the iPhone safe area.** The fixed top bar uses
  `max(1.5rem, env(safe-area-inset-top))` so it clears the notch / Dynamic Island in
  standalone Safari (no change on desktop, where the inset is 0).
- **Horizontal scroll bars no longer scroll vertically on touch.** `overflow-x-auto`
  with the default `overflow-y: visible` makes a browser compute `overflow-y` to
  `auto` too, so the `ModelSelect` provider-filter row (and the `NavTabs` / `Tabs`
  bars) could be dragged up/down a few px on a phone. Added explicit
  `overflow-y-hidden overscroll-x-contain` to those single-row scrollers.
- **Unbreakable text no longer widens its row/card.** Added `truncate` to the
  `LinkRow` title, `SessionItem` detail, `ModelCard` developer label and the
  `Navbar` app name (with `min-w-0` on the logo link), so long ids / device strings
  / brand names ellipsize instead of pushing the layout past the viewport.
- **Hand-rolled dropdown panels stay inside the viewport.** `ModelSelect`,
  `CustomSelect`, `Combobox`, `LanguageSwitcher` and `ThemeToggle` positioned
  their floating panel with a plain `absolute` and no collision handling, so on
  narrow / mobile screens the panel (notably `ModelSelect`'s fixed `w-96`) spilled
  off the right edge and could run past the bottom. New `useAnchoredPosition` hook
  measures each panel against the viewport and applies a horizontal `marginLeft`
  nudge (margin, so it never fights framer-motion / `animate-in` transforms) plus a
  `maxHeight` cap paired with an internal `flex-1 min-h-0` scroll region. The Radix
  panels (`Select`, `DropdownMenu`, `Popover`) already flip/shift via Popper and are
  unchanged.

### Changed
- **All dropdown / select panels share the LanguageSwitcher look.** Unified every
  floating menu panel onto one chrome — `rounded-2xl border border-border
  bg-background/60 backdrop-blur-2xl shadow-lg shadow-black/5` — across `Select`,
  `CustomSelect`, `Combobox`, `DropdownMenu`, `Popover`, `ModelSelect` and the
  `Navbar` mobile menu (they previously diverged: square `rounded-xl`, opaque
  `bg-(--bg-elevated)` / `bg-popover`, weaker/absent blur, `shadow-md`/`shadow-2xl`).
  The selectable rows in `Select`/`CustomSelect`/`Combobox` now use the shared
  `.dropdown-item` class — the same left accent bar on hover/selection as the
  language picker, replacing per-component check-mark / tinted-background styles.
  `.dropdown-item` was extended to also drive Radix rows (keyboard
  `data-highlighted`, selected `data-state=checked`), so hand-rolled and Radix
  dropdowns render identically.
- **Palette values are now original.** The scheme primitives are regenerated from
  the OKLCH model rather than the previously vendored ramps, so semantic-token
  consumers may see subtle color shifts. The generator and all values are first-party.

## [0.2.14] - 2026-06-27

### Changed
- **Softer corner radii across the core surfaces.** Bumped the global component
  classes a notch rounder — `.btn` 12→14, `.btn-sm` 9→11, `.btn-lg` 14→16,
  `.card`/`.glass-card` 16→20, `.stat-card`/`.gradient-card`/`.glass-card-enhanced`
  20→24, `.input`/`.code-block` 12→14, `.badge` 6→8, `.nav-item`/`.nav-tab`/
  `.dropdown-item` 10→12. Literal px only — the Tailwind `--radius-*` namespace is
  deliberately untouched (defining it there hijacks every `rounded-*` utility).

### Fixed
- **True-black (OLED) surfaces are no longer invisible.** `--color-muted`/
  `--color-card` map to `--bg-elevated`/`--bg-card`, which true-black set to pure
  `#000` — so every `bg-muted`/`bg-card` fill (hover states, tiles, switch tracks,
  sticky headers, cards) vanished into the black page. Lifted elevated→`#141414`
  and card→`#0a0a0a` (page stays `#000`), so fills are visible while borders/rings
  still delineate.
- **`Switch` off-state is visible in true-black.** The unchecked track was
  `bg-transparent` with only a faint `--border-strong` outline (≈invisible on
  `#000`); it now carries a `bg-muted` fill so the track reads in every theme.
- **White ink on colored fills stays white in true-black.** Added `.text-pure-white`
  (immune to the true-black `.text-white`→`#d4d4d8` body-text dim) and used it for
  the `NotificationBell` count badge and `AvatarUploader` overlay icons, which were
  dropping to a low-contrast grey on their red / black fills.
- **`ConnectedAccountRow` provider badge sits on the avatar edge.** It was pinned
  to the bounding-box corner (`-bottom-1 -right-1`), floating off the circular
  avatar; now `bottom-0 right-0` so it overlaps the ring cleanly.
- **`ModelSelect` hover stutter (esp. Safari).** Each sticky group header added its
  own `backdrop-blur` on top of the panel's — 5 stacked `backdrop-filter` layers,
  which makes hover/scroll repaint janky. The header now uses a solid `bg-muted`
  fill (1 filter layer total).
- **`ModelSelect` provider group headers no longer render as a bright white box.**
  The sticky header laid its own `bg-popover/95` fill on top of the already
  translucent `bg-popover/90` panel, so the band stacked to a brighter/whiter
  surface — a hard square seam, very visible over a tinted page. It's now a
  rounded `rounded-xl` bar with a *muted* (not popover-white) fill that echoes
  the model rows — a deliberate on-brand label that still occludes scrolling
  rows, instead of a stray white box.
- **`ModelSelect` keyboard-highlight ring no longer sits on the top row by default.**
  The arrow-key highlight now starts at "no selection" (`-1`) instead of index `0`, so
  the white focus ring appears only once the user actually presses Up/Down — and clears
  on mouse move so it never competes with hover. `Enter` with nothing highlighted still
  picks the top result (classic combobox).
- **`Checkbox` no longer crashes when used uncontrolled.** `checked` now defaults
  to `false` and `onCheckedChange` is optional (guarded), so a display-only
  checkbox (no handler) renders instead of throwing on click.
- **`ModelManagerCard` no longer stretches to fit a long model name.** The name now
  carries `min-w-0 break-words`, so an unbreakable long name wraps inside the card
  instead of widening the whole column.
- **`.badge` is now an atomic unit.** Added `white-space: nowrap` + `flex-shrink: 0`
  so a badge keeps its icon and label on one line and wraps as a whole in a narrow
  flex column, instead of being squeezed until a CJK label breaks per-character.
- **`LanguageSwitcher` `pill` collapses to icon-only when space is tight.** The label
  is `hidden sm:inline` (icon + `aria-label` still convey the control), so the pill
  degrades to a round globe button on narrow widths instead of overflowing.

### Added
- **`SessionItem` (patterns)** — a row in an active-sessions / signed-in-devices
  list: device glyph, name with current / inactive badges, a `browser · OS` line,
  an IP + last-seen footer, and a revoke button. Host maps device→icon, formats
  the time, owns revoke.
- **`MetricBar` (patterns)** — a labelled row with a thin proportion bar for
  "top N" breakdowns (spend-by-provider, usage-by-category, storage-by-bucket):
  icon (or color dot) · label · right-aligned value · colored bar.
- **`InlineStatus` (primitive)** — a compact inline async-job status: a (spinning)
  icon plus a host-supplied label, or a percentage while running (`pending` /
  `processing` / `completed` / `failed`). Distinct from `StatusIndicator` (a
  presence dot) and `StatusBadge` (an approval pill).
- **`FeatureLockedState` (patterns)** — the centered "feature unavailable" screen
  (icon medallion · title · description · optional dashed restricted-note card),
  for rendering as a feature-flag fallback. Presentation only; the host gates.
- **`Banner` (patterns)** — a tinted, horizontal banner row (`info` / `warning` /
  `critical` / `success` / `neutral`) with an icon, title, inline description,
  meta, actions and an optional dismiss. One component for announcement, release
  and verification-style banners (distinct from the stacked `Alert` primitive).
- **`NotificationBell` / `NotificationItem` / `NotificationPanel` (patterns)** —
  presentational notification-center pieces: a bell trigger with an unread-count
  badge, a notification row (type-glyph slot · title · body · time, optional
  adapter-`Link` + hover dismiss), and the dropdown chrome (header, scrollable
  list with loading / empty states, footer slot). The host owns fetch / auth /
  polling / mark-as-read and the open state; copy is passed in.
- **`SimplePagination` (patterns)** — a prev / page-indicator / next pager for
  cursor- or has-more-style lists where the total page count isn't known (so
  `BlogPagination`'s numbered pages don't apply). Same ghost-button styling;
  `hasNext` drives the next button, `labels.page` renders the centre indicator.
- **`ModelManagerCard` (ai)** — a dense admin model row rendered as a card: header
  (select · icon · name + id chips · row actions), a 2-column labelled spec grid
  (provider, developer, type, status, context **or** resolution, max output, price
  in/out), and capability badges — every admin-table column present, top-to-bottom,
  so model management reads on any width instead of a wide scrolling table. All
  values are slots. Long, unbreakable names wrap inside the card.
- **`SettingRow` (patterns)** — one labelled row in a settings / preferences list:
  title · optional description · trailing control slot (a `Switch`, `Select`,
  button…). Stack several in a card; a bottom border divides them and the last
  one drops it. Presentation only — the host owns the control and its state.
- **`LinkRow` (patterns)** — a tappable row that links somewhere: leading icon ·
  title + description · trailing chevron. For support links, settings navigation,
  "manage X" entries. `external` opens a new-tab anchor; otherwise it routes
  through the adapter `Link`.
- **`ConnectedAccountRow` (patterns)** — a row in a connected-accounts /
  integrations list: a provider avatar (image, or a glyph in a ring) with a small
  provider badge overlay · name + optional sub-name · detail line · connected-time
  footer · unlink button. Host owns the unlink.
- **`AvatarUploader` (patterns)** — a clickable avatar that opens a file picker:
  shows the image or an initials fallback, a camera overlay on hover, and a spinner
  while uploading. `onSelectFile` hands back the chosen `File`; the host uploads.

## [0.2.13] - 2026-06-26

### Added
- **`ModelSelect` (ai)** — a generic, domain-agnostic searchable model picker:
  provider grouping, provider + capability filters, a pinned section, and a glassy
  dropdown. Consumers map their model type to `ModelSelectOption` (icon/badges/
  detail/meta are slots) and own pinning + filters via props — no app types,
  pricing or i18n leak into the design system. Selection uses YunUI's left-bar
  signature (a full bar when selected, a faint bar that slides in on hover, like
  the Sidebar). New exports: `ModelSelect`, `ModelSelectOption`,
  `ModelSelectFilter`, `ModelSelectLabels`.
- **`CapabilityIcon` (ai)** — the glyph-only capability indicator (the colored
  icon shown inline after a model name), built on the same shared capability
  config `CapabilitySelector` uses. Plus `isKnownCapability`. (The labelled pill
  `CapabilityBadge` already lived in `patterns`.) The capability config also
  gained `dark:` text variants, improving `CapabilitySelector` dark mode.
- **`StatCard` `compact` prop (patterns)** — the lighter `card p-4` tile for dense
  stat grids (keeps the dark-mode tone colors inline versions lacked).

### Changed
- **Unified glassy overlay surfaces** — `Dialog`, `Modal`, `DropdownMenu`, `Select`
  and `Sheet` now share the navbar's glassy treatment (`bg-…/90 backdrop-blur-xl`)
  instead of flat opaque slabs. `Sheet` is a floating, fully-rounded drawer.
- **Mobile-responsive layouts** — `PageHeader` / `MediaPageHeader` stack title and
  actions on small screens; `Grid` and `CapabilitySelector` ramp columns
  mobile-first; `Navbar`, `Footer`, `CodeBlock`, `Pagination` and `Table` were
  tightened for narrow viewports.

### Fixed
- **`<Table responsive>` no longer overflows on mobile.** The stacked card used a
  label-left / value-right row that pushed wide cell content (icons, badges, long
  names, action buttons) off the card and clipped it. Cells now stack
  label-above-value, full-width, so any content stays on-screen.
- **`azure` / `aws` / `bedrock` rendered GitHub's icon and the "GitHub Models"
  name** — a stale "served-via-GitHub-Models" shortcut. They now resolve to their
  own icon and proper display name.
- **`Pagination`** active-state and width on mobile (no stray overflow box on tap).

## [0.2.12] - 2026-06-25

### Changed
- **Brand icons now come from `@lobehub/icons-static-avatar` (MIT)** — the avatar
  variants (logo on a brand-colored rounded tile) instead of bare logos, so every
  provider/model icon reads as a consistent app-style tile in both light and dark
  (the previous bare SVGs looked "naked" on cards). `scripts/sync-icons.mjs` now
  vendors the FULL avatar set (309 brands) into `icons/providers/` and generates
  `PROVIDER_ICON_SLUGS`, so any brand Yunxin references (e.g. `opencode`, which was
  missing) resolves without a hand-maintained map entry. Mono-only / non-lobe
  brands keep their existing raster.

## [0.2.11] - 2026-06-25

### Fixed
- **Provider/model icons resolved to the wrong extension after the 0.2.10 lobe sync.**
  The sync rewrote 43+ rasters to `.svg` but `providerIconMap`/`modelIconMap` still
  named the old `.png`/`.webp`, so those icons 404'd and fell back to initials.
  `scripts/sync-icons.mjs` now also rewrites the filename literals in the icon maps
  to match the files on disk (75 entries corrected).

## [0.2.10] - 2026-06-25

### Added
- **Icon sync from `@lobehub/icons-static-svg` (MIT).** `scripts/sync-icons.mjs`
  pulls fresh brand-COLOR SVGs for providers/models/apps into `icons/`, so the
  set stops drifting — re-run `pnpm icons:sync` to refresh or add brands (alias
  map handles name differences; mono-only brands keep their raster to avoid the
  currentColor-in-dark-mode issue). 43 providers upgraded to vector this pass.
- **`<Table responsive>`** — dense, many-column tables stack each row into a
  labelled card below the `md` breakpoint instead of forcing a horizontal scroll,
  so they stay readable on narrow screens. Pair with **`<TableCell label="…">`**
  to label each value. (Wide screens render the normal table; pages should avoid
  forcing `whitespace-nowrap`/`min-width` on every column so it can fit the
  viewport.)
- `Checkbox` now accepts `checked="indeterminate"` (renders a dash) for partial
  select-all states.

### Changed
- **`Sheet` is now a general slide-in drawer**, shown on all screen sizes by
  default — it no longer hard-codes `lg:hidden`. Pass **`mobileOnly`** for the old
  hide-on-`lg`+ behavior (a drawer that only exists on mobile). Fixes the Sheet
  appearing to "not open" on desktop.

### Fixed
- **Safari rendering.** `PasswordInput`'s reveal toggle is now a flex child (it
  was absolutely positioned, which Safari pushed *outside* the field), and
  `NumberInput` hides the native number spinner via plain CSS in
  `styles/yunui.css` — the Tailwind `[&::-webkit-*]` arbitrary variants were
  ignored by Safari, so it showed a duplicate spinner next to the −/+ steppers.

## [0.2.9] - 2026-06-24

### Added
- `SearchInput` gains a **`size`** prop (`"sm" | "md"`, default `md`). `sm` is a
  compact 32px-tall variant for toolbars and dropdown filters (e.g. the model
  picker), keeping the same icon size so it reads as a smaller version, not a
  different control.
- `Combobox` gains **`creatableFilter`** (only offer the "create new" row for
  inputs passing a test) and **`creatableIcon`** (custom glyph for that row) — so
  consumers like Yunxin's icon-URL combobox can single-source from YunUI instead
  of forking the component.

## [0.2.8] - 2026-06-24

### Fixed
- **`.card-col` no longer sets `height: 100%`.** That explicit height overrode the
  grid's `align-items: stretch` and, when the grid's own height was indefinite
  (e.g. a centered flex container), collapsed each card to its content height — so
  the footer-pinning silently failed. Stretch alone is the robust path; footers now
  align in any grid context.

## [0.2.7] - 2026-06-24

### Added
- **`SearchInput`** — the canonical search field: a leading magnifier with the
  right padding (typed text never sits under the icon) plus an optional clear
  button. Uses `type="text"` + `role="searchbox"` so there's **no duplicate native
  ✕**, restores focus after clearing, and `onChange` returns the string directly.
  Replaces hand-rolled `<input> + absolute icon` search boxes.
- More common primitives: **`Separator`** (h/v divider), **`Alert`** (info/success/
  warning/error callout with icon + title), **`Tag`** (small, optionally removable
  label), and **`AvatarGroup`** (overlapping avatars with a "+N" overflow chip).
- Status & docs primitives: **`StatusIndicator`** (colored status dot + label,
  optional pulse), **`InlineCode`** (inline code span), and **`Steps`** (vertical
  progress stepper with done/active/upcoming states).
- **`.card-col` + `.card-footer`** CSS classes: lay a `.card` out as a column with
  its footer pinned to the bottom, so equal-height grid cards line their footers up
  regardless of body content. Single-sources the card-footer-alignment fix here
  (instead of per-consumer inline flex tweaks that keep regressing).

## [0.2.6] - 2026-06-24

### Added
- New primitives closing part of the breadth gap: **`PasswordInput`**
  (masked field + show/hide reveal toggle), **`NumberInput`** (−/+ steppers with
  min/max clamping), and **`Kbd`** (inline keyboard-key display). All additive,
  same styling/error API as `Input`.
- `useFocusTrap(ref, enabled)` hook. **`Modal` (and `ConfirmModal`/`DeleteConfirmModal`/
  `RegenerateConfirmModal`, which build on it) now trap focus** — focus moves into
  the dialog on open, Tab/Shift+Tab cycle inside it, and focus returns to the
  opener on close. Closes the a11y gap flagged in 0.2.5.

### Fixed
- Showcase "Code" tabs now match the rendered preview (Button shows all 7 variants;
  Radix Select shows 3 items) and use the real `@yuhuanowo/yunui` import specifier
  (the in-repo `yunui` alias only resolves inside this repo).

## [0.2.5] - 2026-06-24

### Added
- **Broad opt-in brand theming.** With `data-accent-source="brand"` (+ `data-brand`)
  on `<html>` — or `applyTheme({ accentSource: "brand", brand: "blue" })` — the brand
  color now flows across the whole UI, not just a couple of buttons: primary/accent
  buttons, the `--color-primary` active/selected states (Switch, Checkbox,
  RadioGroup, selected combobox/select rows…), Slider range + thumb, Progress fill,
  focus rings (`--color-ring`), and the `bg-accent`/`text-accent` utilities. Body
  text stays on `--color-foreground`, so readability is untouched. **Default
  monochrome is byte-identical** (the markers/overrides do nothing without the
  attribute; verified visually with a violet brand across the showcase).
  Also covers active **navigation indicators** (sidebar nav-item bar, NavTabs
  underline, Navbar active-link underline + Sign-up CTA) and the **Radix Tabs**
  active pill (translucent brand tint).
  Brand buttons use a **translucent** brand tint (keeps YunUI's glassy feel, not
  heavy solid blocks) and **render correctly in dark mode** (the brand button
  overrides are placed after the `.dark .btn-*` rules so they win in both modes).
- A live **"Live brand theming" switcher** in the showcase (Mono/Brand + palette
  swatches) that dogfoods `useYunUITheme` and re-themes the whole page on click.

### Changed
- **"Which one do I use" guidance** on the overlapping component families, via
  JSDoc (visible in IDE + props tables), so picking one no longer feels like a
  trap: 3 dialogs (`Dialog` = accessible default / `Modal` = styled prop-driven /
  `ConfirmModal*` = confirmations) and 4 selects (`Select` / `CustomSelect` /
  `Combobox` / `SegmentedSelect`), plus `Tabs` vs `NavTabs`. Non-breaking.
- Corrected `Modal`'s docstring to state it does **not** trap focus (use `Dialog`
  when keyboard focus containment matters) — was previously implied "accessible".
- Demarcated `@yuhuanowo/yunui/ai` as the **app-domain layer** (AI-gateway
  components), not general-purpose primitives — so the core surface reads as a
  clean design system (core → `.`, patterns → `/patterns`, app domain → `/ai`).

### Internal
- CI: bumped `actions/checkout` + `actions/setup-node` to v5 (Node 24).

## [0.2.4] - 2026-06-24

### Added
- **Opt-in brand accent** — bridge the legacy monochrome accent to the
  runtime token system. Set `data-accent-source="brand"` (+ `data-brand`) on
  `<html>`, or `applyTheme({ accentSource: "brand", brand: "blue" })`, to make
  accent-driven components (`.btn-accent`, `bg-accent`/`text-accent`, …) follow
  your brand color across every project. **Purely additive**: without the
  attribute the default monochrome look is byte-identical (verified by compiled
  CSS diff). New `YunUIAccentSource` type.

## [0.2.3] - 2026-06-24

### Added
- Bundled icon set expanded to the **full shared asset library** sourced from
  Yunxin: `providers` (88), `models` (171), `apps` (55), `paintings` (7),
  `search` (5) — 326 files. YunUI is now the single source of truth for these
  icons; any project can pull them from the package or via jsDelivr
  (`…/@yuhuanowo/yunui@0.2/icons/<category>/<name>`), instead of keeping its own
  copy.

## [0.2.2] - 2026-06-24

### Changed
- **AI icons are now bundled and served via CDN by default.** The package ships
  the provider/model icon set under `icons/`, and `iconBasePath` now defaults to
  jsDelivr (`https://cdn.jsdelivr.net/npm/@yuhuanowo/yunui@0.2/icons`) — so
  `ProviderIcon` / `ModelIcon` / `ModelCard` render with **zero setup**.
  - To self-host and extend with your own icons, copy the package's `icons/`
    into your app and set `iconBasePath` (e.g. `"/icons"`).
  - **Behavior change for self-hosting consumers** that relied on the old
    `/icons` default (e.g. Yunxin): set `iconBasePath: "/icons"` to keep using
    your own copy. `next/image` users: allow `cdn.jsdelivr.net` or self-host.

## [0.2.1] - 2026-06-24

### Added
- **Runtime design-token system** (`styles/tokens.css`, generated by
  `scripts/gen-tokens.mjs`): a layered 3-tier system — 19 palettes × 12 steps →
  role map → semantic — switchable at runtime via `data-brand` / `data-accent` /
  `data-neutral` on `<html>`. Exposed as Tailwind utilities
  (`bg-brand-solid-strong`, `text-accent-on-background-weak`, …) and a JS API
  (`applyTheme`, `useYunUITheme`, `YUNUI_PALETTES`). **Additive** — the default
  look is unchanged.
- `Button` `variant="brand"` — solid fill driven by the themeable brand token.
- `Footer` is now also re-exported from `@yuhuanowo/yunui/patterns`.
- Docs demos have a single source of truth: `<ComponentPreview>` code tabs are
  auto-derived from the rendered children (remark plugin), so the shown code
  can't drift from the live preview.

### Fixed
- **Marquee** rendered as static text — added the missing
  `--animate-marquee(-vertical)` `@theme` tokens + keyframes.
- **Accessibility/correctness**: `Input`/`Textarea` set `aria-invalid` /
  `aria-describedby` + disabled styling; `IconButton` sets `aria-label`;
  `SegmentedSelect` buttons are `type="button"` + `aria-pressed`;
  `Switch`/`Checkbox` gained focus-visible rings.
- **Crash fix**: AI icon helpers (`ProviderIcon` / `ModelIcon` / `getIconPath` /
  `getProviderName`) no longer throw on an undefined provider id; tightened the
  fuzzy id matcher (no more `"ai"` → OpenAI false positives); `ProviderIcon`
  falls back gracefully when an icon asset 404s.
- Honest README: cross-project sync lands on the next `pnpm up`, not "instantly".

### Developer experience
- `pnpm dev` now runs the lib watch + site dev together (`concurrently`); added
  `pnpm tokens` to regenerate the token CSS.

## [0.2.0] - 2026-06-23

### Added
- **Layout primitives** (the big layout-primitive gap): `Flex`, `Grid`, `Column`,
  `Row`, `Stack` — token-aware `gap`/`padding`/`align`/`justify`/`columns` via
  static class maps (Tailwind-compiler-safe).
- **`Accordion`** + **`RadioGroup`** (Radix-backed, full keyboard a11y).
- **Data display**: `Table` family (Table/Thead/Tbody/Tfoot/Tr/Th/Td + aliases),
  `Breadcrumb` family, controlled `Pagination` (ellipsis truncation, a11y labels).
- Tests for all of the above (141 total, up from 101).

### Fixed
- **`license` field corrected to `Apache-2.0`** to match the repo's LICENSE file.
  0.1.4–0.1.8 wrongly declared `MIT` in package metadata; this release fixes it.
- `CodeDemo` sample snippets use a generic `api.example.com` endpoint instead of
  a product-specific one.

## [0.1.8]

### Added
- JSDoc on ~150 public props + component descriptions across primitives,
  patterns, and ai entries — surfaces in editor IntelliSense (ships in `.d.ts`).
- Test suite expanded to 101 tests (from 21): interactive primitives (Switch,
  Checkbox, Slider, Tabs, Label), overlays/patterns (Modal, FAQ, Badge
  variants), and AI components (ModelCard, CapabilitySelector, IDBadge,
  ModelTypeIcon, Navbar, Footer). vitest setup stubs `ResizeObserver`.

### Changed
- `Button` variant aliases `default`/`red` documented as `@deprecated` (prefer
  `primary`/`destructive`); kept for backward compatibility.

## [0.1.7]

### Added
- `iconBasePath` adapter option — configure where `yunui/ai` icon assets are
  served (default `/icons`; point it at `/assets/icons`, a CDN origin, …).
  Resolves the out-of-box broken-image issue for non-default hosting. Custom
  `iconUrl` props still pass through untouched.
- `publint` packaging lint in CI + release.
- 3 tests for `ProviderIcon` icon-base resolution (21 tests total).

### Changed
- README icon caveat now documents the configurable `iconBasePath`.

## [0.1.6]

### Added
- `CHANGELOG.md` and a fuller README (install, Tailwind `@source`, adapters,
  exports, the AI icon-asset requirement, hooks, sync workflow).
- Test suite: vitest + Testing Library; 18 tests covering core primitives,
  `StatCard` variants, and `CustomSelect` keyboard/a11y.
- CI: `ci.yml` (typecheck + test + build + pack) and `release.yml`
  (tag `v*` → tokenless **OIDC trusted publishing** + provenance; no NPM_TOKEN).

### Changed
- `CustomSelect` is now an accessible combobox: ARIA roles
  (`combobox`/`listbox`/`option` + `aria-expanded`/`selected`/`activedescendant`)
  and full keyboard nav (↑/↓, Home/End, Enter, Escape, Tab) with
  highlight-into-view. Previously mouse-only.

### Fixed
- `site/` workspace dependency aliased to `@yuhuanowo/yunui` (broke after the
  package was scoped).

## [0.1.5]

### Added
- `yunui/ai`: `ModelTypeIcon`, `ProviderIconImg` (delegates to `ProviderIcon`),
  and `buttonVariants` (cva, for fumadocs-themed docs buttons).

### Notes
- `_deferred/ai-search` stays unexported — it is a full ai-sdk feature, not a
  reusable primitive, and would force `@ai-sdk/react` peer deps on the library.

## [0.1.4]

### Added
- Canonical `StatCard` with `tone` colors + `inline` and `valueFirst` layout
  variants (covers the dashboard / insights / analytics stat-card styles from
  one component).
- Built `dist/` is tracked in git so the package resolves over a git dependency
  without an install-time build.

### Changed
- `<Card>` now renders the `.card` utility class (matches the app-wide `.card`
  usages instead of bespoke inline classes).
- Package scoped to `@yuhuanowo/yunui` (the bare `yunui` name is blocked on npm).

## [0.1.0] – Initial extraction

- Yunxin's design system extracted into a standalone, versioned package:
  - `yunui` — atomic primitives (Button…DropdownMenu).
  - `yunui/css` — tokens, `@theme`, global classes, keyframes (3 themes).
  - `yunui/adapters` — `YunUIProvider`/`useYunUI` (Link/Image/router/i18n injection).
  - `yunui/patterns` — landing/blog/docs + layout components.
  - `yunui/ai` — Yunxin AI-domain components (prop-driven).
- tsup build → ESM + `.d.ts`, code-split shared adapter context, `"use client"`
  preserved, deps externalized at Yunxin's exact versions.

[Unreleased]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.19...HEAD
[0.2.19]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.18...v0.2.19
[0.2.18]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.17...v0.2.18
[0.2.17]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.16...v0.2.17
[0.2.16]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.15...v0.2.16
[0.2.15]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.14...v0.2.15
[0.2.14]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.13...v0.2.14
[0.2.13]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.12...v0.2.13
[0.2.12]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.11...v0.2.12
[0.2.11]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.10...v0.2.11
[0.2.10]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.9...v0.2.10
[0.2.9]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.8...v0.2.9
[0.2.8]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.7...v0.2.8
[0.2.7]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.6...v0.2.7
[0.2.6]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.5...v0.2.6
[0.2.5]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.4...v0.2.5
[0.2.4]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.3...v0.2.4
[0.2.3]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/YuhuanStudio/YunUI/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/YuhuanStudio/YunUI/compare/v0.1.8...v0.2.0
[0.1.8]: https://github.com/YuhuanStudio/YunUI/compare/v0.1.7...v0.1.8
[0.1.7]: https://github.com/YuhuanStudio/YunUI/compare/v0.1.6...v0.1.7
[0.1.6]: https://github.com/YuhuanStudio/YunUI/compare/v0.1.5...v0.1.6
[0.1.5]: https://github.com/YuhuanStudio/YunUI/compare/v0.1.4...v0.1.5
[0.1.4]: https://github.com/YuhuanStudio/YunUI/releases/tag/v0.1.4
[0.1.0]: https://github.com/YuhuanStudio/YunUI/releases/tag/v0.1.0
