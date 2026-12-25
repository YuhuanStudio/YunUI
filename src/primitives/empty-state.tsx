"use client";

import * as React from "react";
import { cn } from "../lib/cn";

interface EmptyStateProps {
    /** Icon/illustration shown above the title. */
    icon?: React.ReactNode;
    /** Heading text. In the `inline` size this is the message itself. */
    title: React.ReactNode;
    /** Supporting text below the title. */
    description?: React.ReactNode;
    /** Action slot (e.g. a primary button) below the text. */
    action?: React.ReactNode;
    /**
     * `default` is the full-screen placeholder. `compact` fits a small card (a dashboard
     * tile, a widget): the icon sits in a muted tile, left aligned, with tight spacing.
     * `inline` is the compact variant for a card or pane that has nothing in it (after
     * YunDesign's `YunEmptyState`): a 26px light glyph over a 13px tertiary message, centred,
     * at most 260px wide. A card holding one line of grey text reads as a bug; a glyph above
     * the sentence makes the emptiness look deliberate.
     * @defaultValue "default"
     */
    size?: "default" | "compact" | "inline";
    className?: string;
}

/** Centered "nothing here" placeholder with an icon, title, description, and action. */
export function EmptyState({ icon, title, description, action, size = "default", className }: EmptyStateProps) {
    if (size === "compact")
        return (
            <div className={cn("flex flex-col items-start gap-2", className)}>
                {icon && <div className="flex size-9 items-center justify-center rounded-xl bg-tile text-(--text-tertiary) [&_svg]:size-[18px]">{icon}</div>}
                <div>
                    <h3 className="text-sm font-medium leading-snug">{title}</h3>
                    {description && <p className="mt-0.5 text-xs leading-relaxed text-(--text-tertiary)">{description}</p>}
                </div>
                {action}
            </div>
        );
    if (size === "inline") {
        return (
            <div
                data-yunui="empty-state"
                data-size="inline"
                className={cn("mx-auto flex max-w-[260px] flex-col items-center gap-3 py-6 text-center", className)}
            >
                {icon && (
                    <div aria-hidden="true" className="text-(--text-muted) [&_svg]:size-[26px] [&_svg]:stroke-[1.25]">
                        {icon}
                    </div>
                )}
                <p className="m-0 text-[0.8125rem] leading-snug text-(--text-tertiary)">{title}</p>
                {description && <p className="m-0 -mt-1.5 text-[11px] leading-snug text-(--text-tertiary)">{description}</p>}
                {action}
            </div>
        );
    }
    return (
        <div className={cn("flex flex-col items-center justify-center py-12 text-center", className)}>
            {icon && <div className="text-4xl mb-4">{icon}</div>}
            <h3 className="yunui-card-title text-lg font-medium mb-1">{title}</h3>
            {description && <p className="text-sm text-muted-foreground mb-4 max-w-sm">{description}</p>}
            {action}
        </div>
    );
}
