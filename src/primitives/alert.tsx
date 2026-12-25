"use client";

import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "../lib/cn";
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
}

// The one tone table (`Banner` draws with it too): a surface, and a signal colour for the icon and the title only.
// The body stays in the page ink. (A 10% wash with coloured body text read as a poster.)
const TONES = {
    info: { box: "surface-info", ink: "text-info", Icon: Info },
    success: { box: "surface-success", ink: "text-success", Icon: CheckCircle2 },
    warning: { box: "surface-warning", ink: "text-warning", Icon: AlertTriangle },
    error: { box: "surface-error", ink: "text-error", Icon: AlertCircle },
    accent: { box: "bg-accent-soft border-accent-soft", ink: "text-[color:var(--accent-ink,var(--accent))]", Icon: AlertCircle },
    // Quiet notice: the surface and text of the page, for states that are information, not a signal.
    neutral: { box: "bg-muted border-border", ink: "text-foreground", Icon: Info },
};

/** Inline callout for info / success / warning / error messages. */
export function Alert({ className, variant = "info", title, icon, meta, actions, onDismiss, dismissLabel, titleInline = false, children, ...props }: AlertProps) {
    const { box, ink, Icon } = TONES[variant];
    const resolvedIcon = icon === undefined ? <Icon className={cn("size-4", variant === "neutral" && "text-muted-foreground")} /> : icon;
    // Urgent variants assert; info/success are polite status messages. A `role` that is passed, even as
    // `undefined`, is the caller's choice.
    const role = "role" in props ? props.role : variant === "error" || variant === "warning" ? "alert" : "status";
    const row = titleInline || meta != null || !!actions;
    const text = titleInline ? (
        <>
            <span className={cn("font-medium", ink)}>{title}</span>
            {children && <span className="ml-2 text-muted-foreground max-sm:ml-0 max-sm:block">{children}</span>}
        </>
    ) : (
        <>
            {title && <p className={cn("m-0 font-medium", ink)}>{title}</p>}
            {children && <div className={cn(title && "mt-0.5")}>{children}</div>}
        </>
    );
    return (
        <div
            {...props}
            role={role}
            className={cn("flex rounded-2xl border p-3 text-sm text-foreground", titleInline ? "items-start gap-3" : "gap-2", box, className)}
        >
            {resolvedIcon && (
                <span aria-hidden="true" className={cn("mt-0.5 shrink-0", ink)}>
                    {resolvedIcon}
                </span>
            )}
            {row ? (
                <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-2">
                    <div className="min-w-[10rem] flex-1 break-words">{text}</div>
                    {meta != null && <span className="shrink-0 text-2xs text-muted-foreground">{meta}</span>}
                    {/* Pulled into the line, so a button does not make the box taller than its text. */}
                    {actions && <div className="flex flex-wrap items-center gap-2 max-sm:w-full sm:-my-1 sm:shrink-0">{actions}</div>}
                </div>
            ) : (
                <div className="min-w-0 flex-1 break-words">{text}</div>
            )}
            {onDismiss && (
                <IconAction label={dismissLabel ?? "Dismiss"} onClick={onDismiss} className="-my-0.5">
                    <X />
                </IconAction>
            )}
        </div>
    );
}
