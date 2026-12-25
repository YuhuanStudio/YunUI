"use client";

import { type ReactNode } from "react";
import { Globe, Clock, LogOut } from "lucide-react";
import { cn } from "../lib/cn";
import { Badge } from "../primitives/badge";
import { IconTile } from "../primitives/icon-tile";
import { IconAction } from "../primitives/parts";
import { Spinner } from "../primitives/spinner";
import { NavStateIndicator } from "./nav-state-indicator";
import { rowBoxClass, useInRowList } from "./row-list";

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
     * `card` (default) is the full device entry: a box of its own when it stands alone, a plain row
     * inside a `RowList`. `row` is one lean line for a list or menu: an optional mark
     * (the line at the left when `selected`), the name, `time` at the end, and the action button on hover or focus.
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
    const inList = useInRowList();
    const revokeName = labels?.revoke ?? revokeLabel ?? "Revoke";
    if (variant === "row") {
        return (
            <div
                data-yunui="session-item-row"
                data-selected={selected || undefined}
                data-running={running || undefined}
                aria-busy={running || undefined}
                className={cn("group/session relative flex min-w-0 items-center gap-2 pl-(--row-x)", inactive && "text-muted-foreground", className)}
            >
                {(selected || running) && <NavStateIndicator active running={running} />}
                {icon != null && <span className="flex size-4 shrink-0 items-center justify-center text-foreground">{icon}</span>}
                <span className="min-w-0 flex-1 truncate">{name}</span>
                {running && (labels?.running ?? runningLabel) != null && <span className="sr-only">{labels?.running ?? runningLabel}</span>}
                {time != null && <span className="shrink-0 text-2xs text-muted-foreground">{time}</span>}
                {!current && onRevoke && (
                    <IconAction
                        label={revokeName}
                        tone="danger"
                        onClick={(e) => {
                            // inside a menu or a link, the button is its own action
                            e.preventDefault();
                            e.stopPropagation();
                            onRevoke();
                        }}
                        disabled={revoking}
                        className="opacity-0 focus-visible:opacity-100 group-hover/session:opacity-100 [@media(hover:none)]:opacity-100"
                    >
                        {revoking ? <Spinner size="sm" className="[&_svg]:size-3.5" /> : (actionIcon ?? <LogOut />)}
                    </IconAction>
                )}
            </div>
        );
    }
    return (
        <div
            data-yunui="session-item"
            data-selected={selected || undefined}
            data-running={running || undefined}
            aria-busy={running || undefined}
            className={cn("relative flex items-center gap-3 p-3", !inList && rowBoxClass, className)}
        >
            {(selected || running) && (
                <NavStateIndicator
                    active
                    running={running}
                    data-session-activity-rail
                    // between the edge and the mark, which starts at 12px
                    style={{ left: 4 }}
                />
            )}
            {running && (labels?.running ?? runningLabel) != null && <span className="sr-only">{labels?.running ?? runningLabel}</span>}
            {icon != null && <IconTile size="sm">{icon}</IconTile>}
            <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-2">
                    <span title={typeof name === "string" ? name : undefined} className={cn("min-w-0 flex-1 truncate text-ui font-medium", inactive && "text-muted-foreground")}>{name}</span>
                    {current && <Badge variant="success">{labels?.current ?? currentLabel ?? "Current"}</Badge>}
                    {inactive && <Badge>{labels?.inactive ?? inactiveLabel ?? "Inactive"}</Badge>}
                </div>
                {detail && <div className="truncate text-2xs text-muted-foreground">{detail}</div>}
                {(ip != null || time != null) && (
                    <div className="flex flex-wrap gap-x-2 text-2xs tabular-nums text-muted-foreground">
                        {ip != null && (
                            <span className="flex min-w-0 items-center gap-1">
                                <Globe size={12} aria-hidden />
                                {ip}
                            </span>
                        )}
                        {time != null && (
                            <span className="flex items-center gap-1">
                                <Clock size={12} aria-hidden />
                                {time}
                            </span>
                        )}
                    </div>
                )}
            </div>
            {!current && onRevoke && (
                <IconAction label={revokeName} tone="danger" size="md" onClick={onRevoke} disabled={revoking}>
                    {revoking ? <Spinner size="sm" className="[&_svg]:size-3.5" /> : <LogOut aria-hidden />}
                </IconAction>
            )}
        </div>
    );
}
