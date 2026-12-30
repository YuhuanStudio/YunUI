"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";
import { Button } from "../primitives/button";
import type { ErrorDetailsLabels } from "../primitives/error-details";
import { Progress } from "../primitives/progress";
import { StateMessage } from "../primitives/state-message";

// =====================================================
// RESULT STAGE
// Where a result appears. It holds its room through every state, so nothing under it jumps, and says the change of
// state once, in one live region. Presentation only: the host runs the work.
// =====================================================

export type ResultStageState = "empty" | "running" | "waiting" | "failed" | "cancelled" | "done";

export interface ResultStageProgress {
    /** 0 to 100. Left out (and without `step` and `steps`), the line slides: the amount is unknown. */
    value?: number;
    /** The step it is on, counted from 1. */
    step?: number;
    /** How many steps there are. */
    steps?: number;
    /** A few words beside the step: what is being done, how long is left. */
    label?: ReactNode;
}

interface Words {
    title?: ReactNode;
    description?: ReactNode;
}

export interface ResultStageLabels extends Omit<ErrorDetailsLabels, "failed"> {
    /** The copy button when copying failed. @defaultValue "Copy failed" */
    copyFailed?: string;
    /** @defaultValue title "Nothing here yet" */
    empty?: Words;
    /** @defaultValue title "Working…" */
    running?: Words;
    /** @defaultValue title "Waiting" */
    waiting?: Words;
    /** `description` stands in when there is no `error`. @defaultValue title "Something went wrong" */
    failed?: Words;
    /** @defaultValue title "Cancelled" */
    cancelled?: Words;
    /** Only read aloud. @defaultValue title "Done" */
    done?: Words;
    /** @defaultValue "Cancel" */
    cancel?: string;
    /** @defaultValue "Retry" */
    retry?: string;
    /** @defaultValue "Step 3 of 20" */
    step?: (step: number, steps: number) => string;
    /** Name of the progress line. @defaultValue "Progress" */
    progress?: string;
}

export interface ResultStageProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** What there is to show. */
    state: ResultStageState;
    /** The result; drawn when `state` is `done`. */
    children?: ReactNode;
    /** How far a `running` job is. */
    progress?: ResultStageProgress;
    /** What there is so far (a waveform, a rough picture), under the progress of a `running` or `waiting` job. */
    preview?: ReactNode;
    /** A Cancel button while `running` or `waiting`. */
    onCancel?: () => void;
    /** A Retry button when `failed` or `cancelled`. */
    onRetry?: () => void;
    /** One sentence about the failure. */
    error?: ReactNode;
    /** The raw error, behind "Details". A string can be copied. */
    details?: string | ReactNode;
    /** Buttons under a `done` result. */
    actions?: ReactNode;
    /** Glyph of the `empty` state. */
    icon?: ReactNode;
    /** The least height, kept in every state. A number is px. Not used with `ratio`. @defaultValue "16rem" */
    minHeight?: number | string;
    /** Width to height, as CSS writes it (`1`, `"16 / 9"`): the room is kept from the width. A taller result grows it. */
    ratio?: number | string;
    labels?: ResultStageLabels;
}

/** The room where a generated result appears: empty, running, waiting, failed, cancelled or done. */
export function ResultStage({ state, children, progress, preview, onCancel, onRetry, error, details, actions, icon, minHeight = "16rem", ratio, labels, className, style, ...props }: ResultStageProps) {
    const busy = state === "running" || state === "waiting";
    const title = labels?.[state]?.title ?? { empty: "Nothing here yet", running: "Working…", waiting: "Waiting", failed: "Something went wrong", cancelled: "Cancelled", done: "Done" }[state];
    const description = labels?.[state]?.description;
    const { step, steps } = progress ?? {};
    const value = progress?.value ?? (step !== undefined && steps ? (step / steps) * 100 : undefined);
    const stepped = step !== undefined && steps ? (labels?.step?.(step, steps) ?? `Step ${step} of ${steps}`) : null;
    const retry = onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            {labels?.retry ?? "Retry"}
        </Button>
    );
    // running and waiting are one face: going from one to the other does not fade in again
    const face = busy ? "busy" : state;

    return (
        <div
            {...props}
            data-yunui="result-stage"
            data-state={state}
            aria-busy={state === "running" || undefined}
            className={cn("relative flex w-full min-w-0 flex-col rounded-2xl bg-muted-soft p-4", className)}
            style={{ ...(ratio !== undefined ? { aspectRatio: ratio } : { minHeight }), ...style } as CSSProperties}
        >
            {/* the one thing read out: the state, and why it failed. Not the progress, which changes all the time */}
            <p role="status" className="sr-only">
                {state === "empty" ? null : <>{title}{state === "failed" && error != null ? <>. {error}</> : null}</>}
            </p>
            <div key={face} className="yunui-fade-in flex min-w-0 flex-1 flex-col gap-3">
                {state === "done" ? (
                    <>
                        <div className="min-w-0 flex-1">{children}</div>
                        {actions != null && <div className="flex flex-wrap items-center justify-end gap-2">{actions}</div>}
                    </>
                ) : busy ? (
                    <div className={"my-auto flex min-w-0 flex-col items-center gap-3 text-center"}>
                        <div className="flex min-w-0 max-w-full flex-col items-center gap-0.5">
                            <div className="flex min-w-0 items-center gap-2 text-ui font-medium text-foreground">
                                {/* a still dot: it waits, nothing moves */}
                                {state === "waiting" && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-muted-foreground" />}
                                <span className="min-w-0 break-words">{title}</span>
                            </div>
                            {description != null && <p className="m-0 text-balance text-xs text-muted-foreground">{description}</p>}
                        </div>
                        {state === "running" && (
                            <div className="flex w-full max-w-64 flex-col items-center gap-1.5">
                                <Progress value={value} indeterminate={value === undefined} label={labels?.progress ?? "Progress"} />
                                {(stepped || progress?.label != null) && (
                                    <p className="m-0 flex flex-wrap justify-center gap-x-2 text-2xs tabular-nums text-muted-foreground">
                                        {stepped && <span>{stepped}</span>}
                                        {progress?.label != null && <span>{progress.label}</span>}
                                    </p>
                                )}
                            </div>
                        )}
                        {preview != null && <div data-yunui="result-preview" className="w-full min-w-0">{preview}</div>}
                        {onCancel && (
                            <Button type="button" variant="outline" size="sm" onClick={onCancel}>
                                {labels?.cancel ?? "Cancel"}
                            </Button>
                        )}
                    </div>
                ) : (
                    <StateMessage
                        // the live region above speaks: this one is silent
                        role={undefined}
                        status={state === "failed" ? "error" : "empty"}
                        size="panel"
                        icon={state === "empty" ? icon : undefined}
                        title={title}
                        description={state === "failed" ? (error ?? description) : description}
                        details={state === "failed" ? details : undefined}
                        detailsLabels={labels && { details: labels.details, copy: labels.copy, copied: labels.copied, failed: labels.copyFailed }}
                        action={state === "empty" ? undefined : retry}
                        className="my-auto"
                    />
                )}
            </div>
        </div>
    );
}
