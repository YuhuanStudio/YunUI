"use client";

import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { Card } from "../primitives/card";
import { Pager, type PagerLabels, type PagerProps } from "../primitives/pager";
import { StateMessage } from "../primitives/state-message";

export interface Insight {
    id: string;
    /** The finding, in a sentence or two. */
    text: ReactNode;
    /** What shows it: a chart, a bar, a figure. */
    visual?: ReactNode;
    /** Buttons under it, such as a follow-up question. */
    actions?: ReactNode;
}

export interface InsightCardsLabels extends PagerLabels {
    title: string;
    empty: string;
    loading: string;
    error: string;
    retry: string;
}

export interface InsightCardsProps extends Omit<PagerProps, "children" | "labels" | "title"> {
    insights: Insight[];
    /** @defaultValue "ready" */
    status?: "ready" | "loading" | "error";
    onRetry?: () => void;
    labels?: Partial<InsightCardsLabels>;
}

const LABELS = { title: "Insights", empty: "No insights yet", loading: "Looking for insights…", error: "Insights could not be loaded", retry: "Retry" };

/** Findings one at a time, each a sentence with the visual that shows it: a `Pager` of cards. */
export function InsightCards({ insights, status = "ready", onRetry, labels, className, ...pager }: InsightCardsProps) {
    const text = mergeLabels(LABELS, labels);
    if (status !== "ready" || insights.length === 0) {
        return (
            <Card className={cn("min-w-0", className)}>
                <StateMessage
                    size="panel"
                    status={status === "ready" ? "empty" : status}
                    title={status === "loading" ? text.loading : status === "error" ? text.error : text.empty}
                    onRetry={status === "error" ? onRetry : undefined}
                    retryLabel={text.retry}
                />
            </Card>
        );
    }
    return (
        <Pager loop {...pager} title={text.title} labels={labels} className={className}>
            {insights.map((insight) => (
                <Card key={insight.id} className="flex h-full min-w-0 flex-col gap-3 p-4">
                    <p className="m-0 break-words text-sm leading-6 text-foreground">{insight.text}</p>
                    {insight.visual != null && <div className="min-w-0">{insight.visual}</div>}
                    {insight.actions != null && <div className="mt-auto flex flex-wrap items-center gap-1.5">{insight.actions}</div>}
                </Card>
            ))}
        </Pager>
    );
}
