"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { useClientWidth } from "../lib/hooks";
import { mergeLabels } from "../lib/merge-labels";

/** Below this much room for each, the names of steps across give way to one line about the current one. */
const EACH = 104;

interface Step {
    /** The milestone's label. */
    title: React.ReactNode;
    /** Optional second line under the title. */
    description?: React.ReactNode;
    /** It may be passed over: its line is broken until it is done. */
    optional?: boolean;
    /** It failed, in a few words: they stand where the description did. */
    error?: React.ReactNode;
    /** Finished, although it lies ahead (the reader went back). Steps before `current` are done already. */
    done?: boolean;
    /** How far the current step is, 0 to 1. @defaultValue 0.5 */
    progress?: number;
}

interface StepsLabels {
    done?: string;
    failed?: string;
    optional?: string;
    position?: (step: number, total: number) => string;
    /** A step that failed, named where only one line has room. @defaultValue "Payment: Card declined" */
    failure?: (step: React.ReactNode, error: React.ReactNode) => React.ReactNode;
}

const WORDS: Required<StepsLabels> = {
    done: "Completed",
    failed: "Failed",
    optional: "Optional",
    position: (step, total) => `${step} of ${total}`,
    failure: (step, error) => <>{step}: {error}</>,
};

interface StepsProps extends Omit<React.HTMLAttributes<HTMLOListElement>, "children"> {
    /** The milestones, in order, from first to last. */
    steps: Step[];
    /** Zero-based index of the active step; earlier steps render as completed. */
    current?: number;
    /** `horizontal` puts them side by side; where the names have no room, one line under them says which. @defaultValue "vertical" */
    orientation?: "vertical" | "horizontal";
    /** Steps can be pressed: those done, failed or behind the current one. */
    onStepChange?: (index: number) => void;
    /** Only in order. `false`: any step can be pressed. @defaultValue true */
    linear?: boolean;
    labels?: StepsLabels;
}

type State = "done" | "active" | "upcoming" | "failed";

/**
 * Progress through stages. Each step is a length of the short line: full when it is done, part full while it is the one,
 * empty ahead, broken where it may be passed over, red where it failed. Down the side, or lying across.
 */
export function Steps({ steps, current = 0, orientation = "vertical", onStepChange, linear = true, labels, className, ...props }: StepsProps) {
    const words = mergeLabels(WORDS, labels);
    const across = orientation === "horizontal";
    const list = React.useRef<HTMLOListElement>(null);
    const width = useClientWidth(list, across);
    const tight = across && width > 0 && width < steps.length * EACH;
    const stateOf = (step: Step, i: number): State => (step.error != null ? "failed" : i === current ? "active" : i < current || step.done ? "done" : "upcoming");
    const at = Math.min(steps.length - 1, Math.max(0, current));
    const shown = steps[at];
    // narrow, a failure elsewhere would be a red line and nothing more: it takes the second line
    const elsewhere = shown?.error == null ? steps.find((step) => step.error != null) : undefined;

    const items = (
        <ol ref={list} data-orientation={orientation} className={cn("m-0 list-none p-0", across ? "grid w-full grid-flow-col auto-cols-fr gap-1.5" : "flex flex-col gap-1", !across && className)} {...props}>
            {steps.map((step, i) => {
                const state = stateOf(step, i);
                const pressable = !!onStepChange && i !== current && (!linear || i < current || step.done || step.error != null);
                const fill = state === "upcoming" ? 0 : state === "active" ? Math.min(1, Math.max(0, step.progress ?? 0.5)) : 1;
                const note = step.error ?? step.description ?? (step.optional ? words.optional : null);
                const inner = (
                    <>
                        <span aria-hidden="true" className="yunui-step-line" data-state={state} data-broken={step.optional && state === "upcoming" ? "" : undefined} style={{ "--step-fill": fill } as React.CSSProperties}>
                            <span className="yunui-step-line-fill" />
                        </span>
                        <span className={cn("block min-w-0", tight && "sr-only")}>
                            <span aria-current={i === current ? "step" : undefined} className={cn("block text-ui font-medium leading-5", across ? "truncate" : "break-words", state === "upcoming" ? "text-muted-foreground" : state === "done" ? "text-soft" : "text-foreground")}>
                                {step.title}
                            </span>
                            {/* a line is kept for it across, so that a failure moves nothing */}
                            {(note != null || across) && (
                                <span title={across && typeof note === "string" ? note : undefined} className={cn("block min-h-4 text-xs leading-4", across && "truncate", state === "failed" ? "text-error" : "text-muted-foreground")}>
                                    {note}
                                </span>
                            )}
                            {state === "done" && <span className="sr-only">{words.done}</span>}
                            {state === "failed" && <span className="sr-only">{words.failed}</span>}
                            {step.optional && (step.description != null || step.error != null) && <span className="sr-only">{words.optional}</span>}
                        </span>
                    </>
                );
                const box = cn("flex w-full min-w-0 rounded-xl text-left", across ? "flex-col gap-2 py-1.5" : "gap-3 py-1 pl-2 pr-3", across && !tight && "px-1.5");
                return (
                    <li key={i} className="flex min-w-0">
                        {pressable ? (
                            <button type="button" onClick={() => onStepChange(i)} className={cn(box, "transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset")}>{inner}</button>
                        ) : (
                            <div className={box}>{inner}</div>
                        )}
                    </li>
                );
            })}
        </ol>
    );
    if (!across) return items;
    return (
        <div data-yunui="steps" className={cn("w-full min-w-0", className)}>
            {items}
            {tight && shown && (
                // the names are read from the list above; this is for the eye
                <p key={at} aria-hidden="true" data-slot="steps-now" className="yunui-swap-in m-0 mt-1 flex min-h-9 min-w-0 items-baseline gap-2">
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{words.position(at + 1, steps.length)}</span>
                    <span className="min-w-0">
                        <span className="block truncate text-ui font-medium text-foreground">{shown.title}</span>
                        <span className={cn("block min-h-4 truncate text-xs", shown.error != null || elsewhere ? "text-error" : "text-muted-foreground")}>
                            {elsewhere ? words.failure(elsewhere.title, elsewhere.error) : shown.error ?? shown.description ?? (shown.optional ? words.optional : null)}
                        </span>
                    </span>
                </p>
            )}
        </div>
    );
}
