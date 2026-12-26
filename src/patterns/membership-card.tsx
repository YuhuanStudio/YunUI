"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface MembershipCardStat {
    /** The number, rendered in tabular figures so a row of them lines up. */
    value: ReactNode;
    /** Short caption under the number. */
    label: ReactNode;
}

export interface MembershipCardProps extends HTMLAttributes<HTMLDivElement> {
    /** Programme name, top-left — e.g. "Yunxin Fellows". */
    brand?: ReactNode;
    /** Tier, top right. */
    badge?: { label: ReactNode; icon?: ReactNode };
    /**
     * A large glyph bled off the bottom-right corner at 6% opacity. Pass a
     * lucide icon sized `w-48 h-48`; the component positions it.
     */
    watermark?: ReactNode;
    /** Small caption above the status line. */
    label?: ReactNode;
    /** The membership's headline state — "Active", "Renews in 12 days". */
    status?: ReactNode;
    /** Up to three figures along the bottom. */
    stats?: MembershipCardStat[];
    /** A chip drawn beside the status. @defaultValue false */
    chip?: boolean;
}

/**
 * A membership card as an object: a graphite face under one light, a brighter top edge, a faint watermark off
 * the corner and a row of figures.
 *
 * It is the same card in every theme, as a card in the hand is: dark enough to stand on a white page, and
 * edged enough to stand on a black one.
 *
 * `aspect-[1.586/1]` is the real credit-card ratio; `min-h` wins over it where the figures need room.
 */
export function MembershipCard({
    brand,
    badge,
    watermark,
    label,
    status,
    stats = [],
    chip = false,
    className,
    ...props
}: MembershipCardProps) {
    return (
        <div
            data-yunui="membership-card"
            className={cn(
                "@container relative mx-auto flex w-full max-w-md min-h-52 aspect-[1.586/1] flex-col justify-between gap-4 overflow-hidden rounded-2xl p-5 text-white select-none animate-enter sm:p-6 lg:mx-0",
                // the card is an object with a face of its own, the same graphite in every theme; a brighter top edge and a
                // design-ok: shadow lift it off the page, and both are part of that face
                "border border-white/12 bg-[linear-gradient(160deg,#2b2b32,#18181c_60%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_18px_36px_-18px_rgba(0,0,0,0.55)]",
                className,
            )}
            {...props}
        >
            {/* one light, from the top left, in the brand's colour when there is one */}
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_100%_at_8%_0%,color-mix(in_srgb,var(--brand-ink,var(--color-white))_22%,transparent),transparent_60%)]" />
            {watermark != null && (
                // faint, off the right edge and clear of the words; a narrow card has no room for it
                <div aria-hidden className="pointer-events-none absolute -right-14 top-12 opacity-[0.05] @max-[22rem]:hidden">
                    {watermark}
                </div>
            )}
            <div className="relative flex items-center justify-between gap-3">
                <span className="min-w-0 break-words text-sm font-semibold tracking-tight">{brand}</span>
                {badge != null && (
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-white/70 [&>svg]:size-3.5">
                        {badge.icon}
                        {badge.label}
                    </span>
                )}
            </div>

            <div className="relative flex items-end justify-between gap-4">
                <div className="min-w-0">
                    {label != null && <div className="mb-1 text-2xs text-white/65">{label}</div>}
                    {status != null && <div className="break-words text-lg font-medium leading-tight tracking-tight">{status}</div>}
                </div>
                {chip && (
                    <svg aria-hidden viewBox="0 0 36 28" className="h-7 w-9 shrink-0 text-white/45" fill="none" stroke="currentColor">
                        <rect x="0.5" y="0.5" width="35" height="27" rx="5.5" fill="currentColor" fillOpacity="0.25" />
                        <path d="M0 9.5h11a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H0M36 9.5H25a3 3 0 0 0-3 3v3a3 3 0 0 0 3 3h11M14 12.5V0M22 12.5V0M14 15.5V28M22 15.5V28" />
                    </svg>
                )}
            </div>

            {stats.length > 0 && (
                // the figures stand in equal columns, so they share their left edges with the words above
                <div className="relative grid grid-cols-3 gap-3">
                    {stats.map((stat, i) => (
                        <div key={i} className="min-w-0">
                            <div className="text-base font-semibold leading-none tracking-tight tabular-nums">{stat.value}</div>
                            <div className="mt-1 text-2xs text-white/65">{stat.label}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
