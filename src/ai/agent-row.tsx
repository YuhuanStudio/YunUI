"use client";

import { useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { Check, CircleAlert, Clock3, Pause, X } from "lucide-react";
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

/** The mark of a row that has no glyph of its own (a task, a step): its state. */
export function stateMark(state: AgentRowState) {
    const common = "size-3.5 shrink-0";
    // The line beside the row already breathes: a dot, not a second thing that moves.
    if (state === "running") return <span aria-hidden className="flex size-3.5 shrink-0 items-center justify-center"><span className="size-1.5 rounded-full bg-foreground" /></span>;
    if (state === "done") return <Check aria-hidden className={cn(common, "text-muted-foreground")} />;
    if (state === "failed") return <CircleAlert aria-hidden className={cn(common, "text-error")} />;
    if (state === "waiting" || state === "warning") return <CircleAlert aria-hidden className={cn(common, "text-warning")} />;
    if (state === "paused") return <Pause aria-hidden className={cn(common, "text-muted-foreground")} />;
    if (state === "cancelled") return <X aria-hidden className={cn(common, "text-muted-foreground")} />;
    return <Clock3 aria-hidden className={cn(common, "text-muted-foreground")} />;
}

/** A row's state after its title. `marked` says the row's own mark already draws done. */
export function AgentStatus({ state, label, marked }: { state: AgentRowState; label: string; marked?: boolean }) {
    if (state === "done" || state === "running") {
        return (
            <>
                {state === "done" && !marked ? <span className="yunui-icon-swap yunui-check-draw flex shrink-0"><Check aria-hidden className="size-3 text-muted-foreground" /></span> : null}
                <span className="sr-only">{label}</span>
            </>
        );
    }
    // Finished, with something to read: the colour is on the mark, the words stay ordinary.
    if (state === "warning") {
        return (
            <span className="flex shrink-0 items-center gap-1 text-xs text-soft">
                {marked ? null : <CircleAlert aria-hidden className="size-3 text-warning" />}
                {label}
            </span>
        );
    }
    const dot = marked ? undefined : { failed: "bg-(--error)", waiting: "bg-(--warning)" }[state as string];
    return (
        <span className={cn("inline-flex shrink-0 items-center gap-1.5 text-xs", state === "failed" || state === "waiting" ? "text-soft" : "text-muted-foreground")}>
            {dot && <span aria-hidden className={cn("size-1.5 rounded-full", dot)} />}
            {label}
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
    const titleClass = cn("truncate font-medium text-foreground", hasNote ? "max-w-[70%] shrink-0" : "min-w-0", titleClassName);
    const text = typeof title === "string" ? title : undefined;
    const content = (
        <>
            <NavStateIndicator active={live || marked} running={live} style={{ left: 0 }} />
            {mark != null ? <span className="flex min-h-4 min-w-3.5 shrink-0 items-center justify-center text-muted-foreground">{mark}</span> : null}
            <span className="flex min-w-0 flex-1 items-center gap-2">
                {live && text !== undefined
                    ? <TextShimmer text={text} title={text} className={titleClass} {...titleProps} />
                    : <span key={text} title={text} className={titleClass} {...titleProps}>{title}</span>}
                {hasNote ? <span className="min-w-0 truncate text-muted-foreground">{note}</span> : null}
                {status}
                {/* Beside the words it opens: at the far end of a wide transcript it belonged to nothing. */}
                {open !== undefined ? <Chevron open={open} /> : null}
            </span>
            {meta != null && meta !== "" ? <span className={cn("max-w-[45%] shrink-0 truncate text-xs tabular-nums text-muted-foreground", metaClassName)} {...metaProps}>{meta}</span> : null}
        </>
    );
    const classes = cn(disclosureClass, agentInset, // No fill under the pointer: the line stands at the edge of the row, and a fill cut it in half.
        "relative min-h-8 py-1 hover:bg-transparent hover:[&_svg]:text-foreground disabled:cursor-default", className);
    if (as === "div") return <div className={cn(classes, "hover:[&_svg]:text-muted-foreground")}>{content}</div>;
    return <button type="button" className={classes} {...props}>{content}</button>;
}

/** What a row opens: it follows its content's height, and closed content leaves the tab order. */
export function AgentDisclosure({ id, open, children }: { id?: string; open: boolean; children: ReactNode }) {
    return (
        <div id={id} data-open={open} aria-hidden={!open} inert={!open} className="yunui-disclosure min-w-0">
            <div className="min-h-0 overflow-hidden">{children}</div>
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

/** The answers to a request: one solid, the rest quiet. */
export function AgentDecision({ allowLabel, alwaysLabel, denyLabel, onAllow, onAlways, onDeny, busy, disabled, busyLabel, choice, keyHints }: {
    allowLabel: string;
    alwaysLabel?: string;
    denyLabel: string;
    onAllow?: () => void;
    onAlways?: () => void;
    onDeny?: () => void;
    /** The host is delivering an answer. */
    busy?: boolean;
    disabled?: boolean;
    busyLabel?: string;
    /** The current answer, when the host knows it; otherwise the one last pressed. */
    choice?: AgentAnswer;
    /** Draws each answer's number key. */
    keyHints?: boolean;
}) {
    const [pressed, setPressed] = useState<AgentAnswer>();
    const chosen = choice ?? pressed;
    const answers = [
        { id: "allow" as const, label: allowLabel, run: onAllow, shown: true },
        { id: "always" as const, label: alwaysLabel, run: onAlways, shown: Boolean(alwaysLabel && onAlways) },
        { id: "deny" as const, label: denyLabel, run: onDeny, shown: true },
    ].filter((answer) => answer.shown);
    const off = disabled || busy;
    return (
        <div className="flex flex-wrap items-center gap-1">
            {answers.map((answer, index) => (
                <Button
                    key={answer.id}
                    type="button"
                    size="sm"
                    variant={answer.id === "allow" ? "primary" : "ghost"}
                    data-agent-answer={answer.id}
                    aria-current={chosen === answer.id ? "true" : undefined}
                    aria-keyshortcuts={String(index + 1)}
                    disabled={off || !answer.run}
                    onClick={() => { if (off) return; setPressed(answer.id); answer.run?.(); }}
                >
                    {chosen === answer.id ? <Check aria-hidden className="size-3.5" /> : null}
                    {answer.label}
                    {keyHints ? <kbd aria-hidden className="ml-1 font-mono text-2xs font-normal">{index + 1}</kbd> : null}
                </Button>
            ))}
            {busy && busyLabel ? <span role="status" className="text-xs text-muted-foreground">{busyLabel}</span> : null}
        </div>
    );
}
