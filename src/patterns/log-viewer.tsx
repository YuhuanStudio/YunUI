"use client";

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { ChevronDown, ChevronUp, Pause, Play, WrapText } from "lucide-react";
import { ansiLines, ansiStart, type AnsiRun } from "../lib/ansi";
import { copyToClipboard } from "../lib/clipboard";
import { cn } from "../lib/cn";
import { useScrollableTabStop } from "../lib/hooks";
import { mergeLabels } from "../lib/merge-labels";
import { revealHidden } from "../lib/reveal-hidden";
import { RowBlock, WINDOW_FROM } from "../lib/windowed-rows";
import { JumpToLatest } from "../chat/chat-message-list";
import { Chip } from "../primitives/chip";
import { CopyButton } from "../primitives/copy-button";
import { Chevron, IconAction } from "../primitives/parts";
import { SearchInput } from "../primitives/search-input";
import { StateMessage } from "../primitives/state-message";

// =====================================================
// LOG VIEWER
// Lines of a running thing: levels as filters, search that marks and steps, the newest line followed until the
// reader scrolls up, and a pause that keeps receiving. Only the blocks near the view are in the page, so it holds
// tens of thousands of lines. The host owns the lines; give a new array when they change, and do not edit a line
// in place.
// =====================================================

export interface LogLine {
    /** Unique among the lines, and the same for the same line from one render to the next. */
    id: string | number;
    /** A time the host has already written, or a `Date` / milliseconds for `formatTime`. */
    time?: string | number | Date;
    /** `error`, `fatal`, `warn` and `info` have a colour; any other word is shown quiet. */
    level?: string;
    /** Who said it: a logger, a service. */
    source?: string;
    /** The line itself. ANSI colours are drawn, other escape sequences dropped. */
    text: string;
    /** Anything more, opened under the line: an object is shown as JSON. */
    data?: unknown;
}

export interface LogViewerLabels {
    /** Name of the scrolling region. @defaultValue "Log" */
    region?: string;
    /** Name of the level filters. @defaultValue "Levels" */
    levels?: string;
    /** The word shown for a level. @defaultValue the level itself */
    level?: (level: string) => string;
    search?: string;
    clearSearch?: string;
    previous?: string;
    next?: string;
    /** @defaultValue "3 of 12" */
    matches?: (at: number, total: number) => string;
    noMatches?: string;
    pause?: string;
    resume?: string;
    /** Said while paused. @defaultValue "12 waiting" */
    waiting?: (count: number) => string;
    wrap?: string;
    copyShown?: string;
    copyLine?: string;
    copied?: string;
    copyFailed?: string;
    showData?: string;
    hideData?: string;
    jump?: string;
    newLines?: (count: number) => string;
    loading?: string;
    empty?: string;
    /** When the level filters leave nothing. */
    filtered?: string;
}

const count = (n: number) => n.toLocaleString("en-US");

const LOG_LABELS: Required<LogViewerLabels> = {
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
    filtered: "No lines at these levels",
};

export interface LogViewerProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** Oldest first. */
    lines: readonly LogLine[];
    /** How a `Date` or a number is written. @defaultValue `HH:mm:ss.SSS` in the reader's zone */
    formatTime?: (time: number | Date) => string;
    /** The levels shown, held by the host. Empty shows every level. */
    levelFilter?: string[];
    defaultLevelFilter?: string[];
    onLevelFilterChange?: (levels: string[]) => void;
    /** The search words, held by the host. */
    query?: string;
    defaultQuery?: string;
    onQueryChange?: (query: string) => void;
    /** Whether the view stays on the newest line. Scrolling up lets go and says so. */
    following?: boolean;
    /** @defaultValue true */
    defaultFollowing?: boolean;
    onFollowingChange?: (following: boolean) => void;
    /** Holds the lines shown still; those that arrive are counted and wait. */
    paused?: boolean;
    defaultPaused?: boolean;
    onPausedChange?: (paused: boolean) => void;
    wrap?: boolean;
    /** @defaultValue true */
    defaultWrap?: boolean;
    onWrapChange?: (wrap: boolean) => void;
    /** The first lines are on their way. */
    loading?: boolean;
    /** What stands where there are no lines. */
    empty?: ReactNode;
    /** The host's own controls, at the end of the toolbar: a time range, a download. */
    toolbar?: ReactNode;
    /** A height class for the scrolling part. @defaultValue "h-96" */
    heightClass?: string;
    labels?: LogViewerLabels;
}

// Worst first: the order of the filters. A level of the host's own comes after, as it is met.
const LEVEL_ORDER = ["fatal", "critical", "error", "warning", "warn", "info", "debug", "trace"];
const levelInk = (level: string) => {
    const l = level.toLowerCase();
    return l === "error" || l === "fatal" || l === "critical" ? "text-error" : l === "warn" || l === "warning" ? "text-warning" : l === "info" ? "text-info" : "text-muted-foreground";
};

const two = (n: number) => String(n).padStart(2, "0");
const clock = (time: number | Date) => {
    const d = new Date(time);
    return `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, "0")}`;
};

interface LogText {
    runs: readonly AnsiRun[];
    plain: string;
    lower: string;
}

/** A line's words, read once: kept by the line object, which the host does not edit. */
const logTexts = new WeakMap<LogLine, LogText>();
function readLogText(line: LogLine): LogText {
    let known = logTexts.get(line);
    if (known) return known;
    let runs: AnsiRun[];
    // most lines have nothing to parse
    if (!/[\x1b\r\b]/.test(line.text)) runs = [{ text: line.text, cls: "" }];
    else runs = ansiLines(ansiStart(), line.text).flatMap((l, i) => (i ? [{ text: "\n", cls: "" }, ...l.runs] : [...l.runs]));
    const plain = runs.map((r) => r.text).join("");
    known = { runs, plain, lower: `${line.source ?? ""}\n${plain}`.toLowerCase() };
    logTexts.set(line, known);
    return known;
}

/** `text` with every `needle` marked. */
function markLogWords(text: string, lower: string, needle: string, current: boolean): ReactNode {
    let at = needle ? lower.indexOf(needle) : -1;
    if (at < 0) return revealHidden(text);
    const out: ReactNode[] = [];
    let from = 0;
    while (at >= 0) {
        out.push(revealHidden(text.slice(from, at)));
        from = at + needle.length;
        out.push(
            <mark key={at} data-current={current || undefined} className={cn("rounded-[2px] text-foreground", current ? "bg-foreground text-background" : "bg-warning-soft")}>
                {revealHidden(text.slice(at, from))}
            </mark>,
        );
        at = lower.indexOf(needle, from);
    }
    out.push(revealHidden(text.slice(from)));
    return out;
}

function logWords(entry: LogText, needle: string, current: boolean): ReactNode {
    return entry.runs.map((run, i) => {
        const inner = markLogWords(run.text, run.text.toLowerCase(), needle, current);
        return run.cls ? <span key={i} className={run.cls}>{inner}</span> : <span key={i}>{inner}</span>;
    });
}

const dataText = (data: unknown) => {
    if (typeof data === "string") return data;
    try {
        return JSON.stringify(data, null, 2) ?? String(data);
    } catch {
        return String(data);
    }
};

interface LogRowProps {
    line: LogLine;
    needle: string;
    current: boolean;
    open: boolean;
    wrap: boolean;
    time: string | undefined;
    words: Required<LogViewerLabels>;
    onData: (id: LogLine["id"]) => void;
}

const LogRow = memo(function LogRow({ line, needle, current, open, wrap, time, words, onData }: LogRowProps) {
    const entry = readLogText(line);
    const level = line.level;
    const more = line.data !== undefined;
    // in a narrow log these go on a line of their own, over the words
    const headed = time !== undefined || level !== undefined || line.source !== undefined;
    return (
        <div data-line={String(line.id)} data-level={level} data-current={current || undefined} className={cn("group/line relative px-3 py-px hover:bg-hover pointer-coarse:min-h-11", current && "bg-selected", !wrap && "w-max min-w-full")}>
            <div className={cn("flex items-baseline gap-x-2 pe-14", headed && "@max-[32rem]:flex-wrap @max-[32rem]:pe-0", !wrap && "whitespace-pre")}>
                {/* the zone of the server may not be the reader's */}
                {time !== undefined && <span suppressHydrationWarning className="min-w-[12ch] shrink-0 tabular-nums text-muted-foreground">{time}</span>}
                {level !== undefined && <span className={cn("min-w-[5ch] shrink-0", levelInk(level))}>{words.level(level)}</span>}
                {line.source !== undefined && <span title={line.source} className="max-w-[16ch] shrink-0 truncate text-muted-foreground @max-[32rem]:me-11 @max-[32rem]:min-w-0 @max-[32rem]:shrink @max-[32rem]:basis-0 @max-[32rem]:grow">{markLogWords(line.source, line.source.toLowerCase(), needle, current)}</span>}
                <span className={cn("min-w-0 flex-1 text-soft @max-[32rem]:basis-full", wrap && "whitespace-pre-wrap [overflow-wrap:anywhere]")}>{logWords(entry, needle, current)}</span>
            </div>
            <span className="absolute end-1 top-0 flex items-center">
                {more && (
                    <IconAction label={open ? words.hideData : words.showData} aria-expanded={open} onClick={() => onData(line.id)} className="size-5 hit-area pointer-coarse:after:h-11!">
                        <Chevron open={open} />
                    </IconAction>
                )}
                {/* not a stop of Tab: a log of a thousand lines would have a thousand. The bar copies what is shown */}
                <CopyButton
                    iconOnly
                    tabIndex={-1}
                    value={async () => {
                        if (!(await copyToClipboard(logLineText(line, time, words)))) throw new Error("copy");
                    }}
                    labels={{ copy: words.copyLine, copied: words.copied, failed: words.copyFailed }}
                    className="size-5 hit-area pointer-coarse:after:h-11! [@media(hover:hover)]:opacity-0 focus-visible:opacity-100 group-hover/line:opacity-100"
                />
            </span>
            {more && open && <pre className="m-0 my-1 overflow-x-auto rounded-xl bg-muted px-3 py-2 text-soft">{revealHidden(dataText(line.data))}</pre>}
        </div>
    );
});

function logLineText(line: LogLine, time: string | undefined, words: Required<LogViewerLabels>) {
    return [time, line.level === undefined ? undefined : words.level(line.level), line.source, readLogText(line).plain].filter((part) => part !== undefined).join(" ");
}

/** Lines mounted and unmounted together. */
const LOG_BLOCK = 100;
const LOG_ROW_HEIGHT = 20;

/** A log of many lines: filtered, searched, followed. */
export function LogViewer({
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
}: LogViewerProps) {
    // one object for as long as the host's does not change, so rows that have not changed are not drawn again
    const words = useMemo(() => mergeLabels(LOG_LABELS, labels), [labels]);

    const [ownLevels, setOwnLevels] = useState<string[]>(defaultLevelFilter ?? []);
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

    // what was there when the pause began
    const [held, setHeld] = useState<readonly LogLine[] | null>(paused ? lines : null);
    if (paused && held === null) setHeld(lines);
    if (!paused && held !== null) setHeld(null);
    const source = held ?? lines;

    // counted from the newest line held: a host that drops old lines does not skew it
    let waiting = 0;
    if (held !== null && held !== lines) waiting = linesAfter(lines, held.length ? held[held.length - 1]!.id : undefined);

    const levels = useMemo(() => {
        const found = new Map<string, number>();
        for (const line of source) if (line.level !== undefined) found.set(line.level, (found.get(line.level) ?? 0) + 1);
        // a chosen level keeps its chip when its last line has gone, so it can be let go
        for (const level of chosen) if (!found.has(level)) found.set(level, 0);
        const rank = (l: string) => {
            const at = LEVEL_ORDER.indexOf(l.toLowerCase());
            return at < 0 ? LEVEL_ORDER.length : at;
        };
        return [...found].sort((a, b) => rank(a[0]) - rank(b[0]));
    }, [source, chosen]);

    const shown = useMemo(
        () => (chosen.length ? source.filter((line) => line.level !== undefined && chosen.includes(line.level)) : source),
        [source, chosen],
    );

    const matches = useMemo(() => {
        if (!needle) return [];
        const out: number[] = [];
        for (let i = 0; i < shown.length; i++) if (readLogText(shown[i]!).lower.includes(needle)) out.push(i);
        return out;
    }, [shown, needle]);

    // the match stepped to, by its line: lines arriving do not move it
    const [atId, setAtId] = useState<LogLine["id"] | null>(null);
    const atIndex = atId === null ? -1 : matches.findIndex((i) => shown[i]!.id === atId);
    const currentLine = atIndex < 0 ? -1 : matches[atIndex]!;
    const wanted = useRef(false);

    const [openData, setOpenData] = useState<ReadonlySet<LogLine["id"]>>(() => new Set());
    const toggleData = useRef((id: LogLine["id"]) =>
        setOpenData((now) => {
            const next = new Set(now);
            if (!next.delete(id)) next.add(id);
            return next;
        }),
    ).current;

    const scroller = useRef<HTMLDivElement>(null);
    const stop = useScrollableTabStop(scroller, "both");
    const lastTop = useRef(0);
    const follow = useRef(following);
    follow.current = following;
    /** The newest line when the reader let go. */
    const [left, setLeft] = useState<LogLine["id"] | undefined>(() => shown[shown.length - 1]?.id);
    const newest = useRef(shown[shown.length - 1]?.id);
    newest.current = shown[shown.length - 1]?.id;

    const turn = (next: boolean) => {
        if (follow.current === next) return;
        follow.current = next;
        if (!next) setLeft(newest.current);
        setOwnFollowing(next);
        onFollowingChange?.(next);
    };
    /** Only going up lets go: a height that settles under the reader moves nothing of theirs. */
    const look = (el: HTMLElement) => {
        const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
        if (atEnd) {
            if (el.scrollTop > lastTop.current) turn(true);
        } else if (follow.current && el.scrollTop < lastTop.current - 1) turn(false);
        lastTop.current = el.scrollTop;
    };
    const toEnd = () => {
        const el = scroller.current;
        if (!el || !follow.current) return;
        // Safari may draw new lines before it says the reader has scrolled
        if (el.scrollTop < lastTop.current - 1 && el.scrollHeight - el.scrollTop - el.clientHeight >= 8) return look(el);
        el.scrollTop = el.scrollHeight;
        lastTop.current = el.scrollTop;
    };
    useLayoutEffect(toEnd);
    // blocks that come into view take their real height after the paint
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
        const row = el.querySelector<HTMLElement>("[data-current][data-line]");
        if (!row) return;
        const box = row.getBoundingClientRect();
        const view = el.getBoundingClientRect();
        el.scrollTop += box.top - view.top - (view.height - box.height) / 2;
        lastTop.current = el.scrollTop;
    });

    const step = (by: 1 | -1) => {
        if (!matches.length) return;
        // the first step takes the newest match, which is where a log is read from
        const next = atIndex < 0 ? matches.length - 1 : (atIndex + by + matches.length) % matches.length;
        turn(false);
        wanted.current = true;
        setAtId(shown[matches[next]!]!.id);
    };
    const search = (next: string) => {
        setAtId(null);
        setOwnQuery(next);
        onQueryChange?.(next);
    };
    const toggleLevel = (level: string) => {
        const next = chosen.includes(level) ? chosen.filter((l) => l !== level) : [...chosen, level];
        setOwnLevels(next);
        onLevelFilterChange?.(next);
    };
    const setPaused = (next: boolean) => {
        setOwnPaused(next);
        onPausedChange?.(next);
    };

    const fresh = following ? 0 : linesAfter(shown, left);
    const timeOf = (line: LogLine) => (line.time === undefined ? undefined : typeof line.time === "string" ? line.time : formatTime(line.time));
    const row = (line: LogLine, i: number) => (
        <LogRow key={line.id} line={line} needle={needle} current={i === currentLine} open={openData.has(line.id)} wrap={wrap} time={timeOf(line)} words={words} onData={toggleData} />
    );

    const blocks: ReactNode[] = [];
    if (shown.length < WINDOW_FROM) {
        for (let i = 0; i < shown.length; i++) blocks.push(row(shown[i]!, i));
    } else {
        const total = Math.ceil(shown.length / LOG_BLOCK);
        for (let b = 0; b < total; b++) {
            const from = b * LOG_BLOCK;
            const to = Math.min(shown.length, from + LOG_BLOCK);
            // decided by the count alone, so a server draws what the browser draws first: the end that is followed
            const first = following ? b >= total - 2 : b === 0;
            blocks.push(
                <RowBlock key={b} listRef={scroller} count={to - from} estimate={LOG_ROW_HEIGHT} startShown={first} keep={(following && b >= total - 2) || (currentLine >= from && currentLine < to)} onShown={ignore}>
                    {() => shown.slice(from, to).map((line, i) => row(line, from + i))}
                </RowBlock>,
            );
        }
    }

    return (
        <div data-yunui="log-viewer" data-paused={paused || undefined} data-following={following || undefined} className={cn("@container flex min-w-0 flex-col gap-2", className)} {...props}>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
                <div className="min-w-40 max-w-72 flex-1">
                    <SearchInput
                        size="sm"
                        value={query}
                        onChange={search}
                        placeholder={words.search}
                        clearLabel={words.clearSearch}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                                e.preventDefault();
                                step(e.shiftKey || atIndex < 0 ? -1 : 1);
                            } else if (e.key === "Escape" && query) {
                                e.stopPropagation();
                                search("");
                            }
                        }}
                    />
                </div>
                {needle !== "" && (
                    <div className="flex items-center gap-0.5">
                        <span role="status" className="me-1 text-2xs tabular-nums text-muted-foreground">
                            {!matches.length ? words.noMatches : atIndex < 0 ? count(matches.length) : words.matches(atIndex + 1, matches.length)}
                        </span>
                        <IconAction size="md" label={words.previous} disabled={!matches.length} onClick={() => step(-1)} className="hit-area pointer-coarse:after:size-11!"><ChevronUp aria-hidden /></IconAction>
                        <IconAction size="md" label={words.next} disabled={!matches.length} onClick={() => step(1)} className="hit-area pointer-coarse:after:size-11!"><ChevronDown aria-hidden /></IconAction>
                    </div>
                )}
                {levels.length > 0 && (
                    <div role="group" aria-label={words.levels} className="flex flex-wrap items-center gap-1 @max-[32rem]:order-last @max-[32rem]:w-full">
                        {levels.map(([level, n]) => (
                            <Chip key={level} pressed={chosen.includes(level)} onClick={() => toggleLevel(level)} className="hit-area px-2.5 pointer-coarse:after:h-11!">
                                {words.level(level)}
                                <span className="tabular-nums opacity-70">{count(n)}</span>
                            </Chip>
                        ))}
                    </div>
                )}
                <div className="ms-auto flex flex-wrap items-center gap-0.5">
                    {paused && <span role="status" className="me-1 text-2xs tabular-nums text-muted-foreground">{words.waiting(waiting)}</span>}
                    <IconAction size="md" label={paused ? words.resume : words.pause} onClick={() => setPaused(!paused)} className="hit-area pointer-coarse:after:size-11!">
                        {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
                    </IconAction>
                    <IconAction size="md" label={words.wrap} aria-pressed={wrap} onClick={() => { setOwnWrap(!wrap); onWrapChange?.(!wrap); }} className={cn("hit-area pointer-coarse:after:size-11!", wrap && "bg-selected text-foreground")}>
                        <WrapText aria-hidden />
                    </IconAction>
                    <CopyButton
                        iconOnly
                        size="md"
                        disabled={!shown.length}
                        value={async () => {
                            if (!(await copyToClipboard(shown.map((line) => logLineText(line, timeOf(line), words)).join("\n")))) throw new Error("copy");
                        }}
                        labels={{ copy: words.copyShown, copied: words.copied, failed: words.copyFailed }}
                        className="hit-area pointer-coarse:after:size-11!"
                    />
                    {toolbar}
                </div>
            </div>
            <div className="relative min-w-0">
                <div
                    ref={scroller}
                    // what a program writes reads left to right wherever it is shown
                    dir="ltr"
                    role="region"
                    aria-label={words.region}
                    aria-busy={loading || undefined}
                    tabIndex={stop}
                    onScroll={() => look(scroller.current!)}
                    className={cn("overflow-auto rounded-xl bg-muted-soft py-1 text-start font-mono text-xs leading-[1.125rem] [overflow-anchor:none] focus-ring-inset", heightClass)}
                >
                    <div>
                        {shown.length ? blocks : (
                            <div className="font-sans">
                                {loading && !source.length
                                    ? <StateMessage status="loading" size="panel" title={words.loading} />
                                    : source.length
                                      ? <StateMessage size="panel" title={words.filtered} />
                                      : (empty ?? <StateMessage size="panel" title={words.empty} />)}
                            </div>
                        )}
                    </div>
                </div>
                {!following && shown.length > 0 && (
                    <span className="yunui-swap-in pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
                        <JumpToLatest
                            label={words.jump}
                            count={fresh}
                            countLabel={words.newLines}
                            onClick={() => {
                                turn(true);
                                const el = scroller.current;
                                if (!el) return;
                                el.scrollTop = el.scrollHeight;
                                lastTop.current = el.scrollTop;
                                el.focus({ preventScroll: true });
                            }}
                            className="pointer-events-auto hit-area pointer-coarse:after:size-11!"
                        />
                    </span>
                )}
            </div>
        </div>
    );
}

const ignore = () => {};

/** How many lines came after the one with `id`, looked for from the end. All of them when it has gone. */
function linesAfter(lines: readonly LogLine[], id: LogLine["id"] | undefined) {
    if (id === undefined) return lines.length;
    for (let i = lines.length - 1; i >= 0; i--) if (lines[i]!.id === id) return lines.length - 1 - i;
    return lines.length;
}
