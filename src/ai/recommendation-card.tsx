"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { Button } from "../primitives/button";
import { FieldError } from "../primitives/parts";

export type RecommendationConfidence = "high" | "medium" | "low" | "none";

export interface Recommendation {
    id: string;
    /** The suggestion, as a sentence. */
    title: ReactNode;
    /** Why the agent suggests it. */
    reason?: ReactNode;
    /** How sure the agent is, said in words after the reason. */
    confidence?: RecommendationConfidence;
    /** The words of the action. Default "Accept". */
    actionLabel?: string;
    /** And once done. Default "Accepted". */
    doneLabel?: string;
    /** Its line among the other options; `title` when not given. */
    summary?: ReactNode;
}

export interface RecommendationCardLabels {
    accept?: string;
    accepted?: string;
    /** Heading over the other options. */
    otherOptions?: string;
    confidence?: Partial<Record<RecommendationConfidence, string>>;
}

const LABELS: Required<Omit<RecommendationCardLabels, "confidence">> = {
    accept: "Accept",
    accepted: "Accepted",
    otherOptions: "Other options",
};

const CONFIDENCE: Record<RecommendationConfidence, string> = {
    high: "High confidence.",
    medium: "Medium confidence.",
    low: "Low confidence.",
    none: "Not enough to go on.",
};

export interface RecommendationCardProps {
    /** The suggestion and its alternatives. The chosen one is shown; the others stand below it as lines to press. */
    options: readonly Recommendation[];
    /** What the card is asking: "Restock before the weekend?". */
    title?: ReactNode;
    selectedId?: string;
    /** @defaultValue the first option */
    defaultSelectedId?: string;
    onSelectedChange?: (id: string) => void;
    /** The option that has been done, or `null`. Uncontrolled, a press does it. */
    acceptedId?: string | null;
    onAccept?: (id: string) => void;
    /** The host is doing it. */
    busy?: boolean;
    /** Why it could not be done; the action stays for another try. */
    error?: ReactNode;
    labels?: RecommendationCardLabels;
    className?: string;
}

/** Both words in one cell, so a button that becomes its result keeps its width and moves nothing. */
function Swap({ done, from, to }: { done: boolean; from: string; to: string }) {
    return (
        <span className="grid justify-items-center">
            <span aria-hidden={done || undefined} className={cn("col-start-1 row-start-1", done && "invisible")}>{from}</span>
            <span aria-hidden={!done || undefined} className={cn("col-start-1 row-start-1 inline-flex items-center gap-1.5", !done && "invisible")}>
                <Check aria-hidden className="size-3.5" />
                {to}
            </span>
        </span>
    );
}

/**
 * A suggestion with its reason and how sure the agent is, the action, and the other options as plain lines; pressing
 * one makes it the suggestion. Presentational: the host owns the options and does the work.
 * Adapts Beautiful UI's `RecommendationCard.tsx` (commit d89776f, MIT).
 */
export function RecommendationCard({ options, title, selectedId, defaultSelectedId, onSelectedChange, acceptedId, onAccept, busy, error, labels, className }: RecommendationCardProps) {
    const L = mergeLabels(LABELS, labels);
    const id = useId();
    const [ownSelected, setOwnSelected] = useState(defaultSelectedId);
    const [ownAccepted, setOwnAccepted] = useState<string | null>(null);
    const action = useRef<HTMLButtonElement>(null);
    const active = options.find((option) => option.id === (selectedId ?? ownSelected)) ?? options[0];
    if (!active) return null;
    const others = options.filter((option) => option.id !== active.id);
    const done = (acceptedId !== undefined ? acceptedId : ownAccepted) === active.id;
    const sure = active.confidence ? labels?.confidence?.[active.confidence] ?? CONFIDENCE[active.confidence] : null;

    const pick = (next: string) => {
        if (selectedId === undefined) setOwnSelected(next);
        onSelectedChange?.(next);
        // the line pressed is gone; the action of what it became is next
        action.current?.focus({ preventScroll: true });
    };
    const accept = () => {
        if (done || busy) return;
        if (acceptedId === undefined && !error) setOwnAccepted(active.id);
        onAccept?.(active.id);
    };

    return (
        <section data-yunui="recommendation-card" aria-labelledby={title != null ? `${id}title` : undefined} className={cn("w-full min-w-0 max-w-md rounded-2xl border border-border bg-card", className)}>
            <div className="p-4 pb-3">
                {title != null ? <h3 id={`${id}title`} className="m-0 mb-1 break-words text-sm font-semibold text-foreground">{title}</h3> : null}
                <div aria-live="polite">
                    <div key={active.id} data-option={active.id} className="motion-enter min-w-0">
                        <p className="m-0 break-words text-ui text-foreground">{active.title}</p>
                        {active.reason != null || sure ? (
                            <div className="mt-1 break-words text-xs text-muted-foreground">
                                {active.reason}{active.reason != null && sure ? " " : null}{sure ? <span data-confidence={active.confidence}>{sure}</span> : null}
                            </div>
                        ) : null}
                    </div>
                </div>
                {error != null && !done ? <div role="alert" className="mt-2"><FieldError>{error}</FieldError></div> : null}
                <div className="mt-3">
                    {/* Done, it stays in place and in the tab order, and does nothing more. */}
                    <Button ref={action} type="button" size="sm" variant={done ? "secondary" : "primary"} loading={busy} aria-disabled={done || undefined} onClick={accept}>
                        <Swap done={done} from={active.actionLabel ?? L.accept} to={active.doneLabel ?? L.accepted} />
                    </Button>
                </div>
            </div>
            <span role="status" className="sr-only">{done ? active.doneLabel ?? L.accepted : ""}</span>
            {others.length ? (
                // The rows' fill reaches out to 4px from the card; their words keep the card's own text line.
                <div role="group" aria-label={L.otherOptions} className="px-1 pb-1">
                    <p className="m-0 px-3 pb-0.5 text-2xs font-medium text-muted-foreground">{L.otherOptions}</p>
                    {others.map((option) => (
                        <button key={option.id} type="button" onClick={() => pick(option.id)} className="dropdown-item min-h-8 w-full whitespace-normal break-words px-3 text-left text-ui focus-ring-inset">
                            {option.summary ?? option.title}
                        </button>
                    ))}
                </div>
            ) : null}
        </section>
    );
}
