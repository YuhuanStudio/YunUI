"use client";

import { type ReactNode } from "react";
import { cn } from "../lib/cn";

// =====================================================
// MODEL MANAGER CARD
// A dense admin "model row" rendered as a card — every column an admin table
// carries (name + ids, provider, developer, type, status, context / resolution,
// max output, price in/out, capabilities, row actions) laid out top-to-bottom so
// model management reads on any width instead of a wide scrolling table.
// Domain-agnostic: every value is a slot the consumer fills.
// =====================================================

/** One labelled spec shown in the card's spec grid. */
export interface ModelManagerField {
    label: ReactNode;
    value: ReactNode;
    /** @deprecated No effect: every field has a line of its own. */
    full?: boolean;
}

export interface ModelManagerCardProps {
    /** Leading model icon. */
    icon?: ReactNode;
    /** Model display name (the card title). */
    name: ReactNode;
    /** Inline status badges next to the name (YAML, deprecated, inactive, suspended…). */
    nameBadges?: ReactNode;
    /** Id / alias chips rendered under the name. */
    ids?: ReactNode;
    /** Row-select control (a checkbox). Leads the identity line. */
    selectSlot?: ReactNode;
    /** Row actions (edit / enable / inspect / delete …), at the
     *  top right corner. */
    actions?: ReactNode;
    /** Labelled specs — provider, developer, type, status, context/resolution,
     *  max output, price: a name and a reading to a line. */
    fields?: ModelManagerField[];
    /** Capability badges + an optional label. */
    capabilities?: { label?: ReactNode; value: ReactNode };
    /** Mark the card selected (a darker border and a tint). */
    selected?: boolean;
    /**
     * `card` (default) is the full admin card. `row` is one lean line for a long list inside a
     * settings group: icon, name + badges, ids, the capability glyphs inline, and `selectSlot`
     * (a switch, say) at the end beside `actions`. `fields` are not shown in a row.
     */
    variant?: "card" | "row";
    className?: string;
}

/** A model-management row as a card: identity first, then its facts. */
export function ModelManagerCard({
    icon,
    name,
    nameBadges,
    ids,
    selectSlot,
    actions,
    fields,
    capabilities,
    selected,
    variant = "card",
    className,
}: ModelManagerCardProps) {
    if (variant === "row") {
        return (
            <div data-yunui="model-manager-row" data-selected={selected || undefined} className={cn("flex items-center gap-3 py-2 max-sm:flex-wrap", className)}>
                {icon && <div className="shrink-0">{icon}</div>}
                <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="min-w-0 truncate text-sm">{name}</span>
                        {capabilities && <span className="flex shrink-0 items-center gap-1">{capabilities.value}</span>}
                        {nameBadges}
                    </div>
                    {ids && <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-1 text-xs text-muted-foreground">{ids}</div>}
                </div>
                {(selectSlot || actions) && (
                    <div className="flex shrink-0 items-center gap-1.5 max-sm:basis-full max-sm:justify-end">
                        {actions && <div className="flex items-center gap-0.5 text-muted-foreground">{actions}</div>}
                        {selectSlot}
                    </div>
                )}
            </div>
        );
    }
    // One thing leads (who the model is); what is known about it is a quiet list, names at the left and readings at the
    // right on one edge.
    return (
        <div
            data-yunui="model-manager-card"
            data-selected={selected || undefined}
            className={cn("rounded-2xl border border-border bg-card p-4", selected && "border-edge bg-muted-soft", className)}
        >
            {/* where there is no room beside the name, the actions take the next line rather than squeeze it */}
            <div className="flex flex-wrap items-start gap-3">
                {selectSlot && <div className="flex h-9 shrink-0 items-center">{selectSlot}</div>}
                {icon && <div className="shrink-0">{icon}</div>}
                <div className="min-w-36 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="min-w-0 break-words text-sm font-semibold leading-5">{name}</span>
                        {nameBadges}
                    </div>
                    {ids && <div className="mt-1 flex flex-wrap items-center gap-1">{ids}</div>}
                </div>
                {actions && <div className="-mr-1.5 -mt-1 ml-auto flex shrink-0 items-center gap-0.5 text-muted-foreground">{actions}</div>}
            </div>

            {fields && fields.length > 0 && (
                <dl className="m-0 mt-4 flex flex-col gap-1.5 text-ui">
                    {fields.map((f, i) => (
                        <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-4">
                            <dt className="text-muted-foreground">{f.label}</dt>
                            <dd className="m-0 ml-auto min-w-0 break-words text-right tabular-nums">{f.value}</dd>
                        </div>
                    ))}
                </dl>
            )}

            {capabilities && (
                <div className="mt-3">
                    {capabilities.label && <div className="mb-1.5 text-xs text-muted-foreground">{capabilities.label}</div>}
                    <div className="flex flex-wrap gap-1.5">{capabilities.value}</div>
                </div>
            )}
        </div>
    );
}

export default ModelManagerCard;
