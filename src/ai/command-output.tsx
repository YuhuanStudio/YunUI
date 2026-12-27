"use client";

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ansiLines, ansiStart, ansiText, type AnsiLine } from "../lib/ansi";
import { copyToClipboard } from "../lib/clipboard";
import { cn } from "../lib/cn";
import { useScrollableTabStop } from "../lib/hooks";
import { mergeLabels } from "../lib/merge-labels";
import { revealHidden } from "../lib/reveal-hidden";
import { JumpToLatest } from "../chat/chat-message-list";
import { CopyButton } from "../primitives/copy-button";
import { TextShimmer } from "../primitives/text-shimmer";
import { NavStateIndicator } from "../patterns/nav-state-indicator";

export interface CommandOutputLabels {
    /** Name of the scrolling region. @defaultValue "Command output" */
    region?: string;
    running?: string;
    /** @defaultValue "Exit 0" */
    exit?: (code: number) => string;
    stopped?: string;
    /** While it runs and has said nothing. */
    waiting?: string;
    /** When it ended and said nothing. */
    empty?: string;
    showHidden?: (lines: number) => string;
    hideAgain?: (lines: number) => string;
    jump?: string;
    newLines?: (lines: number) => string;
    copy?: string;
    copied?: string;
    copyFailed?: string;
}

const DEFAULT_LABELS: Required<CommandOutputLabels> = {
    region: "Command output",
    running: "Running",
    exit: (code) => `Exit ${code}`,
    stopped: "Stopped",
    waiting: "No output yet",
    empty: "No output",
    showHidden: (n) => `Show ${n.toLocaleString("en-US")} hidden lines`,
    hideAgain: (n) => `Hide ${n.toLocaleString("en-US")} lines`,
    jump: "Jump to latest",
    newLines: (n) => `${n.toLocaleString("en-US")} new ${n === 1 ? "line" : "lines"}`,
    copy: "Copy output",
    copied: "Copied",
    copyFailed: "Copy failed",
};

export interface CommandOutputProps {
    /** Everything written so far, ANSI colours and all. Give the whole text each time; only what is new is read. */
    output: string;
    /** The command itself, drawn over its output. Leave it out under a row that already says it. */
    command?: string;
    /** Still writing: the line beside the command breathes and the view follows the newest words. */
    running?: boolean;
    /** How it ended. 0 is said quietly, anything else with a red dot. */
    exitCode?: number | null;
    /** Ended by someone, not by itself. */
    stopped?: boolean;
    /** Host-formatted time ("12.4s"). */
    duration?: string;
    /** Lines kept in view at the start and at the end of a long output; the middle is folded. @defaultValue 20 and 100 */
    head?: number;
    tail?: number;
    /** The folded middle. */
    expanded?: boolean;
    defaultExpanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
    /**
     * Whether the view follows the newest words, for a switch of the host's own. Left out, it follows until the reader
     * scrolls up. The reader always comes first: scrolling up lets go and says so in `onFollowChange`.
     */
    follow?: boolean;
    onFollowChange?: (follow: boolean) => void;
    /** @defaultValue true */
    copyable?: boolean;
    labels?: CommandOutputLabels;
    /** A height class for the scrolling part. @defaultValue "max-h-72" */
    heightClass?: string;
    className?: string;
}

/** Lines drawn together: a run that has not changed is not drawn again, and one out of sight is not drawn at all. */
const RUN = 100;

const Line = ({ line }: { line: AnsiLine }) => (
    <div className="min-h-[1.125rem]">
        {line.runs.map((run, i) => (run.cls ? <span key={i} className={run.cls}>{revealHidden(run.text)}</span> : revealHidden(run.text)))}
    </div>
);

const LineRun = memo(
    function LineRun({ lines, from, to }: { lines: readonly AnsiLine[]; from: number; to: number }) {
        const shown: ReactNode[] = [];
        for (let i = from; i < to; i++) shown.push(<Line key={i} line={lines[i]!} />);
        // its height while it is not drawn: one line each, and the browser keeps the real one once it has seen it
        return <div style={{ contentVisibility: "auto", containIntrinsicBlockSize: `auto ${(to - from) * 18}px` }}>{shown}</div>;
    },
    (a, b) => {
        if (a.from !== b.from || a.to !== b.to) return false;
        // only the last line of a stream is ever another object
        return a.lines[a.from] === b.lines[b.from] && a.lines[a.to - 1] === b.lines[b.to - 1];
    },
);

function runs(lines: readonly AnsiLine[], from: number, to: number) {
    const out: ReactNode[] = [];
    // cut at multiples of RUN, so a growing tail redraws its two ends only
    for (let at = from; at < to; ) {
        const end = Math.min(to, (Math.floor(at / RUN) + 1) * RUN);
        out.push(<LineRun key={Math.floor(at / RUN)} lines={lines} from={at} to={end} />);
        at = end;
    }
    return out;
}

/**
 * What a command writes, as it writes it. It follows the newest words until the reader scrolls up, folds the middle
 * of a long run, and says how it ended. For the output of a `ToolCall` or a timeline step (`outputContent`), or alone.
 */
export function CommandOutput({ output, command, running = false, exitCode, stopped, duration, head = 20, tail = 100, expanded: given, defaultExpanded = false, onExpandedChange, follow: givenFollow, onFollowChange, copyable = true, labels, heightClass = "max-h-72", className }: CommandOutputProps) {
    const words = mergeLabels(DEFAULT_LABELS, labels);
    const [parser] = useState(ansiStart);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the parser is this instance's own
    const lines = useMemo(() => ansiLines(parser, output), [output]);

    const [own, setOwn] = useState(defaultExpanded);
    const expanded = given ?? own;
    const toggle = () => {
        setOwn(!expanded);
        onExpandedChange?.(!expanded);
    };

    const scroller = useRef<HTMLDivElement>(null);
    const stop = useScrollableTabStop(scroller, "y");
    /** Where the reader left the tail: how many lines there were then. `null` while it is followed. */
    const [left, setLeft] = useState<number | null>(givenFollow === false ? lines.length : null);
    const follow = useRef(givenFollow ?? true);
    const lastTop = useRef(0);
    const count = useRef(lines.length);
    count.current = lines.length;

    // what goes under the line at the top fades; written straight to the element, as it is scrolled
    const shade = (el: HTMLElement) => el.toggleAttribute("data-under", el.scrollTop > 1);
    const told = useRef(onFollowChange);
    useLayoutEffect(() => { told.current = onFollowChange; });
    const turn = (next: boolean, tell = true) => {
        setLeft(next ? null : count.current);
        if (follow.current === next) return;
        follow.current = next;
        if (tell) told.current?.(next);
    };
    // the host's own switch; it knows already
    useLayoutEffect(() => { if (givenFollow !== undefined && givenFollow !== follow.current) turn(givenFollow, false); }, [givenFollow]); // eslint-disable-line react-hooks/exhaustive-deps
    /** Only going up leaves the tail: a height that settles under the reader moves nothing of theirs. */
    const look = (el: HTMLElement) => {
        const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
        // (what the host has let go of stays where it is, at the end too, until the reader or the host takes it up)
        if (atEnd) {
            if (el.scrollTop > lastTop.current || follow.current) turn(true);
        } else if (follow.current && el.scrollTop < lastTop.current - 1) turn(false);
        lastTop.current = el.scrollTop;
    };
    const onScroll = () => {
        shade(scroller.current!);
        look(scroller.current!);
    };
    const toEnd = () => {
        const el = scroller.current;
        if (!el) return;
        // Safari may draw new output before it says the reader has scrolled: look before pulling them back
        if (follow.current && el.scrollTop < lastTop.current - 1) look(el);
        if (!follow.current) return;
        el.scrollTop = el.scrollHeight;
        lastTop.current = el.scrollTop;
        shade(el);
    };
    useLayoutEffect(toEnd);
    // the output started over (the command was run again): back to the tail
    if (left !== null && lines.length < left) {
        follow.current = true;
        setLeft(null);
    }
    // runs that come into view take their real height after the paint
    useEffect(() => {
        const inner = scroller.current?.firstElementChild;
        if (!inner || typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(toEnd);
        observer.observe(inner);
        observer.observe(scroller.current!);
        return () => observer.disconnect();
    }, []);

    const total = lines.length;
    const folds = total > head + tail + 10;
    // while the reader is away the tail does not slide under their eyes: it only grows at its end
    const tailFrom = folds ? Math.max(head, (left ?? total) - tail) : head;
    const hidden = tailFrom - head;
    const fresh = left === null ? 0 : total - left;

    const failed = !running && exitCode != null && exitCode !== 0;
    const status = running ? words.running : stopped ? words.stopped : exitCode != null ? words.exit(exitCode) : null;
    const headed = command !== undefined || status !== null || duration !== undefined;

    return (
        <div data-yunui="command-output" data-state={running ? "running" : failed ? "failed" : stopped ? "stopped" : "done"} className={cn("group/out relative min-w-0 overflow-hidden rounded-xl bg-muted-soft text-start", className)}>
            {(headed || copyable) && (
                <div className={cn("flex min-h-8 min-w-0 items-center gap-2 ps-3 pe-1", !headed && "absolute end-1 top-0 z-10 w-auto ps-0 pe-0")}>
                    {command !== undefined && (
                        <span className="relative flex min-w-0 flex-1 items-center">
                            <NavStateIndicator active={running} running={running} style={{ left: "auto", insetInlineStart: "-0.5rem" }} />
                            <span aria-hidden className="me-2 shrink-0 select-none font-mono text-xs text-muted-foreground">$</span>
                            {running
                                ? <TextShimmer dir="ltr" text={revealHidden(command)} title={command} className="min-w-0 truncate font-mono text-xs text-foreground" />
                                : <span dir="ltr" title={command} className="min-w-0 truncate font-mono text-xs text-foreground">{revealHidden(command)}</span>}
                        </span>
                    )}
                    {headed && (
                        <span className={cn("flex shrink-0 items-center gap-2 text-xs tabular-nums text-muted-foreground", command === undefined && "flex-1")}>
                            {status !== null && (
                                <span className="flex items-center gap-1.5">
                                    {!running && <span aria-hidden className={cn("size-1.5 rounded-full", failed ? "bg-(--error)" : stopped ? "bg-muted-foreground" : "bg-(--success)")} />}
                                    <span key={status} className={cn("yunui-swap-in", failed && "text-soft")}>{status}</span>
                                </span>
                            )}
                            {duration !== undefined && <span>{duration}</span>}
                        </span>
                    )}
                    {copyable && (
                        <CopyButton iconOnly value={async () => { if (!(await copyToClipboard(ansiText(lines)))) throw new Error("copy"); }} labels={{ copy: words.copy, copied: words.copied, failed: words.copyFailed }} className={cn("ms-auto", !total && "invisible")} />
                    )}
                </div>
            )}
            <div
                ref={scroller}
                // what a program writes reads left to right wherever it is shown
                dir="ltr"
                onScroll={onScroll}
                tabIndex={stop}
                role="region"
                aria-label={command !== undefined ? `${words.region}: ${command}` : words.region}
                className={cn("overflow-y-auto overflow-x-hidden px-3 pb-2 font-mono text-xs leading-[1.125rem] text-soft [overflow-anchor:none] focus-ring-inset data-under:[mask-image:linear-gradient(to_bottom,transparent,black_1.25rem)]", heightClass, !headed && "pt-2", !headed && copyable && "pr-9 [[dir=rtl]_&]:pl-9 [[dir=rtl]_&]:pr-3")}
            >
                <div className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {total === 0 ? <p className="m-0 font-sans text-muted-foreground">{running ? words.waiting : words.empty}</p> : null}
                    {folds ? (
                        <>
                            {runs(lines, 0, head)}
                            {/* the row stays where it is, open or shut: nothing over it moves */}
                            <button type="button" aria-expanded={expanded} onClick={() => { const kept = left ?? total; turn(false); setLeft(kept); toggle(); }} className="my-1 flex h-6 w-full items-center gap-2 rounded-full font-sans text-xs text-muted-foreground transition-colors duration-(--dur-fast) hover:text-foreground focus-ring-inset">
                                <span aria-hidden className="flex gap-0.5"><i className="size-[3px] rounded-[1px] bg-current" /><i className="size-[3px] rounded-[1px] bg-current" /><i className="size-[3px] rounded-[1px] bg-current" /></span>
                                <span className="tabular-nums">{expanded ? words.hideAgain(hidden) : words.showHidden(hidden)}</span>
                            </button>
                            {expanded && runs(lines, head, tailFrom)}
                            {runs(lines, tailFrom, total)}
                        </>
                    ) : runs(lines, 0, total)}
                </div>
            </div>
            {left !== null && (running || fresh > 0) && (
                <span className="yunui-swap-in absolute inset-x-0 bottom-3 flex justify-center">
                    <JumpToLatest
                        label={words.jump}
                        count={fresh}
                        countLabel={words.newLines}
                        onClick={() => { turn(true); scroller.current?.focus({ preventScroll: true }); }}
                    />
                </span>
            )}
        </div>
    );
}
