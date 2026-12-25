"use client";

import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "../lib/cn";

interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
    variant?: "info" | "success" | "warning" | "error" | "accent" | "neutral";
    /** Optional bold title above the body. */
    title?: React.ReactNode;
    /** Leading icon. Defaults to a variant-appropriate icon; pass `null` to hide. */
    icon?: React.ReactNode;
}

/** Inline callout for info / success / warning / error messages. */
export function Alert({ className, variant = "info", title, icon, children, ...props }: AlertProps) {
    // Token-driven semantic tints (.bg-*-soft / .text-* / .border-*-soft helpers
    // in yunui.css) so Alert matches Badge and the status dots across all themes.
    // Calm tint: a 6% wash of the signal colour on the page surface, body text in the page ink, and the
    // signal colour only on the icon and the title. (The 10% wash with coloured body text read as a poster.)
    const styles = {
        info: "bg-[color-mix(in_srgb,var(--info)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--info)_22%,var(--border-default,var(--border)))]",
        success: "bg-[color-mix(in_srgb,var(--success)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--success)_22%,var(--border-default,var(--border)))]",
        warning: "bg-[color-mix(in_srgb,var(--warning)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--warning)_22%,var(--border-default,var(--border)))]",
        error: "bg-[color-mix(in_srgb,var(--error)_6%,var(--bg-card))] border-[color-mix(in_srgb,var(--error)_22%,var(--border-default,var(--border)))]",
        accent: "bg-accent-soft border-accent-soft",
        // Quiet notice: the surface and text of the page, for states that are information, not a signal.
        neutral: "bg-muted border-border",
    };
    const signal = {
        info: "text-info",
        success: "text-success",
        warning: "text-warning",
        error: "text-error",
        accent: "text-accent",
        neutral: "text-foreground",
    };
    const defaultIcon = {
        info: <Info className="h-4 w-4" />,
        success: <CheckCircle2 className="h-4 w-4" />,
        warning: <AlertTriangle className="h-4 w-4" />,
        error: <AlertCircle className="h-4 w-4" />,
        accent: <AlertCircle className="h-4 w-4" />,
        neutral: <Info className="h-4 w-4 text-muted-foreground" />,
    };
    const resolvedIcon = icon === undefined ? defaultIcon[variant] : icon;
    // Urgent variants assert; info/success are polite status messages.
    const role = variant === "error" || variant === "warning" ? "alert" : "status";
    return (
        <div
            role={role}
            className={cn("flex gap-3 rounded-xl border p-3 text-sm text-foreground", styles[variant], className)}
            {...props}
        >
            {resolvedIcon && (
                <span aria-hidden="true" className={cn("mt-0.5 shrink-0", signal[variant])}>
                    {resolvedIcon}
                </span>
            )}
            <div className="min-w-0 flex-1">
                {title && <p className={cn("font-medium", signal[variant])}>{title}</p>}
                {children && <div className={cn(title && "mt-0.5", "opacity-90")}>{children}</div>}
            </div>
        </div>
    );
}
