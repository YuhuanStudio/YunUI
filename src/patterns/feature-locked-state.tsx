"use client";

import { type ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "../lib/cn";
import { StateMessage } from "../primitives/state-message";

// =====================================================
// FEATURE LOCKED STATE
// The centered "this feature isn't available to you" screen: an icon tile, a title,
// one sentence and one thing to do about it. Pure presentation; the host owns the
// feature-flag check and renders this as the fallback when a feature is off.
// =====================================================

export interface FeatureLockedStateProps {
    /** Glyph inside the top medallion (defaults to a sparkles icon). */
    icon?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    /** The one thing to do about it, usually a `Button`. */
    action?: ReactNode;
    /** A second, quieter heading. Prefer saying it all in `description`. */
    noteTitle?: ReactNode;
    /** A second, quieter line under the action. */
    noteText?: ReactNode;
    className?: string;
}

export function FeatureLockedState({ icon, title, description, action, noteTitle, noteText, className }: FeatureLockedStateProps) {
    return (
        <div className={cn("flex min-h-[60vh] items-center justify-center", className)}>
            <StateMessage as="h2" className="text-balance" icon={icon ?? <Sparkles />} title={title} description={description} action={action}>
                {(noteTitle || noteText) && (
                    // under the button
                    <div className="order-last w-full text-xs text-muted-foreground">
                        {noteTitle && <p className="m-0 font-medium text-soft">{noteTitle}</p>}
                        {noteText && <p className="m-0">{noteText}</p>}
                    </div>
                )}
            </StateMessage>
        </div>
    );
}
