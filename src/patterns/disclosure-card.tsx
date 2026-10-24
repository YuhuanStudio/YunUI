"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../lib/cn";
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

/** Collapsible card with a header summary visible only when closed. Uses the `.card`-style surface without hover lift. */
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
            className={cn("rounded-[20px] border border-(--border-hairline) bg-(--bg-card) p-3", className)}
        >
            <CollapsibleTrigger asChild>
                <button
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"
                >
                    <span className="shrink-0 text-xs font-medium text-(--text-primary)">{title}</span>
                    {!isOpen && summary != null ? (
                        <span data-slot="summary" className="min-w-0 flex-1 truncate text-[0.8125rem] leading-snug text-(--text-tertiary)">
                            {summary}
                        </span>
                    ) : (
                        <span className="flex-1" />
                    )}
                    <ChevronDown
                        aria-hidden="true"
                        size={10}
                        strokeWidth={2.5}
                        className={cn(
                            "shrink-0 text-(--text-muted) transition-transform duration-(--dur-base) ease-out motion-reduce:transition-none",
                            !isOpen && "-rotate-90"
                        )}
                    />
                </button>
            </CollapsibleTrigger>
            <CollapsibleContent>
                <div className="pt-3">{children}</div>
            </CollapsibleContent>
        </Collapsible>
    );
}
