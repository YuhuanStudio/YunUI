"use client";

import { type ReactNode } from "react";
import { AlertCircle, Sparkles } from "lucide-react";
import { cn } from "../lib/cn";
import { StateMessage } from "../primitives/state-message";

// =====================================================
// FEATURE LOCKED STATE
// The centered "this feature isn't available to you" screen — an icon tile,
// a title, a description, and an optional dashed "restricted" note card. Pure
// presentation; the host owns the feature-flag check and renders this as the
// fallback when a feature is off.
// =====================================================

export interface FeatureLockedStateProps {
    /** Glyph inside the top medallion (defaults to a sparkles icon). */
    icon?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    /** Heading of the dashed note card; the card shows when this or `noteText` is set. */
    noteTitle?: ReactNode;
    /** Body of the dashed note card. */
    noteText?: ReactNode;
    className?: string;
}

export function FeatureLockedState({ icon, title, description, noteTitle, noteText, className }: FeatureLockedStateProps) {
    return (
        <div className={cn("flex min-h-[60vh] items-center justify-center", className)}>
            <StateMessage as="h2" icon={icon ?? <Sparkles />} title={title} description={description}>
                {(noteTitle || noteText) && (
                    <div className="mt-1 flex w-full items-start gap-2 rounded-2xl border border-dashed border-border bg-muted-soft p-3 text-left text-xs text-muted-foreground">
                        <AlertCircle aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                        <div className="min-w-0">
                            {noteTitle && <p className="m-0 font-medium text-soft">{noteTitle}</p>}
                            {noteText && <p className="m-0">{noteText}</p>}
                        </div>
                    </div>
                )}
            </StateMessage>
        </div>
    );
}
