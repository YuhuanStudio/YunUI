"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "../lib/cn";

interface Step {
    /** The milestone's label. */
    title: React.ReactNode;
    /** Optional second line under the title. */
    description?: React.ReactNode;
}

interface StepsProps extends Omit<React.HTMLAttributes<HTMLOListElement>, "children"> {
    /** The milestones, in order, from first to last. */
    steps: Step[];
    /** Zero-based index of the active step; earlier steps render as completed. */
    current?: number;
}

/** Vertical progress stepper: completed / active / upcoming states with a connector. */
export function Steps({ steps, current = 0, className, ...props }: StepsProps) {
    return (
        <ol className={cn("flex flex-col", className)} {...props}>
            {steps.map((step, i) => {
                const state = i < current ? "done" : i === current ? "active" : "upcoming";
                const isLast = i === steps.length - 1;
                return (
                    <li key={i} className="flex gap-3">
                        <div className="flex flex-col items-center">
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium",
                                    state === "done" && "border-transparent bg-primary text-primary-foreground",
                                    state === "active" && "border-primary text-[color:var(--brand-ink,var(--text-primary))]",
                                    state === "upcoming" && "border-border text-muted-foreground"
                                )}
                            >
                                {state === "done" ? <Check className="size-3.5" /> : i + 1}
                            </span>
                            {!isLast && (
                                <span
                                    aria-hidden="true"
                                    className={cn("w-px flex-1 my-1", i < current ? "bg-primary" : "bg-border")}
                                />
                            )}
                        </div>
                        <div className={cn("min-w-0 break-words pb-6", isLast && "pb-0")}>
                            <p
                                aria-current={state === "active" ? "step" : undefined}
                                className={cn(
                                    "text-sm font-medium leading-6",
                                    state === "upcoming" ? "text-muted-foreground" : "text-foreground"
                                )}
                            >
                                {step.title}
                            </p>
                            {step.description && (
                                <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                            )}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
