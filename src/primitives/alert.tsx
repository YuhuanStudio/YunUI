"use client";

import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useYunUI } from "../adapters/context";
import { withEnglish } from "../adapters/default-messages";
import { cn } from "../lib/cn";
import { ErrorDetails, type ErrorDetailsLabels } from "./error-details";
import { IconAction } from "./parts";

interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
    variant?: "info" | "success" | "warning" | "error" | "accent" | "neutral";
    /** Optional bold title above the body. */
    title?: React.ReactNode;
    /** Leading icon. Defaults to a variant-appropriate icon; pass `null` to hide. */
    icon?: React.ReactNode;
    /** Small print at the end (a timestamp). */
    meta?: React.ReactNode;
    /** Links or buttons at the end; their own line on a phone. */
    actions?: React.ReactNode;
    /** Shows a dismiss (✕) button that calls this. */
    onDismiss?: () => void;
    /** Name of the dismiss button. @defaultValue "Dismiss" */
    dismissLabel?: string;
    /** The body follows the title on the same line, in muted ink (under it on a phone). */
    titleInline?: boolean;
    /**
     * The word for the kind, heard by screen readers before the message (colour does not say it).
     * Left out, it comes from the host's `useT("common.status")`: `info`, `success`, `warning`, `error`, `accent`, `neutral`.
     */
    kindLabel?: string;
    /** The raw error, under the message behind "Details". A string is set in mono, selectable, with a copy button. */
    details?: string | React.ReactNode;
    /** Words of the details and their copy button. */
    detailsLabels?: ErrorDetailsLabels;
}

// The one tone table (`Banner` draws with it too): one quiet ground for every kind, and only the glyph carries the
// colour. An error alone keeps a faint tint. The words say the kind to whoever does not see the colour.
const TONES = {
    info: { box: "bg-muted", ink: "text-info", Icon: Info },
    success: { box: "bg-muted", ink: "text-success", Icon: CheckCircle2 },
    warning: { box: "bg-muted", ink: "text-warning", Icon: AlertTriangle },
    error: { box: "surface-error", ink: "text-error", Icon: AlertCircle },
    accent: { box: "bg-muted", ink: "text-[color:var(--accent-ink,var(--accent))]", Icon: AlertCircle },
    neutral: { box: "bg-muted", ink: "text-muted-foreground", Icon: Info },
};

/** A message of the app: info / success / warning / error, on a quiet ground with a coloured glyph. */
export function Alert({ className, variant = "info", title, icon, meta, actions, onDismiss, dismissLabel, titleInline = false, kindLabel, details, detailsLabels, children, ...props }: AlertProps) {
    const { box, ink, Icon } = TONES[variant];
    const t = withEnglish(useYunUI().useT("common.status"), "common.status");
    const resolvedIcon = icon === undefined ? <Icon className="size-4" /> : icon;
    const said = <span className="sr-only">{kindLabel ?? t(variant)}: </span>;
    // Urgent variants assert; info/success are polite status messages. A `role` that is passed, even as
    // `undefined`, is the caller's choice.
    const role = "role" in props ? props.role : variant === "error" || variant === "warning" ? "alert" : "status";
    const row = titleInline || meta != null || !!actions;
    const text = titleInline ? (
        <>
            {said}
            <span className="font-medium">{title}</span>
            {children && <span className={cn("ml-2 max-sm:ml-0 max-sm:block", variant === "error" ? "text-soft" : "text-muted-foreground")}>{children}</span>}
        </>
    ) : (
        <>
            {title ? <p className="m-0 font-medium">{said}{title}</p> : said}
            {children && <div className={cn(title && "mt-0.5")}>{children}</div>}
        </>
    );
    const more = <ErrorDetails details={details} labels={detailsLabels} className="mt-1 [&>summary]:-ms-2" />;
    return (
        <div
            {...props}
            role={role}
            // a box of one line is a row (12px corners); one with a body under its title holds things (18px)
            className={cn("flex p-3 text-sm text-foreground", title && children && !titleInline ? "rounded-2xl" : "rounded-xl", titleInline ? "items-start gap-3" : "gap-2", box, className)}
        >
            {resolvedIcon && (
                <span aria-hidden="true" className={cn("mt-0.5 shrink-0", ink)}>
                    {resolvedIcon}
                </span>
            )}
            {row ? (
                <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-2">
                    <div className="min-w-[10rem] flex-1 break-words">{text}{more}</div>
                    {meta != null && <span className="shrink-0 text-2xs text-muted-foreground">{meta}</span>}
                    {/* Pulled into the line, so a button does not make the box taller than its text. */}
                    {/* a banner's action is a word: on a phone it stays beside the time instead of taking a line of its own */}
                    {actions && <div className={cn("flex flex-wrap items-center gap-2 sm:-my-1 sm:shrink-0", !titleInline && "max-sm:w-full")}>{actions}</div>}
                </div>
            ) : (
                <div className="min-w-0 flex-1 break-words">{text}{more}</div>
            )}
            {onDismiss && (
                <IconAction label={dismissLabel ?? t("dismiss")} onClick={onDismiss} className="-my-0.5">
                    <X />
                </IconAction>
            )}
        </div>
    );
}
