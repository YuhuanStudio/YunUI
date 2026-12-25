"use client";

import { type ReactNode } from "react";
import { Globe, Clock, LogOut, Loader2 } from "lucide-react";
import { cn } from "../lib/cn";
import { NavStateIndicator } from "./nav-state-indicator";

// =====================================================
// SESSION ITEM
// One row in an "active sessions / signed-in devices" list: a device glyph,
// the device name with current / inactive badges, a browser·OS detail line, an
// IP + last-seen footer, and a revoke button. Presentation only — the host maps
// the device type to an icon, formats the time, and owns the revoke action.
// =====================================================

export interface SessionItemProps {
    /** Device glyph (host maps the device type to an icon). */
    icon?: ReactNode;
    /** Device name / label. */
    name: ReactNode;
    /** Secondary detail line, e.g. "Chrome on macOS". */
    detail?: ReactNode;
    /** IP address (rendered after a globe glyph). */
    ip?: ReactNode;
    /** Host-formatted relative time (rendered after a clock glyph). */
    time?: ReactNode;
    /** Marks the current session — shows a badge and hides the revoke button. */
    current?: boolean;
    /** Dims the row and shows an "inactive" badge. */
    inactive?: boolean;
    /** Marks the row selected without adding a badge. */
    selected?: boolean;
    /** Shows a pulsing leading activity rail and exposes aria-busy. */
    running?: boolean;
    /** Revoke handler — when set (and not current), shows the revoke button. */
    onRevoke?: () => void;
    revoking?: boolean;
    /** @deprecated Use labels.current. Retained for 0.2.17 compatibility. */
    currentLabel?: ReactNode;
    /** @deprecated Use labels.inactive. Retained for 0.2.17 compatibility. */
    inactiveLabel?: ReactNode;
    /** @deprecated Use labels.running. Retained for 0.2.17 compatibility. */
    runningLabel?: ReactNode;
    /** @deprecated Use labels.revoke. Retained for 0.2.17 compatibility. */
    revokeLabel?: string;
    /** Every string this row renders. See CONTRIBUTING.md — a component
     *  needing more than one auxiliary string groups them here. */
    labels?: {
        /** Badge on the current session. */
        current?: ReactNode;
        /** Badge on a dimmed / inactive session. */
        inactive?: ReactNode;
        /** Announced to screen readers while `running`. */
        running?: ReactNode;
        /** Accessible name of the revoke button. */
        revoke?: string;
    };
    /**
     * `card` (default) is the device card. `row` is one lean line for a list or menu: an optional mark
     * (a check when `selected`), the name, `time` at the end, and the action button on hover or focus.
     * `detail`, `ip` and the badges are not shown in a row.
     */
    variant?: "card" | "row";
    /** The action button's icon (default: log-out). */
    actionIcon?: ReactNode;
    className?: string;
}

export function SessionItem({
    icon,
    name,
    detail,
    ip,
    time,
    current,
    inactive,
    selected,
    running,
    onRevoke,
    revoking,
    labels,
    currentLabel,
    inactiveLabel,
    runningLabel,
    revokeLabel,
    variant = "card",
    actionIcon,
    className,
}: SessionItemProps) {
    if (variant === "row") {
        const action = labels?.revoke ?? revokeLabel;
        return (
            <div
                data-yunui="session-item-row"
                data-selected={selected || undefined}
                data-running={running || undefined}
                aria-busy={running || undefined}
                className={cn("group/session relative flex min-w-0 items-center gap-2 pl-5", inactive && "text-muted-foreground", className)}
            >
                {(selected || running) && <NavStateIndicator active running={running} />}
                {icon != null && <span className="flex size-4 shrink-0 items-center justify-center text-foreground">{icon}</span>}
                <span className="min-w-0 flex-1 truncate">{name}</span>
                {running && (labels?.running ?? runningLabel) != null && <span className="sr-only">{labels?.running ?? runningLabel}</span>}
                {time != null && <span className="shrink-0 text-2xs text-muted-foreground">{time}</span>}
                {!current && onRevoke && (
                    <button
                        type="button"
                        onClick={(e) => {
                            // inside a menu or a link, the button is its own action
                            e.preventDefault();
                            e.stopPropagation();
                            onRevoke();
                        }}
                        disabled={revoking}
                        aria-label={action}
                        title={action}
                        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-colors hover:bg-error-soft hover:text-error focus-visible:opacity-100 group-hover/session:opacity-100 [@media(hover:none)]:opacity-100 focus-ring"
                    >
                        {revoking ? <Loader2 size={14} className="animate-spin" /> : (actionIcon ?? <LogOut size={14} />)}
                    </button>
                )}
            </div>
        );
    }
    return (
        <div
            data-selected={selected || undefined}
            data-running={running || undefined}
            aria-busy={running || undefined}
            className={cn(
                "relative flex items-start gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3",
                selected && "text-foreground",
                inactive && "[&_*]:text-muted-foreground",
                className,
            )}
        >
            {(selected || running) && (
                <NavStateIndicator
                    active
                    running={running}
                    data-session-activity-rail
                />
            )}
            {running && (labels?.running ?? runningLabel) != null && <span className="sr-only">{labels?.running ?? runningLabel}</span>}
            {icon != null && <div className="w-8 h-8 rounded-lg bg-tile flex items-center justify-center shrink-0">{icon}</div>}
            <div className="flex-1 min-w-0">
                <div className="flex min-w-0 items-center gap-2">
                    <span className="block min-w-0 flex-1 truncate text-ui font-medium">{name}</span>
                    {current && (
                        <span className="inline-flex h-5 items-center rounded-md px-1.5 text-2xs font-medium badge-success shrink-0">
                            {labels?.current ?? currentLabel}
                        </span>
                    )}
                    {inactive && (
                        <span className="inline-flex h-5 items-center rounded-md px-1.5 text-2xs font-medium badge-neutral shrink-0">
                            {labels?.inactive ?? inactiveLabel}
                        </span>
                    )}
                </div>
                {detail && <div className="text-2xs text-muted-foreground mt-0.5 truncate">{detail}</div>}
                {(ip != null || time != null) && (
                    <div className="flex flex-wrap gap-2 mt-1 text-2xs text-muted-foreground">
                        {ip != null && (
                            <span className="flex items-center gap-1">
                                <Globe size={11} aria-hidden />
                                {ip}
                            </span>
                        )}
                        {time != null && (
                            <span className="flex items-center gap-1">
                                <Clock size={11} aria-hidden />
                                {time}
                            </span>
                        )}
                    </div>
                )}
            </div>
            {!current && onRevoke && (
                <button
                    type="button"
                    onClick={onRevoke}
                    disabled={revoking}
                    aria-label={labels?.revoke ?? revokeLabel}
                    title={labels?.revoke ?? revokeLabel}
                    className="grid size-7 place-items-center rounded-lg hover:bg-error-soft text-muted-foreground hover:text-error transition-colors shrink-0 focus-ring"
                >
                    {revoking ? <Loader2 size={12} className="animate-spin" /> : <LogOut size={14} aria-hidden />}
                </button>
            )}
        </div>
    );
}
