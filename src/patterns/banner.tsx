"use client";

import { type ReactNode } from "react";
import { Alert } from "../primitives/alert";

// =====================================================
// BANNER
// A tinted, horizontal banner row for dashboard headers / home: an `Alert` with the title and description on
// one line, plus meta, actions and an optional dismiss button. Covers announcement / release /
// verification-style banners. Presentation only — the host owns fetch / dismiss persistence / copy.
// (For a stacked, solid form-message box use the `Alert` primitive instead.)
// =====================================================

export type BannerTone = "info" | "warning" | "critical" | "success" | "neutral";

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

export function Banner({ tone = "info", title, description, dismissible, onDismiss, role, ...rest }: BannerProps) {
    return (
        <Alert
            {...rest}
            variant={tone === "critical" ? "error" : tone}
            title={title}
            titleInline
            // no role unless given: a banner that is there on load is not announced
            role={role}
            onDismiss={dismissible ? () => onDismiss?.() : undefined}
        >
            {description}
        </Alert>
    );
}
