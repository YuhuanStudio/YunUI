"use client";

import { useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";

export interface SkeletonSwapProps {
    /** False while loading: the skeleton shows. */
    ready: boolean;
    skeleton: ReactNode;
    children: ReactNode;
    className?: string;
}

/**
 * Skeleton to content without a pop and without a layout shift. While `ready` is false the skeleton
 * shows. When it turns true the content takes the same grid cell and arrives with `motion-enter` while
 * the skeleton leaves with `motion-exit` under it; the cell is as tall as the taller of the two, so
 * nothing around it moves. Content that is ready on first paint renders alone with no entrance, and
 * later updates never replay anything.
 */
export function SkeletonSwap({ ready, skeleton, children, className }: SkeletonSwapProps) {
    const hadSkeleton = useRef(!ready);
    const [skeletonGone, setSkeletonGone] = useState(ready);
    if (!ready) {
        hadSkeleton.current = true;
        if (skeletonGone) setSkeletonGone(false);
    }
    if (!hadSkeleton.current) return <>{children}</>;
    return (
        <div data-yunui="skeleton-swap" data-swap={ready ? "ready" : "loading"} aria-busy={!ready || undefined} className={cn("grid", className)}>
            {!skeletonGone && (
                <div
                    aria-hidden="true"
                    style={{ gridArea: "1 / 1" }}
                    className={ready ? "motion-exit pointer-events-none" : undefined}
                    onAnimationEnd={() => ready && setSkeletonGone(true)}
                >
                    {skeleton}
                </div>
            )}
            {ready && (
                <div style={{ gridArea: "1 / 1" }} className="motion-enter min-w-0">
                    {children}
                </div>
            )}
        </div>
    );
}
