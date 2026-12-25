"use client";

import { type ReactNode } from "react";
import { Info, AlertTriangle, AlertCircle, CheckCircle2, X } from "lucide-react";
import { cn } from "../lib/cn";

// =====================================================
// BANNER
// A tinted, horizontal banner row for dashboard headers / home: a tone-colored
// gradient card with an icon, a title + optional inline description, optional
// meta (e.g. a timestamp), an actions slot, and an optional dismiss button.
// Covers announcement / release / verification-style banners. Presentation only
// — the host owns fetch / dismiss persistence / copy.
// (For a stacked, solid form-message box use the `Alert` primitive instead.)
// =====================================================

export type BannerTone = "info" | "warning" | "critical" | "success" | "neutral";

const TONES: Record<BannerTone, { bg: string; border: string; text: string; icon: string; dismissHover: string; defaultIcon: ReactNode }> = {
    // Token-driven, matching Alert/Badge: the raw `blue/amber/red/green-500`
    // palette these used to carry is not the same colour as `--info`/`--warning`/
    // `--error`/`--success`, so a Banner and an Alert reading the same severity
    // rendered as two different hues and neither followed a brand theme.
    info: {
        bg: "surface-info",
        border: "border",
        text: "text-info",
        icon: "text-info",
        dismissHover: "hover:bg-info-soft",
        defaultIcon: <Info size={16} />,
    },
    warning: {
        bg: "surface-warning",
        border: "border",
        text: "text-warning",
        icon: "text-warning",
        dismissHover: "hover:bg-warning-soft",
        defaultIcon: <AlertTriangle size={16} />,
    },
    critical: {
        bg: "surface-error",
        border: "border",
        text: "text-error",
        icon: "text-error",
        dismissHover: "hover:bg-error-soft",
        defaultIcon: <AlertCircle size={16} />,
    },
    success: {
        bg: "surface-success",
        border: "border",
        text: "text-success",
        icon: "text-success",
        dismissHover: "hover:bg-success-soft",
        defaultIcon: <CheckCircle2 size={16} />,
    },
    neutral: {
        bg: "bg-card",
        border: "border-border",
        text: "text-foreground",
        icon: "text-muted-foreground",
        dismissHover: "hover:bg-hover",
        defaultIcon: <Info size={16} />,
    },
};

export interface BannerProps {
    /** Tone — drives the gradient, border, text and icon color. */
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
    const t = TONES[tone];
    const resolvedIcon = icon === undefined ? t.defaultIcon : icon;

    return (
        <div role={role} className={cn("rounded-xl border", t.bg, t.border, className)}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2">
                {resolvedIcon != null && <span className={cn("shrink-0", t.icon)} aria-hidden="true">{resolvedIcon}</span>}
                <div className="min-w-[10rem] flex-1">
                    <span className={cn("text-ui font-medium", t.text)}>{title}</span>
                    {description && (
                        <span className={"ml-2 text-ui text-muted-foreground max-sm:ml-0 max-sm:block"}>{description}</span>
                    )}
                </div>
                {meta != null && <span className="text-2xs text-muted-foreground shrink-0">{meta}</span>}
                {actions && <div className="flex flex-wrap items-center gap-2 max-sm:w-full sm:shrink-0">{actions}</div>}
                {dismissible && (
                    <button
                        type="button"
                        onClick={onDismiss}
                        aria-label={dismissLabel}
                        className={cn("inline-flex size-6 items-center justify-center rounded-md transition-colors shrink-0 focus-ring", t.dismissHover)}
                    >
                        <X size={14} className="text-muted-foreground" />
                    </button>
                )}
            </div>
        </div>
    );
}
