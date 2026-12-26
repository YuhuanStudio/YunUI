"use client";

import { useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Chevron, disclosureClass } from "../primitives/parts";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../primitives/collapsible";

// =====================================================
// DISCLOSURE CARD
// Ported in spirit from YunDesign's `YunDisclosure` (YunAudio PanelView): a card whose header
// is the toggle. The one move that matters is the SUMMARY: it is shown only while the card is
// collapsed, so a closed section still answers its question ("MacBook mic -> YunAudio") and
// an open one does not repeat what its body already says. Sections that are read occasionally
// rather than watched collapse by default so the ones that matter stay visible.
// =====================================================

export interface DisclosureCardProps {
    /** Header label. */
    title: ReactNode;
    /** One-line state of the section, shown (truncated) only while collapsed. */
    summary?: ReactNode;
    /** Initial state when uncontrolled. Default collapsed. */
    defaultOpen?: boolean;
    /** Controlled open state. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
    /** The section body, rendered while open. */
    children?: ReactNode;
}

/** Collapsible card with a header summary visible only when closed. The card surface, with the house disclosure row as
 *  its header. Put side by side (siblings, no gap), several join into one card of rows. */
export function DisclosureCard({
    title,
    summary,
    defaultOpen = false,
    open,
    onOpenChange,
    className,
    children,
}: DisclosureCardProps) {
    const [internal, setInternal] = useState(defaultOpen);
    const isOpen = open ?? internal;
    const setOpen = (next: boolean) => {
        if (open === undefined) setInternal(next);
        onOpenChange?.(next);
    };
    return (
        <Collapsible
            open={isOpen}
            onOpenChange={setOpen}
            data-yunui="disclosure-card"
            data-state={isOpen ? "open" : "closed"}
            className={cn("rounded-2xl border border-border bg-card p-1.5", className)}
        >
            <CollapsibleTrigger asChild>
                <button type="button" className={cn(disclosureClass, "cursor-pointer")}>
                    <span title={typeof title === "string" ? title : undefined} className="max-w-[70%] shrink-0 truncate font-medium text-foreground">{title}</span>
                    {!isOpen && summary != null ? (
                        <span data-slot="summary" className="min-w-0 flex-1 truncate leading-snug text-muted-foreground">
                            {summary}
                        </span>
                    ) : (
                        <span className="flex-1" />
                    )}
                    <Chevron open={isOpen} />
                </button>
            </CollapsibleTrigger>
            <CollapsibleContent className="motion-reduce:animate-none">
                <div className="px-2 pb-1.5 pt-2">{children}</div>
            </CollapsibleContent>
        </Collapsible>
    );
}
