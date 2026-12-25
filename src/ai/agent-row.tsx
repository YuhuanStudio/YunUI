"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Check, CircleAlert, Clock3, X } from "lucide-react";
import { cn } from "../lib/cn";
import { NavStateIndicator } from "../patterns/nav-state-indicator";
import { Button } from "../primitives/button";
import { Chevron, disclosureClass } from "../primitives/parts";
import { TextShimmer } from "../primitives/text-shimmer";

// The one row of an agent's work: thinking, a tool call, a task, a request for approval, a group of them.
// Running is the line at the left breathing and the title shimmering; done is a small check; anything that needs
// reading (failed, waiting, denied) is a word. Not exported from the package.

export type AgentRowState = "pending" | "running" | "done" | "failed" | "waiting" | "cancelled";

/** The one quiet block for arguments, commands and output. */
export const agentMonoClass = "m-0 max-h-72 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted-soft px-2.5 py-2 font-mono text-xs leading-relaxed text-soft focus-ring-inset";

/** The mark of a row that has no glyph of its own (a task, a step): its state. */
export function stateMark(state: AgentRowState) {
    const common = "size-3.5 shrink-0";
    // The line beside the row already breathes: a dot, not a second thing that moves.
    if (state === "running") return <span aria-hidden className="flex size-3.5 shrink-0 items-center justify-center"><span className="size-1.5 rounded-full bg-foreground" /></span>;
    if (state === "done") return <Check aria-hidden className={cn(common, "text-muted-foreground")} />;
    if (state === "failed") return <CircleAlert aria-hidden className={cn(common, "text-error")} />;
    if (state === "waiting") return <CircleAlert aria-hidden className={cn(common, "text-warning")} />;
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
    return <span className={cn("shrink-0 text-xs", state === "failed" ? "text-error" : state === "waiting" ? "text-warning" : "text-muted-foreground")}>{label}</span>;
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
    const classes = cn(disclosureClass, agentInset, "relative min-h-8 py-1 disabled:cursor-default", className);
    if (as === "div") return <div className={cn(classes, "hover:bg-transparent")}>{content}</div>;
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

/** The answers to a request: one solid, the rest quiet. */
export function AgentDecision({ allowLabel, alwaysLabel, denyLabel, onAllow, onAlways, onDeny, busy, disabled, busyLabel }: {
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
}) {
    const off = disabled || busy;
    return (
        <div className="flex flex-wrap items-center gap-1">
            <Button type="button" size="sm" variant="primary" disabled={off || !onAllow} onClick={() => { if (!off) onAllow?.(); }}>{allowLabel}</Button>
            {alwaysLabel && onAlways ? <Button type="button" size="sm" variant="ghost" disabled={off} onClick={() => { if (!off) onAlways(); }}>{alwaysLabel}</Button> : null}
            <Button type="button" size="sm" variant="ghost" disabled={off || !onDeny} onClick={() => { if (!off) onDeny?.(); }}>{denyLabel}</Button>
            {busy && busyLabel ? <span role="status" className="text-xs text-muted-foreground">{busyLabel}</span> : null}
        </div>
    );
}
