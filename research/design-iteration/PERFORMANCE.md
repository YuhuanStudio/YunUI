# Performance

# In a host app (the current task)

Bench: `research/design-iteration/bench/` (`node build.mjs <out>`, then `node run.mjs <out> screens|catalog|growth`;
`THROTTLE=1|4`, `ENGINE=webkit`, `PHONE=1`, `ONLY=chat,lists`, `N=1000`, `VARIANT=plain|nomenu`, `MINUTES=10`;
`node medians.mjs <out.md> before=<dir> after=<dir>` for three runs each, in turns). It takes the built `dist` and the
shipped CSS as the README says, no StrictMode, and writes every prop inline as the owner's apps do.

**Which React a number comes from matters.** `build.mjs` takes the profiling build (for commit times and component
counts); `PROFILE=0 node build.mjs` takes what a host ships (for frames, busy time and long tasks). The profiling
build adds its own timers to every component, about a third of a long commit at 4x. The first table below is all
**profiling build**: its 668 and 181 dropped frames are not what a host sees (the production build drops about 2 in
the same 10 s stream at 200 messages). Chromium, CPU 4x, load 20-30, one run each.

| Case (profiling build) | Before | After |
| --- | --- | --- |
| Chat, 200 messages, everything inline: stream 80 tok/s for 10 s, commit / dropped frames | 8.9 ms / 668 | 3.2 ms / 181 |
| same, keystroke: commit / components drawn over 30 keys | 5.2 ms / 62 000 | 1.9 ms / 12 000 |
| Agent run, 150 tool rows, one data update: commit / components drawn over 10 updates | 6.4 ms / 14 150 | 2.1 ms / 2 260 |
| IconButton x100: mount / parent rerender (plain button 6 / 1.8) | 74.5 / 40.0 ms | 8.0 / 4.6 ms |
| Table, 1000 rows: check one row | 248 ms | 146 ms (menu in each row), 37 ms without the menu, 12 ms plain elements |
| Dashboard: data update, commit (median of 3, load 10) | 14.8 ms | 4.2 ms |
| Dashboard: hover across charts, dropped frames / longest task (median of 3) | 7 / 73 ms | 0 / none over 50 ms |

### Long transcripts

`AgentChat` wraps each message in `.yunui-chat-row`; `ChatMessageList` draws such a row once and then leaves it
`content-visibility: auto`, so its height is remembered. Production build, 4x, 1000 messages, median of 3 in turns,
off / on: fast scroll (900 px a frame) dropped 116 / 61 frames; stream of 5 s dropped 1181 / 714; reading scroll
(120 px a frame) 0 / 2. Checked in Chromium and WebKit at both sizes, same as before: stick to the bottom, walking up
moves nothing by a pixel, jump to a message, find, selection across rows, prepending.

Tried and dropped: an `IntersectionObserver` over the rows to un-mark the near ones (its own per-frame cost was more
than it saved), then finding them by halving on scroll (taking the mark off laid each row out again: fast scroll 179
dropped against 97 with no mark at all); a row store in place of `AgentChat`'s context (18.0 against 12.6 s of script
per 5 s of streaming). Windowing was not built.

Differences: what a host draws inside a message is clipped at the row's box grown by the list's padding once the row
has been drawn, and a `position: fixed` element inside a message (not portaled) is placed against the row. In a
browser with no scroll anchoring, a row not drawn since the window changed width may shift once when scrolled back to.

### Charts

- `TimeSeriesChart`: one `Intl.NumberFormat` (it made one per value: 155 ms of a 10-update run), time labels spaced
  from a sample of them, series compared by value, the lines apart from the cursor.
- `MetricChart`: the pointer snaps to the sample it reads, so moving within one draws nothing (a controlled group's
  host is told sample times); the live slide writes on the two moving groups, not the chart, in quarter pixels, sleeps
  between them and stops at the end of the plot.
- `ColumnChart`: the columns dim as one group. Dimming each by itself restyled all 500 on every frame of the fade, a
  61 ms recalculation on the first hover; no recalculation now passes 25 elements. The chosen column takes its full
  strength at once where it used to fade to it.
- No line is longer than two points a pixel. Dashboard screenshots are byte-identical before and after (Chromium and
  WebKit, light and dark, with and without a hover).
- `ColumnChart` past one column per 3 px lets a column stand for several samples, as high as the highest of them;
  the pointer reads that sample, the arrow keys still step through all. Per pointer move at 4x: 5000 values 79 ms
  before (10 047 elements, measured by another agent) and 3.1 ms after (528); 500 values 14 and 3.2 ms.

### Live values, floating panels, loaders

`LiveSparkline` moves in quarter pixels, sleeps for slow windows and stops off screen; `HugWidth` takes its first size
from the observer's report instead of measuring at each mount; `FloatingPanel` measures its content's natural height
and finds the clipping ancestors when sizes change, not on each scrolled frame (60 scrolled frames with a panel open:
179 layouts before, 59 after); `AgentLoading` writes its clock into the element instead of rendering ten times a
second, and only on screen.

### Over 2x of plain in the catalog, and why

Parent rerender with equal props, 100 instances, profiling build, 4x, ms (plain): TimeSeriesChart 33.7 (1.7),
AgentChat 18.4 (1.7), MetricChart 17 (2), AgentLoading 8.7 (2.4), ColumnChart 7.8 (1.5), ToolCallGroup 7.7 (1.6),
ThinkingBlock 7.6 (1), ChatMessageList 7.2 (1.4), AreaChart 6.8 (1.2), AgentTimeline 6 (1.6), ToolCall 5.5 (1.6).
This is each component's own body running again, 0.05 to 0.34 ms an instance at 4x: React skips it only behind
`memo`, which never matches for hosts that write data, labels and handlers inline, and these stand one or a few to a
page (rows of a transcript sit behind `AgentChat`'s own memo). MetricChart's mount (143 ms for 100, plain 56) is its
size observer, on-screen observer and group context per chart.

### All screens, before and after

**Production build.** `node medians.mjs`, three runs each in turns, medians. "Before" is the tree as this round found
it, "after" includes other agents' work of the same night (lazy menus, light controls, code on demand), so a row is
not one change's doing. Chromium at 4x and 1x, 390 px phone at 4x, WebKit (no throttle and no trace counts there).
`busyPct` is main-thread time over wall time. "hidden tab" opens a second page over the streaming one, which
headless Chromium does not fully treat as hidden.

Median of 3; load average while running 5-30. Each cell: before / after.

##### chromium4

| screen, step | renders | dropped | longest | inp | busyPct | layouts | styleMs |
| --- | --: | --: | --: | --: | --: | --: | --: |
| chat, mount: mount 503 / 605, nodes 6167 / 6367, listeners 14 / 14, observers 101 / 101 | | | | | | | |
| chat, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 2 | 0 / 0 | 0 / 0 |
| chat, type 30 keys | 12330 / 12930 | 0 / 0 | 0 / 0 | 64 / 32 | 34 / 33 | 32 / 32 | 17 / 23 |
| chat, stream 80/s for 10 s | 346622 / 364513 | 1 / 2 | 0 / 0 | 0 / 0 | 88 / 93 | 228 / 250 | 296 / 348 |
| chat, stream + typing | 219228 / 230329 | 1 / 0 | 0 / 0 | 40 / 32 | 95 / 93 | 208 / 195 | 261 / 245 |
| chat, fast scroll 200 messages | 528 / 528 | 0 / 0 | 0 / 0 | 0 / 0 | 52 / 44 | 25 / 127 | 26 / 53 |
| chat, hidden tab while streaming | 141075 / 148211 | 1 / 1 | 0 / 0 | 0 / 0 | 97 / 97 | 121 / 111 | 170 / 172 |
| chat, scroll up and back | 16 / 16 | 6 / 7 | 0 / 0 | 56 / 48 | 42 / 35 | 10 / 34 | 101 / 113 |
| agent, mount: mount 161 / 168, nodes 3360 / 3364, listeners 14 / 14, observers 1 / 1 | | | | | | | |
| agent, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 4 / 4 | 0 / 0 | 17 / 13 |
| agent, 10 data updates | 2260 / 2260 | 0 / 0 | 0 / 0 | 0 / 0 | 61 / 73 | 16 / 16 | 58 / 70 |
| dashboard, mount: mount 186 / 176, nodes 1341 / 1342, listeners 14 / 14, observers 6 / 6 | | | | | | | |
| dashboard, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| dashboard, 10 data updates | 1048 / 1048 | 10 / 3 | 0 / 0 | 0 / 0 | 60 / 51 | 47 / 52 | 119 / 148 |
| dashboard, hover across charts | 729 / 729 | 9 / 1 | 80 / 0 | 56 / 56 | 41 / 28 | 88 / 87 | 197 / 45 |
| lists, mount: mount 333 / 343, nodes 13023 / 13023, listeners 14 / 15, observers 4 / 4 | | | | | | | |
| lists, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| lists, sort | 14011 / 13011 | 19 / 18 | 234 / 221 | 0 / 0 | 99 / 99 | 1 / 1 | 112 / 110 |
| lists, filter, 3 keys | 29587 / 27476 | 23 / 21 | 86 / 83 | 96 / 96 | 51 / 50 | 4 / 4 | 3 / 4 |
| lists, select all | 16011 / 15011 | 41 / 38 | 576 / 558 | 464 / 448 | 80 / 100 | 1 / 1 | 416 / 421 |
| lists, check one row | 16009 / 15009 | 26 / 25 | 204 / 195 | 168 / 176 | 96 / 96 | 1 / 1 | 45 / 90 |
| lists, hover sweep over rows | 0 / 0 | 11 / 2 | 0 / 0 | 48 / 40 | 98 / 97 | 0 / 0 | 42 / 34 |
| lists, fast scroll | 0 / 0 | 37 / 34 | 0 / 0 | 40 / 32 | 66 / 65 | 0 / 0 | 70 / 67 |
| lists, open a row menu | 176 / 175 | 56 / 48 | 490 / 458 | 552 / 504 | 79 / 80 | 3 / 3 | 354 / 342 |
| forms, mount: mount 119 / 118, nodes 261 / 261, listeners 152 / 152, observers 11 / 1 | | | | | | | |
| forms, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| forms, type 10 keys | 9410 / 5810 | 0 / 0 | 0 / 0 | 32 / 16 | 24 / 17 | 10 / 10 | 5 / 4 |
| forms, toggle a switch | 941 / 581 | 0 / 0 | 0 / 0 | 24 / 16 | 51 / 48 | 0 / 0 | 5 / 3 |
| shell, mount: mount 77 / 62, nodes 160 / 160, listeners 152 / 152, observers 2 / 2 | | | | | | | |
| shell, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| shell, open dialog | 182 / 182 | 3 / 3 | 0 / 0 | 88 / 88 | 25 / 22 | 1 / 1 | 23 / 16 |
| shell, open sheet | 105 / 105 | 0 / 0 | 0 / 0 | 16 / 16 | 12 / 9 | 2 / 2 | 11 / 9 |
| shell, open palette | 109 / 109 | 2 / 1 | 0 / 0 | 16 / 16 | 30 / 25 | 3 / 3 | 35 / 30 |
| shell, palette type + arrows | 944 / 944 | 0 / 0 | 0 / 0 | 32 / 24 | 34 / 28 | 11 / 11 | 16 / 14 |
| shell, theme switch | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 61 / 78 | 0 / 0 | 14 / 13 |
| shell, brand switch | 95 / 95 | 0 / 0 | 0 / 0 | 0 / 0 | 58 / 47 | 0 / 0 | 11 / 10 |

##### chromium1

| screen, step | renders | dropped | longest | inp | busyPct | layouts | styleMs |
| --- | --: | --: | --: | --: | --: | --: | --: |
| chat, mount: mount 112 / 104, nodes 6167 / 6367, listeners 14 / 14, observers 101 / 101 | | | | | | | |
| chat, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 1 | 0 / 0 | 0 / 0 |
| chat, type 30 keys | 12330 / 12930 | 0 / 0 | 0 / 0 | 16 / 16 | 10 / 9 | 32 / 32 | 5 / 4 |
| chat, stream 80/s for 10 s | 346484 / 364327 | 0 / 0 | 0 / 0 | 0 / 0 | 27 / 23 | 218 / 235 | 86 / 76 |
| chat, stream + typing | 218528 / 230204 | 0 / 0 | 0 / 0 | 16 / 16 | 29 / 26 | 180 / 183 | 62 / 65 |
| chat, fast scroll 200 messages | 464 / 464 | 0 / 0 | 0 / 0 | 0 / 0 | 14 / 11 | 28 / 103 | 8 / 15 |
| chat, hidden tab while streaming | 140879 / 148070 | 0 / 0 | 0 / 0 | 0 / 0 | 30 / 25 | 103 / 105 | 42 / 40 |
| chat, scroll up and back | 24 / 16 | 0 / 0 | 0 / 0 | 40 / 40 | 13 / 11 | 9 / 34 | 26 / 27 |
| agent, mount: mount 39 / 38, nodes 3360 / 3364, listeners 14 / 14, observers 1 / 1 | | | | | | | |
| agent, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 1 / 1 | 0 / 0 | 5 / 6 |
| agent, 10 data updates | 2260 / 2260 | 0 / 0 | 0 / 0 | 0 / 0 | 15 / 18 | 10 / 11 | 14 / 16 |
| dashboard, mount: mount 39 / 38, nodes 1341 / 1342, listeners 14 / 14, observers 6 / 6 | | | | | | | |
| dashboard, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| dashboard, 10 data updates | 1054 / 1054 | 0 / 0 | 0 / 0 | 0 / 0 | 18 / 16 | 61 / 61 | 37 / 38 |
| dashboard, hover across charts | 729 / 729 | 0 / 0 | 0 / 0 | 48 / 48 | 14 / 10 | 89 / 87 | 55 / 16 |
| lists, mount: mount 80 / 88, nodes 13023 / 13023, listeners 14 / 15, observers 4 / 4 | | | | | | | |
| lists, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| lists, sort | 14011 / 13011 | 2 / 3 | 0 / 53 | 0 / 0 | 97 / 97 | 1 / 1 | 26 / 26 |
| lists, filter, 3 keys | 29587 / 27476 | 1 / 1 | 0 / 0 | 24 / 24 | 19 / 20 | 4 / 4 | 1 / 1 |
| lists, select all | 16011 / 15011 | 6 / 6 | 119 / 129 | 0 / 112 | 99 / 98 | 1 / 1 | 91 / 91 |
| lists, check one row | 16009 / 15009 | 7 / 8 | 0 / 0 | 56 / 64 | 97 / 94 | 1 / 1 | 57 / 51 |
| lists, hover sweep over rows | 0 / 0 | 0 / 0 | 0 / 0 | 32 / 32 | 25 / 22 | 0 / 0 | 9 / 9 |
| lists, fast scroll | 0 / 0 | 0 / 0 | 0 / 0 | 32 / 32 | 19 / 22 | 0 / 0 | 16 / 19 |
| lists, open a row menu | 176 / 175 | 7 / 8 | 96 / 105 | 104 / 112 | 39 / 41 | 3 / 3 | 77 / 81 |
| forms, mount: mount 30 / 27, nodes 261 / 261, listeners 152 / 152, observers 11 / 1 | | | | | | | |
| forms, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| forms, type 10 keys | 9410 / 5810 | 0 / 0 | 0 / 0 | 16 / 16 | 6 / 6 | 10 / 10 | 1 / 1 |
| forms, toggle a switch | 941 / 581 | 0 / 0 | 0 / 0 | 0 / 0 | 19 / 15 | 0 / 0 | 1 / 1 |
| shell, mount: mount 17 / 15, nodes 160 / 160, listeners 152 / 152, observers 2 / 2 | | | | | | | |
| shell, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| shell, open dialog | 182 / 182 | 0 / 0 | 0 / 0 | 48 / 48 | 12 / 11 | 1 / 1 | 5 / 4 |
| shell, open sheet | 105 / 105 | 0 / 0 | 0 / 0 | 16 / 16 | 3 / 3 | 2 / 2 | 3 / 3 |
| shell, open palette | 110 / 110 | 0 / 0 | 0 / 0 | 24 / 16 | 7 / 7 | 3 / 3 | 8 / 8 |
| shell, palette type + arrows | 944 / 944 | 0 / 0 | 0 / 0 | 16 / 24 | 10 / 9 | 11 / 11 | 4 / 3 |
| shell, theme switch | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 37 / 48 | 0 / 0 | 3 / 3 |
| shell, brand switch | 95 / 95 | 0 / 0 | 0 / 0 | 0 / 0 | 27 / 29 | 0 / 0 | 2 / 2 |

##### phone4

| screen, step | renders | dropped | longest | inp | busyPct | layouts | styleMs |
| --- | --: | --: | --: | --: | --: | --: | --: |
| chat, mount: mount 601 / 503, nodes 6233 / 6433, listeners 14 / 14, observers 102 / 102 | | | | | | | |
| chat, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 3 | 0 / 0 | 0 / 0 |
| chat, type 30 keys | 12330 / 12930 | 0 / 0 | 0 / 0 | 32 / 32 | 34 / 31 | 32 / 32 | 21 / 18 |
| chat, stream 80/s for 10 s | 346950 / 364886 | 16 / 19 | 211 / 171 | 0 / 0 | 89 / 92 | 264 / 284 | 308 / 345 |
| chat, stream + typing | 218839 / 230570 | 1 / 1 | 0 / 0 | 32 / 32 | 94 / 99 | 231 / 262 | 241 / 347 |
| chat, fast scroll 200 messages | 552 / 560 | 0 / 0 | 0 / 0 | 0 / 0 | 40 / 53 | 28 / 139 | 22 / 58 |
| chat, hidden tab while streaming | 141451 / 148592 | 5 / 0 | 0 / 0 | 0 / 0 | 98 / 99 | 164 / 156 | 213 / 200 |
| chat, scroll up and back | 0 / 24 | 1 / 0 | 0 / 0 | 0 / 0 | 15 / 9 | 0 / 3 | 0 / 2 |
| agent, mount: mount 173 / 180, nodes 3360 / 3364, listeners 14 / 14, observers 1 / 1 | | | | | | | |
| agent, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 8 / 7 | 0 / 0 | 12 / 15 |
| agent, 10 data updates | 2260 / 2260 | 1 / 0 | 0 / 0 | 0 / 0 | 97 / 93 | 19 / 19 | 73 / 63 |
| dashboard, mount: mount 198 / 158, nodes 1323 / 1324, listeners 14 / 14, observers 6 / 6 | | | | | | | |
| dashboard, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| dashboard, 10 data updates | 1048 / 1048 | 12 / 2 | 0 / 0 | 0 / 0 | 68 / 49 | 45 / 53 | 146 / 134 |
| dashboard, hover across charts | 145 / 145 | 1 / 1 | 0 / 0 | 64 / 48 | 14 / 13 | 26 / 26 | 29 / 27 |
| lists, mount: mount 371 / 363, nodes 13023 / 13023, listeners 14 / 15, observers 4 / 4 | | | | | | | |
| lists, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 1 / 1 | 0 / 0 | 0 / 0 |
| lists, sort | 14011 / 13011 | 21 / 22 | 263 / 270 | 0 / 0 | 99 / 99 | 1 / 1 | 130 / 132 |
| lists, filter, 3 keys | 29587 / 27476 | 22 / 26 | 84 / 105 | 96 / 128 | 56 / 55 | 4 / 4 | 3 / 3 |
| lists, select all | 16011 / 15011 | 43 / 41 | 607 / 599 | 0 / 0 | 100 / 99 | 1 / 1 | 430 / 426 |
| lists, check one row | 16009 / 15009 | 45 / 43 | 257 / 260 | 216 / 216 | 96 / 96 | 1 / 1 | 108 / 103 |
| lists, hover sweep over rows | 0 / 0 | 1 / 1 | 0 / 0 | 48 / 48 | 51 / 50 | 0 / 0 | 0 / 0 |
| lists, fast scroll | 0 / 0 | 36 / 22 | 71 / 71 | 0 / 0 | 55 / 50 | 0 / 0 | 0 / 0 |
| lists, open a row menu | 176 / 175 | 59 / 55 | 618 / 543 | 624 / 600 | 79 / 83 | 3 / 3 | 390 / 375 |
| forms, mount: mount 146 / 107, nodes 261 / 261, listeners 152 / 152, observers 11 / 1 | | | | | | | |
| forms, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| forms, type 10 keys | 9410 / 5810 | 0 / 0 | 0 / 0 | 32 / 24 | 22 / 19 | 10 / 10 | 5 / 4 |
| forms, toggle a switch | 941 / 581 | 0 / 0 | 0 / 0 | 24 / 24 | 55 / 55 | 0 / 0 | 4 / 5 |
| shell, mount: mount 70 / 66, nodes 160 / 160, listeners 152 / 152, observers 2 / 2 | | | | | | | |
| shell, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| shell, open dialog | 182 / 182 | 2 / 2 | 0 / 0 | 72 / 72 | 22 / 24 | 1 / 1 | 12 / 16 |
| shell, open sheet | 105 / 105 | 0 / 0 | 0 / 0 | 16 / 16 | 9 / 10 | 3 / 3 | 9 / 10 |
| shell, open palette | 109 / 109 | 1 / 1 | 0 / 0 | 16 / 16 | 26 / 24 | 4 / 4 | 32 / 35 |
| shell, palette type + arrows | 944 / 944 | 0 / 0 | 0 / 0 | 24 / 24 | 28 / 32 | 11 / 11 | 12 / 13 |
| shell, theme switch | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 49 / 48 | 0 / 0 | 10 / 12 |
| shell, brand switch | 95 / 95 | 0 / 0 | 0 / 0 | 0 / 0 | 79 / 68 | 0 / 0 | 11 / 13 |

##### webkit

| screen, step | renders | dropped | longest | inp | busyPct | layouts | styleMs |
| --- | --: | --: | --: | --: | --: | --: | --: |
| chat, mount: mount 189 / 177, nodes 6167 / 6367, listeners 14 / 14, observers 101 / 101 | | | | | | | |
| chat, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| chat, type 30 keys | 12330 / 12930 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |
| chat, stream 80/s for 10 s | 346958 / 364867 | 2 / 2 | 0 / 0 | 0 / 0 |  |  |  |
| chat, stream + typing | 219402 / 230750 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |
| chat, fast scroll 200 messages | 520 / 120 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| chat, hidden tab while streaming | 141270 / 148480 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| chat, scroll up and back | 8 / 40 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |
| agent, mount: mount 48 / 55, nodes 3360 / 3364, listeners 14 / 14, observers 1 / 1 | | | | | | | |
| agent, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| agent, 10 data updates | 2260 / 2260 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| dashboard, mount: mount 53 / 50, nodes 1341 / 1342, listeners 14 / 14, observers 6 / 6 | | | | | | | |
| dashboard, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| dashboard, 10 data updates | 1054 / 1054 | 1 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| dashboard, hover across charts | 729 / 729 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |
| lists, mount: mount 169 / 178, nodes 13023 / 13023, listeners 14 / 15, observers 4 / 4 | | | | | | | |
| lists, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| lists, sort | 14011 / 13011 | 9 / 9 | 0 / 0 | 0 / 0 |  |  |  |
| lists, filter, 3 keys | 29587 / 27476 | 8 / 7 | 0 / 0 | 32 / 32 |  |  |  |
| lists, select all | 16011 / 15011 | 7 / 7 | 0 / 0 | 0 / 152 |  |  |  |
| lists, check one row | 16009 / 15009 | 2 / 1 | 0 / 0 | 64 / 40 |  |  |  |
| lists, hover sweep over rows | 0 / 0 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |
| lists, fast scroll | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| lists, open a row menu | 176 / 175 | 17 / 17 | 0 / 0 | 208 / 208 |  |  |  |
| forms, mount: mount 38 / 30, nodes 261 / 261, listeners 152 / 152, observers 11 / 1 | | | | | | | |
| forms, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| forms, type 10 keys | 9410 / 5810 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |
| forms, toggle a switch | 941 / 581 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |
| shell, mount: mount 21 / 20, nodes 160 / 160, listeners 152 / 152, observers 2 / 2 | | | | | | | |
| shell, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| shell, open dialog | 182 / 182 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |
| shell, open sheet | 110 / 110 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |
| shell, open palette | 110 / 110 | 1 / 1 | 0 / 0 | 24 / 32 |  |  |  |
| shell, palette type + arrows | 944 / 944 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |
| shell, theme switch | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| shell, brand switch | 95 / 95 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |

The same chat with 1000 messages:

Median of 3; load average while running 9-21. Each cell: before / after.

##### chromium4

| screen, step | renders | dropped | longest | inp | busyPct | layouts | styleMs |
| --- | --: | --: | --: | --: | --: | --: | --: |
| chat, mount: mount 2126 / 2124, nodes 30709 / 31709, listeners 14 / 14, observers 503 / 503 | | | | | | | |
| chat, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| chat, type 30 keys | 60330 / 63330 | 26 / 32 | 54 / 64 | 104 / 112 | 65 / 68 | 32 / 32 | 16 / 19 |
| chat, stream 80/s for 10 s | 1630859 / 1712992 | 1879 / 1185 | 63 / 68 | 0 / 0 | 100 / 100 | 596 / 598 | 768 / 786 |
| chat, stream + typing | 1023949 / 1060853 | 1467 / 921 | 71 / 62 | 128 / 88 | 100 / 100 | 496 / 503 | 607 / 655 |
| chat, fast scroll 200 messages | 776 / 760 | 114 / 56 | 54 / 0 | 0 / 0 | 98 / 98 | 44 / 181 | 32 / 124 |
| chat, hidden tab while streaming | 656043 / 689082 | 941 / 620 | 58 / 57 | 0 / 0 | 100 / 100 | 313 / 317 | 375 / 419 |
| chat, scroll up and back | 8 / 8 | 55 / 26 | 72 / 0 | 80 / 48 | 73 / 55 | 10 / 34 | 102 / 143 |

##### webkit

| screen, step | renders | dropped | longest | inp | busyPct | layouts | styleMs |
| --- | --: | --: | --: | --: | --: | --: | --: |
| chat, mount: mount 677 / 602, nodes 30709 / 31709, listeners 14 / 14, observers 503 / 503 | | | | | | | |
| chat, idle 5 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |  |  |  |
| chat, type 30 keys | 60330 / 63330 | 2 / 2 | 0 / 0 | 24 / 24 |  |  |  |
| chat, stream 80/s for 10 s | 1606470 / 1708357 | 17 / 11 | 0 / 0 | 0 / 0 |  |  |  |
| chat, stream + typing | 1012267 / 1065247 | 21 / 11 | 0 / 0 | 48 / 40 |  |  |  |
| chat, fast scroll 200 messages | 776 / 88 | 0 / 1 | 0 / 0 | 0 / 0 |  |  |  |
| chat, hidden tab while streaming | 654892 / 687819 | 5 / 5 | 0 / 0 | 0 / 0 |  |  |  |
| chat, scroll up and back | 8 / 56 | 0 / 0 | 0 / 0 | 16 / 16 |  |  |  |

### Ten minutes of opening and closing

Production build, `MINUTES=10 node run.mjs <out> growth`: 731 rounds of dialog, sheet, palette, hover, theme and
brand switch. Heap 5.3 MB at the start and 8.4-8.6 MB from minute 2 to the end, 223 nodes, 348 listeners (152 on the
window), all flat. No Escape was missed in this run; one earlier run stopped at minute 6 on a layer that had not
closed within 30 s, not reproduced.

Found and not fixed yet:

1. `TextShimmer` animates `background-position` (paint while an agent runs).
2. `Table` cells, `Checkbox`, `Badge` redrawn for all rows: 25 ms of the 37 over plain.
3. A thread of 1000 messages still costs React work over every row on each streamed word (not windowed).
4. Forms, 60 fields: one keystroke in the parent's state redraws 900 components (10-11 ms commit).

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

The text shimmer is now two moving windows over still copies of the label (the sweep's resting colour and its peak),
each with a counter-moving copy inside: transforms only. Frames held at the same times beside the old stylesheet
(`shim.mjs`, both engines, light, dark, true black, brand, truncated, right to left, emoji, a host text colour,
reduced motion) differ in glyph anti-aliasing, and in one way on purpose or at least knowingly: a colour emoji now
stays in colour where it was filled with the sweep's grey. A label is one line (it truncates), so there is no wrapped
case.

### Screenshots

Every English docs page, `/` and `/showcase` (218 of 221 loaded), the same DOM rendered with the old and the new
stylesheet (`shots-css/cmp.mjs`, `cmp-shim.mjs`), 1440px, light, dark, true black and a brand, both engines.
Differences left: shimmering labels (6-160 pixels of anti-aliasing each); one to four pixel noise on five pages; in
true black, MembershipCard, where the old attribute selectors painted a `bg-white/8` chip solid white and a
`text-white/45` label solid. One WebKit light `/docs/chat` frame differed by a reflow that did not repeat in the
other themes.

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

Avoidable, in order: Shiki's static core (above); KaTeX for hosts with no formulas (needs a design decision);
`react-remove-scroll` and floating-ui arrive with anything that opens a Radix popover, which is what they are for.
Icon tables are small (`ProviderIcon` 4.6 KB). "Before" and "now" differ for some rows because of other work on the
same branch, not because of anything here.

### Every public export alone (KB min+gzip; parts: KB min of the 25 largest modules)

| Export | entry | before | now | made of |
| --- | --- | --- | --- | --- |
| MarkdownRenderer | content | 278.4 | 280.4 | yunui 569, other deps 44, tailwind-merge 27 |
| AgentChat | ai | 89.7 | 95.6 | yunui 163, tailwind-merge 27 |
| BlockMath | content | 86.6 | 86.6 | yunui 267, tailwind-merge 27 |
| InlineMath | content | 86.6 | 86.6 | yunui 267, tailwind-merge 27 |
| MathRenderer | content | 86.6 | 86.6 | yunui 267, tailwind-merge 27 |
| CodeBlock | content | 70.0 | 70.8 | yunui 138, other deps 30, tailwind-merge 27 |
| CodeBlock | code | 69.8 | 70.7 | yunui 138, other deps 30, tailwind-merge 27 |
| ChatComposer | chat | 63.7 | 65.8 | yunui 130, tailwind-merge 27 |
| AgentCompare | ai | 42.6 | 45.6 | yunui 87, tailwind-merge 27 |
| AgentReply | ai | 42.3 | 45.3 | yunui 87, tailwind-merge 27 |
| AutomationSentence | ai | 43.9 | 44.2 | yunui 87, tailwind-merge 27 |
| CustomSelect | index | 43.6 | 44.0 | yunui 85, tailwind-merge 27 |
| ModelMultiSelect | pickers | 42.8 | 43.1 | yunui 83, tailwind-merge 27 |
| ModelSelect | pickers | 42.8 | 43.1 | yunui 83, tailwind-merge 27 |
| Picker | index | 42.2 | 42.5 | yunui 83, tailwind-merge 27 |
| SettingsShell | patterns | 40.8 | 41.1 | yunui 81, tailwind-merge 27 |
| MotionSpan | motion | 39.9 | 39.9 | yunui 75 |
| MotionDiv | motion | 39.9 | 39.9 | yunui 75 |
| ContextMeter | ai | 36.6 | 37.7 | yunui 69, tailwind-merge 27 |
| DropdownMenuContent | index | 35.6 | 36.9 | yunui 73, tailwind-merge 27 |
| DatePicker | index | 36.0 | 36.7 | yunui 67, tailwind-merge 27 |
| SelectContent | index | 36.5 | 36.5 | yunui 72, tailwind-merge 27 |
| DropdownMenuSubContent | index | 34.8 | 34.8 | yunui 68, tailwind-merge 27 |
| MediaGallery | patterns | 34.1 | 34.3 | yunui 66, tailwind-merge 27 |
| PopoverContent | index | 30.2 | 32.1 | yunui 60, tailwind-merge 27 |
| GenerationStats | chat | 30.7 | 31.5 | yunui 61, tailwind-merge 27 |
| InlineCitation | content | 29.0 | 29.8 | yunui 56, tailwind-merge 27 |
| UsageDialog | ai | 29.4 | 29.6 | yunui 52, tailwind-merge 27 |
| StatusPill | patterns | 27.5 | 28.3 | yunui 56, tailwind-merge 27 |
| ToolbarItem | index | 27.5 | 28.2 | yunui 55, tailwind-merge 27 |
| IconButton | index | 27.5 | 28.2 | yunui 55, tailwind-merge 27 |
| MermaidDiagram | content | 27.0 | 27.4 | yunui 46, tailwind-merge 27 |
| TooltipContent | index | 25.1 | 25.1 | yunui 46, tailwind-merge 27 |
| ContentImage | content | 24.3 | 24.4 | yunui 41, tailwind-merge 27 |
| TraceTimeline | patterns | 23.8 | 24.0 | yunui 42, tailwind-merge 27 |
| MetricChart | charts | 23.7 | 23.8 | yunui 38, tailwind-merge 27 |
| ShortcutSheet | patterns | 23.8 | 23.8 | yunui 38, tailwind-merge 27 |
| ApprovalQuestion | ai | 23.3 | 23.7 | yunui 41, tailwind-merge 27 |
| ImageLightbox | content | 22.9 | 23.0 | yunui 38, tailwind-merge 27 |
| QuizCard | ai | 23.0 | 23.0 | yunui 39, tailwind-merge 27 |
| DialogContent | index | 22.2 | 22.2 | yunui 35, tailwind-merge 27 |
| AudioPlayer | patterns | 20.5 | 20.5 | yunui 32, tailwind-merge 27 |
| Toaster | index | 18.9 | 18.9 | yunui 36, tailwind-merge 27 |
| AgentTimeline | ai | 16.9 | 18.9 | yunui 28, tailwind-merge 27 |
| SegmentedMultiSelect | index | 18.8 | 18.8 | yunui 29, tailwind-merge 27 |
| SegmentedSelect | index | 18.8 | 18.8 | yunui 29, tailwind-merge 27 |
| SegmentedTray | index | 18.8 | 18.8 | yunui 29, tailwind-merge 27 |
| Segmented | index | 18.8 | 18.8 | yunui 29, tailwind-merge 27 |
| Slider | index | 18.4 | 18.4 | yunui 28, tailwind-merge 27 |
| Navbar | patterns | 18.0 | 18.0 | tailwind-merge 27, yunui 23 |
| SelectTrigger | index | 17.9 | 17.9 | tailwind-merge 27, yunui 24 |
| Combobox | index | 16.6 | 17.6 | tailwind-merge 27, yunui 23 |
| DropdownMenuSubTrigger | index | 17.6 | 17.6 | tailwind-merge 27, yunui 24 |
| RadioGroupItem | index | 17.3 | 17.3 | tailwind-merge 27, yunui 25 |
| SelectScrollDownButton | index | 17.3 | 17.3 | tailwind-merge 27, yunui 23 |
| SelectScrollUpButton | index | 17.2 | 17.2 | tailwind-merge 27, yunui 23 |
| DialogOverlay | index | 17.1 | 17.1 | tailwind-merge 27, yunui 23 |
| CodeDemo | patterns | 16.5 | 17.0 | tailwind-merge 27, yunui 21 |
| SelectItem | index | 16.7 | 16.7 | tailwind-merge 27, yunui 23 |
| AgentJobCard | ai | 16.4 | 16.5 | tailwind-merge 27, yunui 21 |
| CodeBlock | patterns | 15.9 | 16.4 | tailwind-merge 27, yunui 19 |
| TimeSeriesChart | index | 16.4 | 16.4 | tailwind-merge 27, yunui 19 |
| DropdownMenuCheckboxItem | index | 16.2 | 16.2 | tailwind-merge 27, yunui 21 |
| DropdownMenuRadioItem | index | 16.2 | 16.2 | tailwind-merge 27, yunui 21 |
| TabsList | index | 16.2 | 16.2 | tailwind-merge 27, yunui 22 |
| DropdownMenuItem | index | 16.2 | 16.2 | tailwind-merge 27, yunui 21 |
| RadioGroup | index | 16.1 | 16.1 | tailwind-merge 27, yunui 21 |
| CommandPalette | index | 16.0 | 16.1 | tailwind-merge 27, yunui 19 |
| ScrollArea | index | 16.0 | 16.0 | tailwind-merge 27, yunui 24 |
| ThemeToggle | index | 16.0 | 16.0 | tailwind-merge 27, yunui 17 |
| RegenerateConfirmModal | index | 15.8 | 15.8 | tailwind-merge 27, yunui 18 |
| DeleteConfirmModal | index | 15.8 | 15.8 | tailwind-merge 27, yunui 18 |
| ConfirmModal | index | 15.7 | 15.8 | tailwind-merge 27, yunui 18 |
| StreamingText | chat | 15.6 | 15.8 | tailwind-merge 27, yunui 18 |
| SelectLabel | index | 15.6 | 15.6 | tailwind-merge 27, yunui 20 |
| SelectSeparator | index | 15.6 | 15.6 | tailwind-merge 27, yunui 20 |
| AccountMenu | ai | 15.3 | 15.3 | tailwind-merge 27, yunui 16 |
| Accordion | index | 15.3 | 15.3 | tailwind-merge 27, yunui 19 |
| ToolCall | ai | 14.7 | 15.3 | tailwind-merge 27, yunui 17 |
| AccordionTrigger | index | 15.2 | 15.2 | tailwind-merge 27, yunui 17 |
| ModelCard | model-card | 15.2 | 15.2 | tailwind-merge 27, yunui 16 |
| BlogPostHeader | patterns | 15.2 | 15.2 | tailwind-merge 27, yunui 16 |
| TabsTrigger | index | 15.2 | 15.2 | tailwind-merge 27, yunui 18 |
| ScrollBar | index | 15.0 | 15.0 | tailwind-merge 27, yunui 20 |
| AccordionContent | index | 14.9 | 14.9 | tailwind-merge 27, yunui 18 |
| TabsContent | index | 14.7 | 14.7 | tailwind-merge 27, yunui 17 |
| ContextCards | chat | 14.6 | 14.6 | tailwind-merge 27, yunui 15 |
| CapabilityBadge | patterns | 14.5 | 14.6 | tailwind-merge 27, yunui 17 |
| DropdownMenuLabel | index | 14.5 | 14.5 | tailwind-merge 27, yunui 16 |
| Modal | index | 14.5 | 14.5 | tailwind-merge 27, yunui 15 |
| DropdownMenuSeparator | index | 14.5 | 14.5 | tailwind-merge 27, yunui 16 |
| CredentialSetup | ai | 14.3 | 14.3 | tailwind-merge 27, yunui 14 |
| Heatmap | index | 13.9 | 14.1 | tailwind-merge 27, yunui 13 |
| ThinkingBlock | ai | 14.0 | 14.0 | tailwind-merge 27, yunui 14 |
| BrandTile | patterns | 14.0 | 14.0 | tailwind-merge 27, yunui 12 |
| SelectionActions | ai | 13.8 | 13.9 | tailwind-merge 27, yunui 13 |
| ChatAttachment | chat | 13.7 | 13.7 | tailwind-merge 27, yunui 13 |
| ColumnChart | charts | 13.7 | 13.7 | tailwind-merge 27, yunui 12 |
| LanguageSwitcher | ai | 13.6 | 13.6 | tailwind-merge 27, yunui 12 |
| AreaChart | index | 13.6 | 13.6 | tailwind-merge 27, yunui 12 |
| ArtifactCard | ai | 11.8 | 13.4 | tailwind-merge 27, yunui 11 |
| BarChart | index | 13.1 | 13.4 | tailwind-merge 27, yunui 12 |
| Sidebar | patterns | 13.3 | 13.3 | tailwind-merge 27, yunui 11 |
| ContextBreakdown | ai | 13.1 | 13.3 | tailwind-merge 27, yunui 11 |
| ConnectRequest | ai | 13.2 | 13.2 | tailwind-merge 27, yunui 12 |
| ChatNudgeBubble | chat | 13.2 | 13.2 | tailwind-merge 27, yunui 12 |
| CalloutBlock | content | 13.1 | 13.1 | tailwind-merge 27, yunui 10 |
| MediaPageHeader | patterns | 13.1 | 13.1 | tailwind-merge 27, yunui 11 |
| ChatSources | chat | 12.8 | 12.8 | tailwind-merge 27, yunui 10 |
| DiffTable | ai | 12.8 | 12.8 | tailwind-merge 27, yunui 11 |
| Sheet | index | 12.7 | 12.8 | tailwind-merge 27, yunui 10 |
| ModelEntity | model | 12.7 | 12.7 | tailwind-merge 27, yunui 9 |
| BlogCard | patterns | 12.6 | 12.6 | tailwind-merge 27, yunui 9 |
| MediaErrorState | patterns | 12.6 | 12.5 | tailwind-merge 27, yunui 9 |
| DisclosureCard | patterns | 15.1 | 12.5 | tailwind-merge 27, yunui 10 |
| MediaLoadingState | patterns | 12.5 | 12.5 | tailwind-merge 27, yunui 9 |
| DonutChart | index | 12.5 | 12.5 | tailwind-merge 27, yunui 9 |
| AgentPlan | ai | 12.4 | 12.5 | tailwind-merge 27, yunui 10 |
| AccountLockedCard | patterns | 12.3 | 12.3 | tailwind-merge 27, yunui 9 |
| FellowsBanner | patterns | 12.2 | 12.2 | tailwind-merge 27, yunui 8 |
| ModelUsageRow | ai | 12.2 | 12.2 | tailwind-merge 27, yunui 10 |
| CapabilityIcon | model | 12.0 | 12.0 | tailwind-merge 27, yunui 9 |
| Calendar | index | 12.0 | 12.0 | tailwind-merge 27, yunui 8 |
| SessionItem | patterns | 11.8 | 12.0 | tailwind-merge 27, yunui 9 |
| ChatEmptyState | chat | 12.0 | 12.0 | tailwind-merge 27, yunui 8 |
| NotificationItem | patterns | 11.9 | 11.9 | tailwind-merge 27, yunui 8 |
| StatusBadge | patterns | 11.9 | 11.9 | tailwind-merge 27, yunui 7 |
| ToolCallGroup | ai | 11.8 | 11.9 | tailwind-merge 27, yunui 8 |
| ActiveBadge | patterns | 11.8 | 11.8 | tailwind-merge 27, yunui 7 |
| SourceBadge | patterns | 11.8 | 11.8 | tailwind-merge 27, yunui 7 |
| NotificationPanel | patterns | 11.7 | 11.7 | tailwind-merge 27, yunui 7 |
| StatusIsland | patterns | 11.6 | 11.7 | tailwind-merge 27, yunui 8 |
| FellowBadge | patterns | 11.7 | 11.7 | tailwind-merge 27, yunui 7 |
| Progress | index | 11.7 | 11.7 | tailwind-merge 27, yunui 8 |
| JsonView | ai | 11.6 | 11.6 | tailwind-merge 27, yunui 7 |
| StepSlider | index | 11.6 | 11.6 | tailwind-merge 27, yunui 7 |
| ErrorBoundary | patterns | 11.5 | 11.5 | tailwind-merge 27, yunui 7 |
| FeatureLockedState | patterns | 11.5 | 11.5 | tailwind-merge 27, yunui 7 |
| AvatarImage | index | 11.5 | 11.5 | tailwind-merge 27, yunui 8 |
| DeprecatedBadge | patterns | 11.5 | 11.5 | tailwind-merge 27, yunui 7 |
| RankedList | patterns | 11.5 | 11.5 | tailwind-merge 27, yunui 7 |
| SourceFavicon | chat | 11.4 | 11.4 | tailwind-merge 27, yunui 6 |
| AvatarFallback | index | 11.4 | 11.4 | tailwind-merge 27, yunui 7 |
| ArtifactKindTile | ai | 11.4 | 11.4 | tailwind-merge 27, yunui 6 |
| Avatar | index | 11.4 | 11.4 | tailwind-merge 27, yunui 7 |
| ChatMessageList | chat | 10.9 | 11.4 | tailwind-merge 27, yunui 6 |
| LinkRow | patterns | 11.4 | 11.4 | tailwind-merge 27, yunui 6 |
| EmptyState | index | 11.3 | 11.3 | tailwind-merge 27, yunui 6 |
| TableState | patterns | 11.3 | 11.3 | tailwind-merge 27, yunui 6 |
| ArchiveCalendar | patterns | 11.3 | 11.3 | tailwind-merge 27, yunui 7 |
| ShinyButton | index | 11.3 | 11.3 | tailwind-merge 27, yunui 6 |
| PageEmptyState | patterns | 11.3 | 11.3 | tailwind-merge 27, yunui 6 |
| PageErrorState | patterns | 11.3 | 11.3 | tailwind-merge 27, yunui 6 |
| PageLoadingState | patterns | 11.3 | 11.3 | tailwind-merge 27, yunui 6 |
| MediaEmptyState | patterns | 11.3 | 11.3 | tailwind-merge 27, yunui 6 |
| PageLoader | index | 11.3 | 11.2 | tailwind-merge 27, yunui 6 |
| StateMessage | index | 11.2 | 11.2 | tailwind-merge 27, yunui 6 |
| QuotaRow | patterns | 11.1 | 11.1 | tailwind-merge 27, yunui 6 |
| BackLink | patterns | 11.1 | 11.1 | tailwind-merge 27, yunui 6 |
| DialogTitle | index | 11.0 | 11.0 | tailwind-merge 27, yunui 7 |
| ConnectedAccountRow | patterns | 10.8 | 11.0 | tailwind-merge 27, yunui 6 |
| StatCard | patterns | 10.8 | 11.0 | tailwind-merge 27, yunui 5 |
| DialogDescription | index | 11.0 | 11.0 | tailwind-merge 27, yunui 6 |
| AgentRunStatus | ai | 10.9 | 11.0 | tailwind-merge 27, yunui 6 |
| Banner | patterns | 10.9 | 10.9 | tailwind-merge 27, yunui 5 |
| MessageEditor | chat | 10.8 | 10.9 | tailwind-merge 27, yunui 5 |
| PasswordInput | index | 10.9 | 10.9 | tailwind-merge 27, yunui 5 |
| NumberInput | index | 10.8 | 10.9 | tailwind-merge 27, yunui 5 |
| Alert | index | 10.9 | 10.9 | tailwind-merge 27, yunui 5 |
| LLMCopyButton | patterns | 10.8 | 10.8 | tailwind-merge 27, yunui 5 |
| ChatMessage | chat | 10.8 | 10.8 | tailwind-merge 27, yunui 6 |
| MetricHero | index | 10.7 | 10.8 | tailwind-merge 27, yunui 5 |
| CollapsibleContent | index | 12.2 | 10.7 | tailwind-merge 27, yunui 6 |
| SparklineTip | charts | 10.7 | 10.7 | tailwind-merge 27, yunui 5 |
| SimplePagination | patterns | 10.7 | 10.7 | tailwind-merge 27, yunui 5 |
| BlogPagination | patterns | 10.7 | 10.7 | tailwind-merge 27, yunui 4 |
| Pagination | index | 10.6 | 10.6 | tailwind-merge 27, yunui 4 |
| SearchInput | index | 10.6 | 10.6 | tailwind-merge 27, yunui 4 |
| NavItem | index | 10.3 | 10.6 | tailwind-merge 27, yunui 5 |
| MistakeCard | ai | 10.6 | 10.6 | tailwind-merge 27, yunui 4 |
| OAuthButtons | patterns | 10.6 | 10.6 | tailwind-merge 27, yunui 4 |
| AvatarUploader | patterns | 10.5 | 10.5 | tailwind-merge 27, yunui 4 |
| AuthShell | patterns | 10.4 | 10.4 | tailwind-merge 27, yunui 5 |
| MarketingHero | patterns | 10.3 | 10.4 | tailwind-merge 27, yunui 4 |
| MemoryItem | ai | 10.4 | 10.4 | tailwind-merge 27, yunui 4 |
| TableHead | index | 10.4 | 10.4 | tailwind-merge 27, yunui 4 |
| Th | index | 10.4 | 10.4 | tailwind-merge 27, yunui 4 |
| NotificationBell | patterns | 10.3 | 10.3 | tailwind-merge 27, yunui 3 |
| MessageVersions | chat | 10.3 | 10.3 | tailwind-merge 27, yunui 4 |
| StackedProgress | index | 10.3 | 10.3 | tailwind-merge 27, yunui 4 |
| Input | index | 10.3 | 10.3 | tailwind-merge 27, yunui 3 |
| Textarea | index | 10.2 | 10.2 | tailwind-merge 27, yunui 3 |
| Tag | index | 10.2 | 10.2 | tailwind-merge 27, yunui 3 |
| MessageEditButton | chat | 10.2 | 10.2 | tailwind-merge 27, yunui 3 |
| Badge | index | 10.2 | 10.2 | tailwind-merge 27, yunui 3 |
| InlineStatus | index | 10.1 | 10.1 | tailwind-merge 27, yunui 3 |
| Button | index | 10.1 | 10.1 | tailwind-merge 27, yunui 3 |
| BreadcrumbLink | index | 10.1 | 10.1 | tailwind-merge 27, yunui 4 |
| SegmentedBar | index | 10.1 | 10.1 | tailwind-merge 27, yunui 4 |
| StatusIslandNavRow | patterns | 10.1 | 10.1 | tailwind-merge 27, yunui 3 |
| Steps | index | 10.1 | 10.1 | tailwind-merge 27, yunui 3 |
| LiveNumber | index | 10.0 | 10.0 | tailwind-merge 27, yunui 4 |
| LiveBar | index | 10.0 | 10.0 | tailwind-merge 27, yunui 4 |
| PullQuote | patterns | 10.0 | 10.0 | tailwind-merge 27, yunui 3 |
| AgentAvatar | ai | 9.9 | 9.9 | tailwind-merge 27, yunui 3 |
| Spinner | index | 9.9 | 9.9 | tailwind-merge 27, yunui 2 |
| SectionNav | patterns | 9.7 | 9.9 | tailwind-merge 27, yunui 3 |
| BreadcrumbEllipsis | index | 9.8 | 9.8 | tailwind-merge 27, yunui 2 |
| MembershipCard | patterns | 9.8 | 9.8 | tailwind-merge 27, yunui 4 |
| BreadcrumbSeparator | index | 9.8 | 9.8 | tailwind-merge 27, yunui 2 |
| DetailRow | patterns | 9.7 | 9.7 | tailwind-merge 27, yunui 3 |
| Sparkline | index | 9.7 | 9.7 | tailwind-merge 27, yunui 3 |
| AgentLoading | ai | 9.6 | 9.6 | tailwind-merge 27, yunui 3 |
| HeldText | index | 9.6 | 9.6 | tailwind-merge 27, yunui 3 |
| Table | index | 9.6 | 9.6 | tailwind-merge 27, yunui 3 |
| DropdownMenuPortal | index | 6.8 | 9.5 | yunui 27 |
| MotionNumber | index | 9.3 | 9.5 | tailwind-merge 27, yunui 2 |
| HoldButton | index | 9.5 | 9.5 | tailwind-merge 27, yunui 2 |
| SegmentMeter | index | 9.5 | 9.5 | tailwind-merge 27, yunui 2 |
| HugWidth | index | 9.5 | 9.5 | tailwind-merge 27, yunui 2 |
| Toolbar | index | 9.4 | 9.4 | tailwind-merge 27 |
| TokenConfidence | patterns | 9.4 | 9.4 | tailwind-merge 27, yunui 2 |
| PaletteSwatches | index | 9.4 | 9.4 | tailwind-merge 27 |
| ModelManagerCard | ai | 9.4 | 9.4 | tailwind-merge 27, yunui 3 |
| ScrollFade | index | 9.4 | 9.4 | tailwind-merge 27 |
| FileDropzone | index | 9.3 | 9.3 | tailwind-merge 27 |
| Gauge | index | 9.3 | 9.3 | tailwind-merge 27 |
| StreamHealth | patterns | 9.3 | 9.3 | tailwind-merge 27, yunui 2 |
| MediaInspector | patterns | 9.3 | 9.3 | tailwind-merge 27, yunui 2 |
| CategoryFilter | patterns | 9.2 | 9.2 | tailwind-merge 27 |
| InlineCode | content | 9.2 | 9.2 | tailwind-merge 27 |
| Marquee | index | 9.2 | 9.2 | tailwind-merge 27 |
| Stack | index | 9.2 | 9.2 | tailwind-merge 27 |
| FeatureCard | patterns | 9.2 | 9.2 | tailwind-merge 27 |
| Grid | index | 9.2 | 9.2 | tailwind-merge 27, yunui 2 |
| Presence | index | 9.2 | 9.2 | tailwind-merge 27 |
| Column | index | 9.2 | 9.2 | tailwind-merge 27 |
| Row | index | 9.2 | 9.2 | tailwind-merge 27 |
| SettingRow | patterns | 9.2 | 9.2 | tailwind-merge 27 |
| Flex | index | 9.1 | 9.1 | tailwind-merge 27 |
| MetricBar | patterns | 9.1 | 9.1 | tailwind-merge 27 |
| BoundedText | patterns | 9.1 | 9.1 | tailwind-merge 27 |
| CTASection | patterns | 9.1 | 9.1 | tailwind-merge 27 |
| MemoryGroup | ai | 9.1 | 9.1 | tailwind-merge 27 |
| Chip | index | 9.0 | 9.1 | tailwind-merge 27 |
| BentoCard | index | 9.0 | 9.0 | tailwind-merge 27 |
| SectionHeading | patterns | 9.0 | 9.0 | tailwind-merge 27 |
| StatusIslandHeader | patterns | 9.0 | 9.0 | tailwind-merge 27 |
| IconTile | index | 9.0 | 9.0 | tailwind-merge 27 |
| ChoiceCard | index | 9.0 | 9.0 | tailwind-merge 27 |
| StatusIslandCard | patterns | 9.0 | 9.0 | tailwind-merge 27 |
| AvatarGroup | index | 9.0 | 9.0 | tailwind-merge 27 |
| SkeletonSwap | index | 9.0 | 9.0 | tailwind-merge 27 |
| StatusIndicator | index | 9.0 | 9.0 | tailwind-merge 27 |
| ListItem | index | 9.0 | 9.0 | tailwind-merge 27 |
| StatusIslandMetric | patterns | 9.0 | 9.0 | tailwind-merge 27 |
| WorkspaceLayout | patterns | 9.0 | 9.0 | tailwind-merge 27 |
| ChatHeader | chat | 8.9 | 8.9 | tailwind-merge 27 |
| Figure | patterns | 8.9 | 8.9 | tailwind-merge 27 |
| GroupLabel | patterns | 8.9 | 8.9 | tailwind-merge 27 |
| MemoryList | ai | 8.9 | 8.9 | tailwind-merge 27 |
| SettingsGroup | patterns | 8.9 | 8.9 | tailwind-merge 27 |
| TextShimmer | index | 8.9 | 8.9 | tailwind-merge 27 |
| StatusPillBar | patterns | 11.7 | 8.9 | tailwind-merge 27 |
| ChatAttachmentList | chat | 8.9 | 8.9 | tailwind-merge 27 |
| StatusIslandNavGroup | patterns | 8.9 | 8.9 | tailwind-merge 27 |
| HoverRow | patterns | 8.9 | 8.9 | tailwind-merge 27 |
| PageHeader | patterns | 8.9 | 8.9 | tailwind-merge 27 |
| InlineCode | code | 8.9 | 8.9 | tailwind-merge 27 |
| RowList | patterns | 8.9 | 8.9 | tailwind-merge 27 |
| TableCell | index | 8.9 | 8.9 | tailwind-merge 27 |
| Td | index | 8.9 | 8.9 | tailwind-merge 27 |
| PageLayout | patterns | 8.9 | 8.9 | tailwind-merge 27 |
| TableRow | index | 8.9 | 8.9 | tailwind-merge 27 |
| Tr | index | 8.9 | 8.9 | tailwind-merge 27 |
| SectionRow | patterns | 8.8 | 8.8 | tailwind-merge 27 |
| Eyebrow | patterns | 8.8 | 8.8 | tailwind-merge 27 |
| Tfoot | index | 8.8 | 8.8 | tailwind-merge 27 |
| TableFooter | index | 8.8 | 8.8 | tailwind-merge 27 |
| DialogFooter | index | 8.8 | 8.8 | tailwind-merge 27 |
| BreadcrumbList | index | 8.8 | 8.8 | tailwind-merge 27 |
| BreadcrumbPage | index | 8.8 | 8.8 | tailwind-merge 27 |
| DetailList | patterns | 8.8 | 8.8 | tailwind-merge 27 |
| Separator | index | 8.8 | 8.8 | tailwind-merge 27 |
| UnitValue | index | 8.8 | 8.8 | tailwind-merge 27 |
| Thead | index | 8.8 | 8.8 | tailwind-merge 27 |
| TableHeader | index | 8.8 | 8.8 | tailwind-merge 27 |
| ProseArticle | patterns | 8.8 | 8.8 | tailwind-merge 27 |
| BreadcrumbItem | index | 8.8 | 8.8 | tailwind-merge 27 |
| Pressable | index | 8.8 | 8.8 | tailwind-merge 27 |
| DropdownMenuShortcut | index | 8.8 | 8.8 | tailwind-merge 27 |
| CardTitle | index | 8.8 | 8.8 | tailwind-merge 27 |
| EmptyValue | index | 8.8 | 8.8 | tailwind-merge 27 |
| Tbody | index | 8.8 | 8.8 | tailwind-merge 27 |
| TableCaption | index | 8.8 | 8.8 | tailwind-merge 27 |
| TableBody | index | 8.8 | 8.8 | tailwind-merge 27 |
| DashboardPage | patterns | 8.8 | 8.8 | tailwind-merge 27 |
| CardFooter | index | 8.8 | 8.8 | tailwind-merge 27 |
| CardDescription | index | 8.8 | 8.8 | tailwind-merge 27 |
| Kbd | index | 8.8 | 8.8 | tailwind-merge 27 |
| StatGrid | patterns | 8.8 | 8.8 | tailwind-merge 27 |
| Card | index | 8.8 | 8.8 | tailwind-merge 27 |
| CardHeader | index | 8.8 | 8.8 | tailwind-merge 27 |
| NavStateIndicator | patterns | 8.8 | 8.8 | tailwind-merge 27 |
| CardContent | index | 8.8 | 8.8 | tailwind-merge 27 |
| InlineCode | index | 8.8 | 8.8 | tailwind-merge 27 |
| Label | index | 8.8 | 8.8 | tailwind-merge 27 |
| BentoGrid | index | 8.8 | 8.8 | tailwind-merge 27 |
| DialogHeader | index | 8.8 | 8.8 | tailwind-merge 27 |
| Skeleton | index | 8.8 | 8.8 | tailwind-merge 27 |
| Select | index | 7.4 | 7.4 | yunui 20 |
| SelectValue | index | 7.1 | 7.1 | yunui 19 |
| SelectGroup | index | 7.0 | 7.0 | yunui 19 |
| DropdownMenuSub | index | 6.8 | 6.8 | yunui 19 |
| Tabs | index | 6.1 | 6.1 | yunui 17 |
| AccordionItem | index | 6.0 | 6.0 | yunui 16 |
| DropdownMenuRadioGroup | index | 6.0 | 5.9 | yunui 16 |
| DropdownMenuGroup | index | 5.8 | 5.8 | yunui 16 |
| ModelAvatar | model | 5.3 | 5.3 | yunui 14 |
| ModelIcon | model | 5.3 | 5.3 | yunui 14 |
| CapabilitySelector | ai | 5.0 | 5.0 | yunui 13 |
| ProviderIconImg | ai | 4.6 | 4.6 | yunui 11 |
| ProviderAvatar | ai | 4.6 | 4.6 | yunui 11 |
| ProviderIcon | ai | 4.6 | 4.6 | yunui 11 |
| Tooltip | index | 4.2 | 4.4 | yunui 12 |
| TooltipTrigger | index | 3.9 | 3.9 | yunui 10 |
| IDBadge | model | 3.5 | 3.5 | yunui 7 |
| DialogPortal | index | 3.3 | 3.3 | yunui 9 |
| Dialog | index | 3.2 | 3.2 | yunui 8 |
| TooltipProvider | index | 2.9 | 3.0 | yunui 7 |
| PopoverClose | index | 2.8 | 2.9 | yunui 7 |
| ModelTypeIcon | ai | 2.8 | 2.8 | yunui 6 |
| PopoverAnchor | index | 2.6 | 2.8 | yunui 7 |
| DialogTrigger | index | 2.7 | 2.7 | yunui 7 |
| DialogClose | index | 2.7 | 2.7 | yunui 7 |
| FloatingPanel | index | 2.6 | 2.6 | yunui 6 |
| ArtifactKindIcon | ai | 2.4 | 2.4 | yunui 5 |
| NavTabs | index | 2.2 | 2.2 | yunui 5 |
| Footer | patterns | 2.1 | 2.1 | yunui 5 |
| ReadingProgress | patterns | 2.0 | 2.0 | yunui 3 |
| DropdownMenuTrigger | index | 6.6 | 1.8 | yunui 4 |
| Collapsible | index | 3.3 | 1.6 | yunui 4 |
| PopoverTrigger | index | 3.1 | 1.6 | yunui 4 |
| ViewOptions | patterns | 1.6 | 1.6 | yunui 3 |
| Checkbox | index | 1.6 | 1.6 | yunui 3 |
| CollapsibleTrigger | index | 2.7 | 1.6 | yunui 3 |
| LiveSparkline | index | 1.5 | 1.5 | yunui 3 |
| YunUIProvider | adapters | 1.4 | 1.5 | yunui 3 |
| YunUIContext | adapters | 1.4 | 1.4 | yunui 3 |
| ProviderNames | ai | 0.9 | 0.9 |  |
| Switch | index | 0.8 | 0.8 | yunui 2 |
| AnimatedNumber | index | 0.7 | 0.8 |  |
| InstagramIcon | ai | 0.6 | 0.6 |  |
| DiscordIcon | ai | 0.6 | 0.6 |  |
| StableHeight | index | 0.6 | 0.6 |  |
| GithubIcon | ai | 0.5 | 0.5 |  |
| DropdownMenu | index | 7.1 | 0.5 |  |
| Popover | index | 3.4 | 0.4 |  |
| WidthRatchet | index | 0.4 | 0.4 |  |
| BackgroundEffects | patterns | 0.3 | 0.3 |  |
| BarModel | index | 0.3 | 0.3 |  |
| Ticker | index | 0.3 | 0.3 |  |
| MetricChartGroup | index | 0.3 | 0.3 |  |
| Readout | index | 0.2 | 0.2 |  |
| Breadcrumb | index | 0.2 | 0.2 |  |
| HeroAccent | patterns | 0.2 | 0.2 |  |
| BurstGovernor | index | 0.2 | 0.2 |  |

## Guards for both

`node scripts/check-perf.mjs` (needs a built `dist`): gzip limits per entry and for the main components; no new
selector whose last part names no class, id or attribute; no `transition: all`; no endless animation without an
`endless: why` comment. Not yet in a CI workflow.

## What one component does to the whole page

A bench of one component on an empty page cannot see this. On a table of 1000 rows (27 000 elements, Chromium, 4x):

| Step | Before | After |
|---|---|---|
| open a row menu: elements styled at once / longest task / dropped frames | 27 031 / 427 ms / 44 | 15 / 113 ms / 23 |
| select all: longest task / dropped frames / transition events | 512 ms / 45 / 18 000 | 120 ms / 16 / none |

- Radix writes `pointer-events: none` and an inherited custom property on the body. `src/lib/page-shield.tsx` and one
  `@property` rule end both at the first level. A rule such as `[mark] > *` is no way out: changing the mark alone has
  the browser look at every element.
- `duration-*` without a `transition-*` on the same element means `transition: all`. Put both behind the same condition.
- `site/visual/page-cost.spec.ts` opens every layer over a large page and counts the elements styled at once.

## Rows out of sight (`HeldRun` in `src/ai/agent-chat.tsx`)

Hosts write handlers inline, so every message differed on every render and the whole thread was drawn for each word.
Runs more than a screen away now keep their old handlers while they look the same.

| Chat, Chromium 4x | Before | After |
|---|---|---|
| 1000 messages, 30 keys: components drawn / dropped frames | 63 660 / 69 | 3 420 / 5 |
| 1000 messages, stream and type: dropped / INP | 77 / 104 ms | 4 / 32 ms |
| 200 messages on a phone, 30 keys: components drawn | 13 260 | 2 220 |

Left: the first block of code in a language compiles its grammar in Shiki, 180-280 ms at 4x, once per language.
