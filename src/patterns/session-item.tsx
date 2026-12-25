"use client";

import { type ReactNode } from "react";
import { LogOut } from "lucide-react";
import { cn } from "../lib/cn";
import { Badge } from "../primitives/badge";
import { IconTile } from "../primitives/icon-tile";
import { IconAction, TextAction } from "../primitives/parts";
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
    /** IP address, on the third line. */
    ip?: ReactNode;
    /** Host-formatted relative time. Not shown in a `card` for the current session, which the badge already says. */
    time?: ReactNode;
    /** Marks the current session — shows a badge and hides the sign-out button. */
    current?: boolean;
    /** Quiets the row; with no `time` to say so, an "inactive" badge. */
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
        /** The words of the sign-out button. */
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
    const revokeName = labels?.revoke ?? revokeLabel ?? "Sign out";
    if (variant === "row") {
        return (
            <div
                data-yunui="session-item-row"
                data-selected={selected || undefined}
                data-running={running || undefined}
                aria-busy={running || undefined}
                // the button keeps its own small margin; a line without one keeps the row's
                className={cn("group/session relative flex min-w-0 items-center gap-2 pl-(--row-x)", onRevoke ? "pr-1" : "pr-(--row-x)", inactive && "text-muted-foreground", className)}
            >
                {(selected || running) && <NavStateIndicator active={selected} running={running} />}
                {icon != null && <span className="flex size-4 shrink-0 items-center justify-center text-foreground">{icon}</span>}
                <span className="min-w-0 flex-1 truncate">{name}</span>
                {running && (labels?.running ?? runningLabel) != null && <span className="sr-only">{labels?.running ?? runningLabel}</span>}
                {time != null && <span className="shrink-0 text-2xs text-muted-foreground">{time}</span>}
                {/* the current session cannot be signed out here: its place is kept so the times stay in a column */}
                {current && onRevoke && <span aria-hidden className="size-6 shrink-0" />}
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
    const where = ip != null || (time != null && !current);
    // As in ConnectedAccountRow: under 22rem the button shares the third line, decided by the row's width in CSS.
    const stacks = Boolean(detail) || where;
    return (
        <div
            data-yunui="session-item"
            data-selected={selected || undefined}
            data-running={running || undefined}
            aria-busy={running || undefined}
            className={cn("@container relative grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 p-3", !inList && rowBoxClass, className)}
        >
            {(selected || running) && (
                <NavStateIndicator
                    active={selected}
                    running={running}
                    data-session-activity-rail
                    // between the edge and the mark, which starts at 12px
                    style={{ left: 4 }}
                />
            )}
            {running && (labels?.running ?? runningLabel) != null && <span className="sr-only">{labels?.running ?? runningLabel}</span>}
            {icon != null && <IconTile size="sm" className="col-start-1 row-span-3 row-start-1">{icon}</IconTile>}
            <div className={cn("col-start-2 row-start-1 flex min-w-0 items-center gap-2", stacks && "@max-[22rem]:col-span-2")}>
                <span title={typeof name === "string" ? name : undefined} className={cn("min-w-0 flex-1 truncate text-ui font-medium", inactive && "text-muted-foreground")}>{name}</span>
                {current && <Badge variant="success">{labels?.current ?? currentLabel ?? "Current"}</Badge>}
                {inactive && time == null && <Badge>{labels?.inactive ?? inactiveLabel ?? "Inactive"}</Badge>}
            </div>
            {detail && <div title={typeof detail === "string" ? detail : undefined} className="col-start-2 row-start-2 min-w-0 truncate text-2xs text-muted-foreground @max-[22rem]:col-span-2">{detail}</div>}
            {where && (
                <div title={[ip, current ? null : time].filter((x) => typeof x === "string").join(" · ") || undefined} className="col-start-2 row-start-3 flex h-[1lh] min-w-0 flex-wrap gap-x-2 overflow-hidden text-2xs tabular-nums text-muted-foreground">
                    {/* a time that does not fit beside the address wraps out of sight, whole; the title keeps it */}
                    {ip != null && <span className="max-w-full truncate">{ip}</span>}
                    {time != null && !current && <span className="max-w-full truncate">{time}</span>}
                </div>
            )}
            {!current && onRevoke && (
                <TextAction size="md" tone="danger" onClick={onRevoke} disabled={revoking} aria-busy={revoking || undefined}
                    className={cn("col-start-3 row-span-3 row-start-1 -mr-1 justify-self-end", stacks && "@max-[22rem]:row-span-1 @max-[22rem]:row-start-3 @max-[22rem]:-my-1")}>
                    {revoking && <Spinner size="sm" />}
                    {revokeName}
                </TextAction>
            )}
        </div>
    );
}
