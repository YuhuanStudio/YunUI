"use client";

import * as React from "react";
import { cn } from "../lib/cn";

interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Cap how many avatars render; the remainder collapse into a "+N" chip. */
    max?: number;
}

/** Overlapping row of `Avatar`s with an optional "+N" overflow chip. */
export function AvatarGroup({ className, max, children, ...props }: AvatarGroupProps) {
    const items = React.Children.toArray(children);
    const shown = max != null ? items.slice(0, max) : items;
    const overflow = items.length - shown.length;
    // The separating ring is an inline box-shadow (not a `ring-*`/`border-*`
    // utility) so it renders in any consumer without depending on those classes
    // being generated, and without changing the avatar's box size.
    const ring = { boxShadow: "0 0 0 2px var(--color-background)" };
    // The "+N" chip takes the first avatar's classes, so it follows the size the host gave them.
    const first = shown[0];
    const sized = React.isValidElement<{ className?: string }>(first) ? first.props.className : undefined;
    return (
        <div className={cn("flex items-center", className)} {...props}>
            {shown.map((child, i) => (
                <div key={i} className="yunui-overlap shrink-0 rounded-full" style={ring}>
                    {child}
                </div>
            ))}
            {overflow > 0 && (
                <div
                    className={cn("flex h-10 w-10 items-center justify-center text-xs font-medium tabular-nums", sized, "yunui-overlap shrink-0 rounded-full bg-muted text-soft")}
                    style={ring}
                >
                    +{overflow}
                </div>
            )}
        </div>
    );
}
