"use client";

import { type ReactNode } from "react";
import { Info, AlertTriangle, AlertCircle, CheckCircle2, X } from "lucide-react";
import { cn } from "../lib/cn";
import { IconAction } from "../primitives/parts";

// =====================================================
// BANNER
// A tinted, horizontal banner row for dashboard headers / home: the frame of an
// `Alert` with an icon, a title + optional inline description, optional
// meta (e.g. a timestamp), an actions slot, and an optional dismiss button.
// Covers announcement / release / verification-style banners. Presentation only
// — the host owns fetch / dismiss persistence / copy.
// (For a stacked, solid form-message box use the `Alert` primitive instead.)
// =====================================================

export type BannerTone = "info" | "warning" | "critical" | "success" | "neutral";

// The surfaces and signal inks of `Alert`: the same severity is the same colour in both.
const TONES: Record<BannerTone, { box: string; ink: string; Icon: typeof Info }> = {
    info: { box: "surface-info", ink: "text-info", Icon: Info },
    warning: { box: "surface-warning", ink: "text-warning", Icon: AlertTriangle },
    critical: { box: "surface-error", ink: "text-error", Icon: AlertCircle },
    success: { box: "surface-success", ink: "text-success", Icon: CheckCircle2 },
    neutral: { box: "bg-muted border-border", ink: "text-foreground", Icon: Info },
};

export interface BannerProps {
    /** Tone — drives the surface, border, title and icon color. */
    tone?: BannerTone;
    /** Leading icon; defaults to a tone-appropriate glyph (pass `null` to omit). */
    icon?: ReactNode;
    /** The banner headline. */
    title: ReactNode;
    /** Secondary text after the title; under it on a phone. */
    description?: ReactNode;
    /** Small right-aligned meta (e.g. a relative timestamp). */
    meta?: ReactNode;
    /** Trailing actions — links or buttons. */
    actions?: ReactNode;
    /** Show a dismiss (✕) button. */
    dismissible?: boolean;
    onDismiss?: () => void;
    /** Name of the dismiss button. @defaultValue "Dismiss" */
    dismissLabel?: string;
    /** ARIA live role, for a notice that appears while the user is working (e.g. `status`). */
    role?: "status" | "alert";
    className?: string;
}

export function Banner({
    tone = "info",
    icon,
    title,
    description,
    meta,
    actions,
    dismissible,
    onDismiss,
    dismissLabel,
    role,
    className,
}: BannerProps) {
    const { box, ink, Icon } = TONES[tone];
    const resolvedIcon = icon === undefined ? <Icon size={16} className={tone === "neutral" ? "text-muted-foreground" : undefined} /> : icon;

    return (
        <div role={role} className={cn("flex items-start gap-3 rounded-2xl border p-3 text-sm", box, className)}>
            {resolvedIcon != null && <span className={cn("mt-0.5 shrink-0", ink)} aria-hidden="true">{resolvedIcon}</span>}
            <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-2">
                <div className="min-w-[10rem] flex-1 break-words">
                    <span className={cn("font-medium", ink)}>{title}</span>
                    {description && <span className="ml-2 text-muted-foreground max-sm:ml-0 max-sm:block">{description}</span>}
                </div>
                {meta != null && <span className="shrink-0 text-2xs text-muted-foreground">{meta}</span>}
                {/* Pulled into the line, so a button does not make the banner taller than its text. */}
                {actions && <div className="flex flex-wrap items-center gap-2 max-sm:w-full sm:-my-1 sm:shrink-0">{actions}</div>}
            </div>
            {dismissible && (
                <IconAction label={dismissLabel ?? "Dismiss"} onClick={onDismiss} className="-my-0.5">
                    <X />
                </IconAction>
            )}
        </div>
    );
}
