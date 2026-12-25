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
    /** Tier pill, top-right. */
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
 * A membership card as an object: a graphite face with an edge that catches the light, a watermark bled off
 * the corner, a light sweep on hover and a row of figures.
 *
 * It is the same card in every theme, as a card in the hand is: dark enough to stand on a white page, and
 * lifted and edged enough to stand on a black one.
 *
 * The outer element is a `grid` with `mx-auto`, not a flex child, so the `aspect-[1.586/1]` box (the real
 * credit-card ratio) cannot be stretched or collapsed by a flex parent, and its content fills it in every
 * engine even where `min-h` makes it taller than the ratio.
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
                "group @container relative mx-auto grid w-full max-w-md min-h-52 aspect-[1.586/1] rounded-2xl lg:mx-0",
                "bg-[linear-gradient(135deg,#33333b_0%,#1c1c21_42%,#17171b_70%,#25252c_100%)] text-white",
                // the hairline all round, the brighter top edge, and the shadow of a thing lying on the page
                "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09),inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.3),0_16px_32px_-16px_rgba(0,0,0,0.45)]",
                "overflow-hidden select-none animate-enter",
                "transition-transform duration-(--dur-slow) hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                className,
            )}
            {...props}
        >
            {/* light falling across the face, and along its top edge */}
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_0%_0%,rgba(255,255,255,0.10),transparent_55%)]" />
            <div aria-hidden className="pointer-events-none absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.45),transparent)]" />

            {/* Light sweep on hover. */}
            <div aria-hidden className="pointer-events-none absolute top-0 -left-1/3 h-full w-1/3 -skew-x-12 translate-x-[-200%] bg-[rgba(255,255,255,0.10)] blur-xl transition-transform duration-[900ms] ease-out group-hover:translate-x-[450%] motion-reduce:hidden" />

            <div className="relative flex min-w-0 flex-col justify-between">
                {/* everything above the figures; the watermark lives in here, so it can never run behind them */}
                <div className="relative flex flex-1 flex-col justify-between gap-4 overflow-hidden px-5 py-5 sm:px-6 sm:pt-6">
                {watermark != null && (
                    // faint, off the right edge, under the badge and clear of the status; a narrow card has no room for it
                    <div aria-hidden className="pointer-events-none absolute -right-14 top-12 opacity-[0.05] @max-[22rem]:hidden">
                        {watermark}
                    </div>
                )}
                <div className="relative flex items-start justify-between gap-3">
                    <span className="min-w-0 break-words text-sm font-semibold tracking-tight">{brand}</span>
                    {badge != null && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[rgba(255,255,255,0.15)] bg-[rgba(255,255,255,0.08)] px-2 py-0.5 text-2xs font-medium">
                            {badge.icon}
                            {badge.label}
                        </span>
                    )}
                </div>

                <div className="relative flex items-end justify-between gap-4">
                    <div className="min-w-0">
                        {label != null && <div className="mb-1 text-2xs text-[rgba(255,255,255,0.65)]">{label}</div>}
                        {status != null && <div className="break-words text-lg font-medium leading-tight">{status}</div>}
                    </div>
                    {chip && (
                        <svg aria-hidden viewBox="0 0 36 28" className="h-7 w-9 shrink-0 text-[rgba(255,255,255,0.45)]" fill="none" stroke="currentColor">
                            <rect x="0.5" y="0.5" width="35" height="27" rx="5.5" fill="currentColor" fillOpacity="0.25" />
                            <path d="M0 9.5h11a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H0M36 9.5H25a3 3 0 0 0-3 3v3a3 3 0 0 0 3 3h11M14 12.5V0M22 12.5V0M14 15.5V28M22 15.5V28" />
                        </svg>
                    )}
                </div>

                </div>

                {stats.length > 0 && (
                    <div className="mx-5 flex flex-wrap items-end gap-x-6 gap-y-2 border-t border-[rgba(255,255,255,0.10)] pb-5 pt-3 sm:mx-6 sm:pb-6">
                        {stats.map((stat, i) => (
                            <div key={i}>
                                <div className="text-base font-semibold leading-none tabular-nums">{stat.value}</div>
                                <div className="mt-1 text-2xs text-[rgba(255,255,255,0.65)]">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
