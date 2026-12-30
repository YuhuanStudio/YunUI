"use client";

import { useState, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { Check, CircleAlert, Clock3, Pause, TriangleAlert, X } from "lucide-react";
import { cn } from "../lib/cn";
import { NavStateIndicator } from "../patterns/nav-state-indicator";
import { Button } from "../primitives/button";
import { Chevron, disclosureClass } from "../primitives/parts";
import { TextShimmer } from "../primitives/text-shimmer";

// The one row of an agent's work: thinking, a tool call, a task, a request for approval, a group of them.
// Running is the line at the left breathing and the title shimmering; done is a small check; anything that needs
// reading (failed, waiting, denied) is a word. Not exported from the package.

export type AgentRowState = "pending" | "running" | "done" | "warning" | "failed" | "waiting" | "paused" | "cancelled";

/** The one quiet block for arguments, commands and output. */
export const agentMonoClass = "m-0 max-h-72 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted-soft px-2.5 py-2 font-mono text-xs leading-relaxed text-soft focus-ring-inset";

/**
 * The one mark of each state, everywhere: queued, running, paused, waiting, done, warning, failed, stopped. A row with
 * no glyph of its own wears it; AgentRunStatus, AgentPlan, AgentJobCard and AgentTimeline take theirs from here.
 */
export function stateMark(state: AgentRowState) {
    const common = "size-3.5 shrink-0";
    // The line beside the row already breathes: a dot, not a second thing that moves.
    if (state === "running") return <span aria-hidden data-mark="running" className="flex size-3.5 shrink-0 items-center justify-center"><span className="size-1.5 rounded-full bg-foreground" /></span>;
    if (state === "done") return <Check aria-hidden data-mark="done" className={cn(common, "text-muted-foreground")} />;
    if (state === "failed") return <CircleAlert aria-hidden data-mark="failed" className={cn(common, "text-error")} />;
    if (state === "waiting") return <CircleAlert aria-hidden data-mark="waiting" className={cn(common, "text-warning")} />;
    if (state === "warning") return <TriangleAlert aria-hidden data-mark="warning" className={cn(common, "text-warning")} />;
    if (state === "paused") return <Pause aria-hidden data-mark="paused" className={cn(common, "text-muted-foreground")} />;
    if (state === "cancelled") return <X aria-hidden data-mark="stopped" className={cn(common, "text-muted-foreground")} />;
    return <Clock3 aria-hidden data-mark="queued" className={cn(common, "text-muted-foreground")} />;
}

/**
 * Words that are drawn whole or not at all: where the line has no room for them they drop to a second line that is not
 * shown, so nothing is cut mid-letter. `shrink` says how soon they go.
 */
export function Fit({ children, className, textClassName, ...props }: HTMLAttributes<HTMLSpanElement> & { textClassName?: string }) {
    return (
        <span className={cn("flex h-4 min-w-0 flex-wrap overflow-hidden leading-4", className)} {...props}>
            <span aria-hidden className="h-4 w-0" />
            <span className={cn("whitespace-nowrap", textClassName)}>{children}</span>
        </span>
    );
}

const STATUS_DOT: Partial<Record<AgentRowState, string>> = { failed: "bg-(--error)", waiting: "bg-(--warning)", warning: "bg-(--warning)", paused: "bg-muted-foreground", cancelled: "bg-muted-foreground", pending: "bg-muted-foreground" };

/** A row's state after its title: a dot and words. `marked` says the row's own mark already draws it. */
export function AgentStatus({ state, label, marked }: { state: AgentRowState; label: string; marked?: boolean }) {
    if (state === "done" || state === "running") {
        return (
            <>
                {state === "done" && !marked ? <span className="yunui-icon-swap yunui-check-draw flex shrink-0"><Check aria-hidden className="size-3 text-muted-foreground" /></span> : null}
                <span className="sr-only">{label}</span>
            </>
        );
    }
    const dot = marked ? undefined : STATUS_DOT[state];
    const urgent = state === "failed" || state === "waiting" || state === "warning";
    const ink = urgent ? "text-soft" : "text-muted-foreground";
    // A dot alone is only a colour: what went wrong or waits keeps its words, and the title is cut instead.
    if (dot && urgent) {
        return (
            <span data-status-words className={cn("flex max-w-[70%] shrink-0 items-center gap-1.5 text-xs", ink)}>
                <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dot)} />
                <span className={cn("min-w-0 truncate", ink)}>{label}</span>
            </span>
        );
    }
    return (
        // On a narrow row the words go before the title does; the mark stays.
        <span data-status-words className={cn("flex min-w-0 shrink-[100000] items-center text-xs", dot && "min-w-1.5", ink)}>
            {dot && <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dot)} />}
            <Fit textClassName={cn(dot && "pl-1.5", ink)}>{label}</Fit>
        </span>
    );
}

/** The line stands at the row's edge and the text 12px in. In a reply the rows hang out by that much (`-ml-3`), so their marks stand under the first letter of the answer. */
export const agentInset = "pl-3";

export interface AgentRowLineProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
    mark?: ReactNode;
    title: ReactNode;
    /** Shimmers the title (a string) and breathes the line. */
    live?: boolean;
    /** Attributes of the title's element. */
    titleProps?: Record<string, unknown>;
    titleClassName?: string;
    /** Quiet words after the title. */
    note?: ReactNode;
    status?: ReactNode;
    /** At the end of the row. */
    meta?: ReactNode;
    metaClassName?: string;
    metaProps?: Record<string, unknown>;
    /** The line stands still beside a row that is chosen or waits for the person. */
    marked?: boolean;
    /** Draws the chevron. */
    open?: boolean;
    /** A row nothing can be done with is a `div`. */
    as?: "button" | "div";
}

export function AgentRowLine({ mark, title, live, titleProps, titleClassName, note, status, meta, metaClassName, metaProps, marked, open, as = "button", className, ...props }: AgentRowLineProps) {
    const hasNote = note != null && note !== "";
    // A title that wraps: the mark and what follows keep to its first line, not the middle of the whole.
    const wraps = Boolean(titleClassName?.includes("whitespace-normal"));
    // The title is the last thing to give way: meta goes first, then the note, then the status words. The shrink factors
    // are orders of magnitude apart on purpose: a wrapping title breaks a word if it loses even a fraction of a pixel.
    const titleClass = cn("min-w-0 shrink truncate font-medium text-foreground", titleClassName);
    const text = typeof title === "string" ? title : undefined;
    const hasMeta = meta != null && meta !== "";
    const content = (
        <>
            <NavStateIndicator active={live || marked} running={live} style={{ left: 0 }} />
            {mark != null ? <span className={cn("flex min-h-4 min-w-3.5 shrink-0 items-center justify-center text-muted-foreground", wraps && "h-5")}>{mark}</span> : null}
            <span className={cn("flex min-w-0 flex-auto items-center gap-2", wraps && "items-start yunui-lead [&>svg]:mt-[3px] [&>svg]:min-h-0")}>
                {live && text !== undefined
                    ? <TextShimmer text={text} title={text} className={titleClass} {...titleProps} />
                    : <span key={text} title={text} className={titleClass} {...titleProps}>{title}</span>}
                {hasNote ? <span title={typeof note === "string" ? note : undefined} className="flex h-5 min-w-0 shrink-[100000000] flex-wrap overflow-hidden text-muted-foreground"><span aria-hidden className="h-5 w-0" /><span className="min-w-[min(3ch,100%)] flex-[1_1_0%] truncate">{note}</span></span> : null}
                {/* Beside the words it opens: at the far end of a wide transcript it belonged to nothing. Before the status,
                    whose box may keep room its dropped words no longer fill. */}
                {open !== undefined ? <Chevron open={open} /> : null}
                {status}
            </span>
            {hasMeta ? (
                metaClassName
                    ? <span className={cn("max-w-[45%] shrink-0 truncate text-xs tabular-nums text-muted-foreground", metaClassName)} {...metaProps}>{meta}</span>
                    : <Fit className="max-w-[45%] shrink-[1000000] text-xs tabular-nums text-muted-foreground" {...metaProps}>{meta}</Fit>
            ) : null}
        </>
    );
    const classes = cn(disclosureClass, agentInset, // No fill under the pointer: the line stands at the edge of the row, and a fill cut it in half.
        "relative min-h-8 py-1 hover:bg-transparent hover:[&_svg]:text-foreground disabled:cursor-default", wraps && "items-start py-1.5", className);
    if (as === "div") return <div className={cn(classes, "hover:[&_svg]:text-muted-foreground")}>{content}</div>;
    return <button type="button" className={classes} {...props}>{content}</button>;
}

/**
 * What a row opens: it follows its content's height, and closed content leaves the tab order. The content is not
 * built until the first opening (a transcript held every collapsed thought, output and diff), and stays after.
 */
export function AgentDisclosure({ id, open, keep, children }: { id?: string; open: boolean; /** Build the content while closed too. */ keep?: boolean; children: ReactNode }) {
    const [opened, setOpened] = useState(open);
    if (open && !opened) setOpened(true);
    return (
        <div id={id} data-open={open} aria-hidden={!open} inert={!open} className="yunui-disclosure min-w-0">
            <div className="min-h-0 overflow-hidden">{open || opened || keep ? children : null}</div>
        </div>
    );
}

/** Under the title, past the mark. */
export const agentIndent = (marked: boolean) => (marked ? "pl-[2.125rem]" : "pl-3");

/**
 * Keys 1-9 press the answers of a request, in the order they are drawn, while focus is inside it and not in a field.
 * An answer is any element with `data-agent-answer`, so a host's own content can offer some too.
 */
export function onAnswerKey(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing || !/^[1-9]$/.test(event.key)) return;
    if ((event.target as HTMLElement).closest("input:not([type=radio]):not([type=checkbox]), textarea, select, [contenteditable]:not([contenteditable=false])")) return;
    const answer = event.currentTarget.querySelectorAll<HTMLElement>("[data-agent-answer]")[Number(event.key) - 1];
    if (!answer) return;
    event.preventDefault();
    answer.click();
}

export type AgentAnswer = "allow" | "always" | "deny";

/** Attributes a host hangs on an answer's button, for its own styles, tests and analytics. */
export type AgentAnswerAttributes = {
    [key: `data-${string}`]: string | undefined;
    [key: `aria-${string}`]: string | boolean | undefined;
    /** -1 keeps an answer out of the Tab order, where the host gives it a key of its own. */
    tabIndex?: number;
};

/** `true` draws each answer's number. A map draws the host's own hint instead, by answer id ("allow", "always", "deny" or its own). */
export type AgentKeyHints = boolean | Readonly<Record<string, ReactNode>>;

/** An answer of the host's own, beside allow, always and deny. */
export interface AgentExtraAnswer {
    /** Reported with the request's id; also the button's `data-agent-answer`. */
    id: string;
    label: string;
    disabled?: boolean;
    attributes?: AgentAnswerAttributes;
}

/** The answers to a request: one solid, the rest quiet. */
export function AgentDecision({ allowLabel, alwaysLabel, denyLabel, onAllow, onAlways, onDeny, denyShown = true, answers: extra = [], onAnswer, attributes, busy, disabled, busyLabel, choice, keyHints }: {
    allowLabel: string;
    alwaysLabel?: string;
    denyLabel: string;
    onAllow?: () => void;
    onAlways?: () => void;
    onDeny?: () => void;
    /** False where there is no way to refuse: nothing is drawn, rather than a dead button. */
    denyShown?: boolean;
    /** Drawn between the allowing answers and the refusing one. */
    answers?: readonly AgentExtraAnswer[];
    onAnswer?: (answerId: string) => void;
    /** Attributes of the three fixed buttons. */
    attributes?: Partial<Record<AgentAnswer, AgentAnswerAttributes>>;
    /** The host is delivering an answer. */
    busy?: boolean;
    disabled?: boolean;
    busyLabel?: string;
    /** The current answer, when the host knows it; otherwise the one last pressed. */
    choice?: AgentAnswer | (string & {});
    /** Draws each answer's number key, or the host's own hint. */
    keyHints?: AgentKeyHints;
}) {
    const [pressed, setPressed] = useState<string>();
    const chosen = choice ?? pressed;
    const answers: { id: string; label?: string; run?: () => void; shown: boolean; disabled?: boolean; attributes?: AgentAnswerAttributes }[] = [
        { id: "allow", label: allowLabel, run: onAllow, shown: true, attributes: attributes?.allow },
        { id: "always", label: alwaysLabel, run: onAlways, shown: Boolean(alwaysLabel && onAlways), attributes: attributes?.always },
        ...extra.map((answer) => ({ id: answer.id, label: answer.label, run: onAnswer && (() => onAnswer(answer.id)), shown: true, disabled: answer.disabled, attributes: answer.attributes })),
        { id: "deny", label: denyLabel, run: onDeny, shown: denyShown, attributes: attributes?.deny },
    ].filter((answer) => answer.shown);
    const off = disabled || busy;
    return (
        <div className="flex flex-wrap items-center gap-1">
            {answers.map((answer, index) => {
                const hint = typeof keyHints === "object" ? keyHints[answer.id] : keyHints ? index + 1 : undefined;
                return (
                <Button
                    aria-keyshortcuts={String(index + 1)}
                    {...answer.attributes}
                    key={answer.id}
                    type="button"
                    size="sm"
                    variant={answer.id === "allow" ? "primary" : "ghost"}
                    data-agent-answer={answer.id}
                    aria-current={chosen === answer.id ? "true" : undefined}
                    disabled={off || answer.disabled || !answer.run}
                    onClick={() => { if (off) return; setPressed(answer.id); answer.run?.(); }}
                >
                    {chosen === answer.id ? <Check aria-hidden className="size-3.5" /> : null}
                    {answer.label}
                    {hint != null ? <kbd aria-hidden className="ml-1 font-mono text-2xs font-normal">{hint}</kbd> : null}
                </Button>
                );
            })}
            {busy && busyLabel ? <span role="status" className="text-xs text-muted-foreground">{busyLabel}</span> : null}
        </div>
    );
}
