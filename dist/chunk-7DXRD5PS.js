"use client";
import { ansiLines, ansiStart } from './chunk-W47XJBTI.js';
import { revealHidden } from './chunk-7IMUBBTO.js';
import { JumpToLatest } from './chunk-A7WAF33M.js';
import { SearchInput } from './chunk-X3DGCXPG.js';
import { Chip } from './chunk-VIJINFPK.js';
import { CopyButton } from './chunk-TS22IFHV.js';
import { StateMessage } from './chunk-TUUM3HXP.js';
import { WINDOW_FROM, RowBlock } from './chunk-N7EHUB5B.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { useScrollableTabStop } from './chunk-LELREKYN.js';
import { IconAction, Chevron } from './chunk-OKETOVS5.js';
import { copyToClipboard } from './chunk-Z7DTJZKY.js';
import { cn } from './chunk-QPQLRDFA.js';
import { memo, useMemo, useState, useRef, useLayoutEffect, useEffect } from 'react';
import { ChevronUp, ChevronDown, Play, Pause, WrapText } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var count = (n) => n.toLocaleString("en-US");
var LOG_LABELS = {
  region: "Log",
  levels: "Levels",
  level: (level) => level,
  search: "Search",
  clearSearch: "Clear search",
  previous: "Previous match",
  next: "Next match",
  matches: (at, total) => `${count(at)} of ${count(total)}`,
  noMatches: "No matches",
  pause: "Pause",
  resume: "Resume",
  waiting: (n) => `${count(n)} waiting`,
  wrap: "Wrap lines",
  copyShown: "Copy shown lines",
  copyLine: "Copy line",
  copied: "Copied",
  copyFailed: "Copy failed",
  showData: "Show data",
  hideData: "Hide data",
  jump: "Jump to latest",
  newLines: (n) => `${count(n)} new ${n === 1 ? "line" : "lines"}`,
  loading: "Loading",
  empty: "No lines yet",
  filtered: "No lines at these levels"
};
var LEVEL_ORDER = ["fatal", "critical", "error", "warning", "warn", "info", "debug", "trace"];
var levelInk = (level) => {
  const l = level.toLowerCase();
  return l === "error" || l === "fatal" || l === "critical" ? "text-error" : l === "warn" || l === "warning" ? "text-warning" : l === "info" ? "text-info" : "text-muted-foreground";
};
var two = (n) => String(n).padStart(2, "0");
var clock = (time) => {
  const d = new Date(time);
  return `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, "0")}`;
};
var logTexts = /* @__PURE__ */ new WeakMap();
function readLogText(line) {
  let known = logTexts.get(line);
  if (known) return known;
  let runs;
  if (!/[\x1b\r\b]/.test(line.text)) runs = [{ text: line.text, cls: "" }];
  else runs = ansiLines(ansiStart(), line.text).flatMap((l, i) => i ? [{ text: "\n", cls: "" }, ...l.runs] : [...l.runs]);
  const plain = runs.map((r) => r.text).join("");
  known = { runs, plain, lower: `${line.source ?? ""}
${plain}`.toLowerCase() };
  logTexts.set(line, known);
  return known;
}
function markLogWords(text, lower, needle, current) {
  let at = needle ? lower.indexOf(needle) : -1;
  if (at < 0) return revealHidden(text);
  const out = [];
  let from = 0;
  while (at >= 0) {
    out.push(revealHidden(text.slice(from, at)));
    from = at + needle.length;
    out.push(
      /* @__PURE__ */ jsx("mark", { "data-current": current || void 0, className: cn("rounded-[2px] text-foreground", current ? "bg-foreground text-background" : "bg-warning-soft"), children: revealHidden(text.slice(at, from)) }, at)
    );
    at = lower.indexOf(needle, from);
  }
  out.push(revealHidden(text.slice(from)));
  return out;
}
function logWords(entry, needle, current) {
  return entry.runs.map((run, i) => {
    const inner = markLogWords(run.text, run.text.toLowerCase(), needle, current);
    return run.cls ? /* @__PURE__ */ jsx("span", { className: run.cls, children: inner }, i) : /* @__PURE__ */ jsx("span", { children: inner }, i);
  });
}
var dataText = (data) => {
  if (typeof data === "string") return data;
  try {
    return JSON.stringify(data, null, 2) ?? String(data);
  } catch {
    return String(data);
  }
};
var LogRow = /* @__PURE__ */ memo(function LogRow2({ line, needle, current, open, wrap, time, words, onData }) {
  const entry = readLogText(line);
  const level = line.level;
  const more = line.data !== void 0;
  const headed = time !== void 0 || level !== void 0 || line.source !== void 0;
  return /* @__PURE__ */ jsxs("div", { "data-line": String(line.id), "data-level": level, "data-current": current || void 0, className: cn("group/line relative px-3 py-px hover:bg-hover pointer-coarse:min-h-11", current && "bg-selected", !wrap && "w-max min-w-full"), children: [
    /* @__PURE__ */ jsxs("div", { className: cn("flex items-baseline gap-x-2 pe-14", headed && "@max-[32rem]:flex-wrap @max-[32rem]:pe-0", !wrap && "whitespace-pre"), children: [
      time !== void 0 && /* @__PURE__ */ jsx("span", { suppressHydrationWarning: true, className: "min-w-[12ch] shrink-0 tabular-nums text-muted-foreground", children: time }),
      level !== void 0 && /* @__PURE__ */ jsx("span", { className: cn("min-w-[5ch] shrink-0", levelInk(level)), children: words.level(level) }),
      line.source !== void 0 && /* @__PURE__ */ jsx("span", { title: line.source, className: "max-w-[16ch] shrink-0 truncate text-muted-foreground @max-[32rem]:me-11 @max-[32rem]:min-w-0 @max-[32rem]:shrink @max-[32rem]:basis-0 @max-[32rem]:grow", children: markLogWords(line.source, line.source.toLowerCase(), needle, current) }),
      /* @__PURE__ */ jsx("span", { className: cn("min-w-0 flex-1 text-soft @max-[32rem]:basis-full", wrap && "whitespace-pre-wrap [overflow-wrap:anywhere]"), children: logWords(entry, needle, current) })
    ] }),
    /* @__PURE__ */ jsxs("span", { className: "absolute end-1 top-0 flex items-center", children: [
      more && /* @__PURE__ */ jsx(IconAction, { label: open ? words.hideData : words.showData, "aria-expanded": open, onClick: () => onData(line.id), className: "size-5 hit-area pointer-coarse:after:h-11!", children: /* @__PURE__ */ jsx(Chevron, { open }) }),
      /* @__PURE__ */ jsx(
        CopyButton,
        {
          iconOnly: true,
          tabIndex: -1,
          value: async () => {
            if (!await copyToClipboard(logLineText(line, time, words))) throw new Error("copy");
          },
          labels: { copy: words.copyLine, copied: words.copied, failed: words.copyFailed },
          className: "size-5 hit-area pointer-coarse:after:h-11! [@media(hover:hover)]:opacity-0 focus-visible:opacity-100 group-hover/line:opacity-100"
        }
      )
    ] }),
    more && open && /* @__PURE__ */ jsx("pre", { className: "m-0 my-1 overflow-x-auto rounded-xl bg-muted px-3 py-2 text-soft", children: revealHidden(dataText(line.data)) })
  ] });
});
function logLineText(line, time, words) {
  return [time, line.level === void 0 ? void 0 : words.level(line.level), line.source, readLogText(line).plain].filter((part) => part !== void 0).join(" ");
}
var LOG_BLOCK = 100;
var LOG_ROW_HEIGHT = 20;
function LogViewer({
  lines,
  formatTime = clock,
  levelFilter,
  defaultLevelFilter,
  onLevelFilterChange,
  query: givenQuery,
  defaultQuery = "",
  onQueryChange,
  following: givenFollowing,
  defaultFollowing = true,
  onFollowingChange,
  paused: givenPaused,
  defaultPaused = false,
  onPausedChange,
  wrap: givenWrap,
  defaultWrap = true,
  onWrapChange,
  loading,
  empty,
  toolbar,
  heightClass = "h-96",
  labels,
  className,
  ...props
}) {
  const words = useMemo(() => mergeLabels(LOG_LABELS, labels), [labels]);
  const [ownLevels, setOwnLevels] = useState(defaultLevelFilter ?? []);
  const chosen = levelFilter ?? ownLevels;
  const [ownQuery, setOwnQuery] = useState(defaultQuery);
  const query = givenQuery ?? ownQuery;
  const needle = query.toLowerCase();
  const [ownFollowing, setOwnFollowing] = useState(defaultFollowing);
  const following = givenFollowing ?? ownFollowing;
  const [ownPaused, setOwnPaused] = useState(defaultPaused);
  const paused = givenPaused ?? ownPaused;
  const [ownWrap, setOwnWrap] = useState(defaultWrap);
  const wrap = givenWrap ?? ownWrap;
  const [held, setHeld] = useState(paused ? lines : null);
  if (paused && held === null) setHeld(lines);
  if (!paused && held !== null) setHeld(null);
  const source = held ?? lines;
  let waiting = 0;
  if (held !== null && held !== lines) waiting = linesAfter(lines, held.length ? held[held.length - 1].id : void 0);
  const levels = useMemo(() => {
    const found = /* @__PURE__ */ new Map();
    for (const line of source) if (line.level !== void 0) found.set(line.level, (found.get(line.level) ?? 0) + 1);
    for (const level of chosen) if (!found.has(level)) found.set(level, 0);
    const rank = (l) => {
      const at = LEVEL_ORDER.indexOf(l.toLowerCase());
      return at < 0 ? LEVEL_ORDER.length : at;
    };
    return [...found].sort((a, b) => rank(a[0]) - rank(b[0]));
  }, [source, chosen]);
  const shown = useMemo(
    () => chosen.length ? source.filter((line) => line.level !== void 0 && chosen.includes(line.level)) : source,
    [source, chosen]
  );
  const matches = useMemo(() => {
    if (!needle) return [];
    const out = [];
    for (let i = 0; i < shown.length; i++) if (readLogText(shown[i]).lower.includes(needle)) out.push(i);
    return out;
  }, [shown, needle]);
  const [atId, setAtId] = useState(null);
  const atIndex = atId === null ? -1 : matches.findIndex((i) => shown[i].id === atId);
  const currentLine = atIndex < 0 ? -1 : matches[atIndex];
  const wanted = useRef(false);
  const [openData, setOpenData] = useState(() => /* @__PURE__ */ new Set());
  const toggleData = useRef(
    (id) => setOpenData((now) => {
      const next = new Set(now);
      if (!next.delete(id)) next.add(id);
      return next;
    })
  ).current;
  const scroller = useRef(null);
  const stop = useScrollableTabStop(scroller, "both");
  const lastTop = useRef(0);
  const follow = useRef(following);
  follow.current = following;
  const [left, setLeft] = useState(() => shown[shown.length - 1]?.id);
  const newest = useRef(shown[shown.length - 1]?.id);
  newest.current = shown[shown.length - 1]?.id;
  const turn = (next) => {
    if (follow.current === next) return;
    follow.current = next;
    if (!next) setLeft(newest.current);
    setOwnFollowing(next);
    onFollowingChange?.(next);
  };
  const look = (el) => {
    const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
    if (atEnd) {
      if (el.scrollTop > lastTop.current) turn(true);
    } else if (follow.current && el.scrollTop < lastTop.current - 1) turn(false);
    lastTop.current = el.scrollTop;
  };
  const toEnd = () => {
    const el = scroller.current;
    if (!el || !follow.current) return;
    if (el.scrollTop < lastTop.current - 1 && el.scrollHeight - el.scrollTop - el.clientHeight >= 8) return look(el);
    el.scrollTop = el.scrollHeight;
    lastTop.current = el.scrollTop;
  };
  useLayoutEffect(toEnd);
  useEffect(() => {
    const el = scroller.current;
    const inner = el?.firstElementChild;
    if (!el || !inner || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(toEnd);
    observer.observe(inner);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!wanted.current || !el || currentLine < 0) return;
    wanted.current = false;
    const row2 = el.querySelector("[data-current][data-line]");
    if (!row2) return;
    const box = row2.getBoundingClientRect();
    const view = el.getBoundingClientRect();
    el.scrollTop += box.top - view.top - (view.height - box.height) / 2;
    lastTop.current = el.scrollTop;
  });
  const step = (by) => {
    if (!matches.length) return;
    const next = atIndex < 0 ? matches.length - 1 : (atIndex + by + matches.length) % matches.length;
    turn(false);
    wanted.current = true;
    setAtId(shown[matches[next]].id);
  };
  const search = (next) => {
    setAtId(null);
    setOwnQuery(next);
    onQueryChange?.(next);
  };
  const toggleLevel = (level) => {
    const next = chosen.includes(level) ? chosen.filter((l) => l !== level) : [...chosen, level];
    setOwnLevels(next);
    onLevelFilterChange?.(next);
  };
  const setPaused = (next) => {
    setOwnPaused(next);
    onPausedChange?.(next);
  };
  const fresh = following ? 0 : linesAfter(shown, left);
  const timeOf = (line) => line.time === void 0 ? void 0 : typeof line.time === "string" ? line.time : formatTime(line.time);
  const row = (line, i) => /* @__PURE__ */ jsx(LogRow, { line, needle, current: i === currentLine, open: openData.has(line.id), wrap, time: timeOf(line), words, onData: toggleData }, line.id);
  const blocks = [];
  if (shown.length < WINDOW_FROM) {
    for (let i = 0; i < shown.length; i++) blocks.push(row(shown[i], i));
  } else {
    const total = Math.ceil(shown.length / LOG_BLOCK);
    for (let b = 0; b < total; b++) {
      const from = b * LOG_BLOCK;
      const to = Math.min(shown.length, from + LOG_BLOCK);
      const first = following ? b >= total - 2 : b === 0;
      blocks.push(
        /* @__PURE__ */ jsx(RowBlock, { listRef: scroller, count: to - from, estimate: LOG_ROW_HEIGHT, startShown: first, keep: following && b >= total - 2 || currentLine >= from && currentLine < to, onShown: ignore, children: () => shown.slice(from, to).map((line, i) => row(line, from + i)) }, b)
      );
    }
  }
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "log-viewer", "data-paused": paused || void 0, "data-following": following || void 0, className: cn("@container flex min-w-0 flex-col gap-2", className), ...props, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-wrap items-center gap-2", children: [
      /* @__PURE__ */ jsx("div", { className: "min-w-40 max-w-72 flex-1", children: /* @__PURE__ */ jsx(
        SearchInput,
        {
          size: "sm",
          value: query,
          onChange: search,
          placeholder: words.search,
          clearLabel: words.clearSearch,
          onKeyDown: (e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              step(e.shiftKey || atIndex < 0 ? -1 : 1);
            } else if (e.key === "Escape" && query) {
              e.stopPropagation();
              search("");
            }
          }
        }
      ) }),
      needle !== "" && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-0.5", children: [
        /* @__PURE__ */ jsx("span", { role: "status", className: "me-1 text-2xs tabular-nums text-muted-foreground", children: !matches.length ? words.noMatches : atIndex < 0 ? count(matches.length) : words.matches(atIndex + 1, matches.length) }),
        /* @__PURE__ */ jsx(IconAction, { size: "md", label: words.previous, disabled: !matches.length, onClick: () => step(-1), className: "hit-area pointer-coarse:after:size-11!", children: /* @__PURE__ */ jsx(ChevronUp, { "aria-hidden": true }) }),
        /* @__PURE__ */ jsx(IconAction, { size: "md", label: words.next, disabled: !matches.length, onClick: () => step(1), className: "hit-area pointer-coarse:after:size-11!", children: /* @__PURE__ */ jsx(ChevronDown, { "aria-hidden": true }) })
      ] }),
      levels.length > 0 && /* @__PURE__ */ jsx("div", { role: "group", "aria-label": words.levels, className: "flex flex-wrap items-center gap-1 @max-[32rem]:order-last @max-[32rem]:w-full", children: levels.map(([level, n]) => /* @__PURE__ */ jsxs(Chip, { pressed: chosen.includes(level), onClick: () => toggleLevel(level), className: "hit-area px-2.5 pointer-coarse:after:h-11!", children: [
        words.level(level),
        /* @__PURE__ */ jsx("span", { className: "tabular-nums opacity-70", children: count(n) })
      ] }, level)) }),
      /* @__PURE__ */ jsxs("div", { className: "ms-auto flex flex-wrap items-center gap-0.5", children: [
        paused && /* @__PURE__ */ jsx("span", { role: "status", className: "me-1 text-2xs tabular-nums text-muted-foreground", children: words.waiting(waiting) }),
        /* @__PURE__ */ jsx(IconAction, { size: "md", label: paused ? words.resume : words.pause, onClick: () => setPaused(!paused), className: "hit-area pointer-coarse:after:size-11!", children: paused ? /* @__PURE__ */ jsx(Play, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Pause, { "aria-hidden": true }) }),
        /* @__PURE__ */ jsx(IconAction, { size: "md", label: words.wrap, "aria-pressed": wrap, onClick: () => {
          setOwnWrap(!wrap);
          onWrapChange?.(!wrap);
        }, className: cn("hit-area pointer-coarse:after:size-11!", wrap && "bg-selected text-foreground"), children: /* @__PURE__ */ jsx(WrapText, { "aria-hidden": true }) }),
        /* @__PURE__ */ jsx(
          CopyButton,
          {
            iconOnly: true,
            size: "md",
            disabled: !shown.length,
            value: async () => {
              if (!await copyToClipboard(shown.map((line) => logLineText(line, timeOf(line), words)).join("\n"))) throw new Error("copy");
            },
            labels: { copy: words.copyShown, copied: words.copied, failed: words.copyFailed },
            className: "hit-area pointer-coarse:after:size-11!"
          }
        ),
        toolbar
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "relative min-w-0", children: [
      /* @__PURE__ */ jsx(
        "div",
        {
          ref: scroller,
          dir: "ltr",
          role: "region",
          "aria-label": words.region,
          "aria-busy": loading || void 0,
          tabIndex: stop,
          onScroll: () => look(scroller.current),
          className: cn("overflow-auto rounded-xl bg-muted-soft py-1 text-start font-mono text-xs leading-[1.125rem] [overflow-anchor:none] focus-ring-inset", heightClass),
          children: /* @__PURE__ */ jsx("div", { children: shown.length ? blocks : /* @__PURE__ */ jsx("div", { className: "font-sans", children: loading && !source.length ? /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "panel", title: words.loading }) : source.length ? /* @__PURE__ */ jsx(StateMessage, { size: "panel", title: words.filtered }) : empty ?? /* @__PURE__ */ jsx(StateMessage, { size: "panel", title: words.empty }) }) })
        }
      ),
      !following && shown.length > 0 && /* @__PURE__ */ jsx("span", { className: "yunui-swap-in pointer-events-none absolute inset-x-0 bottom-3 flex justify-center", children: /* @__PURE__ */ jsx(
        JumpToLatest,
        {
          label: words.jump,
          count: fresh,
          countLabel: words.newLines,
          onClick: () => {
            turn(true);
            const el = scroller.current;
            if (!el) return;
            el.scrollTop = el.scrollHeight;
            lastTop.current = el.scrollTop;
            el.focus({ preventScroll: true });
          },
          className: "pointer-events-auto hit-area pointer-coarse:after:size-11!"
        }
      ) })
    ] })
  ] });
}
var ignore = () => {
};
function linesAfter(lines, id) {
  if (id === void 0) return lines.length;
  for (let i = lines.length - 1; i >= 0; i--) if (lines[i].id === id) return lines.length - 1 - i;
  return lines.length;
}

export { LogViewer };
//# sourceMappingURL=chunk-7DXRD5PS.js.map
//# sourceMappingURL=chunk-7DXRD5PS.js.map