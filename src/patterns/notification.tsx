"use client";

import { type ReactNode } from "react";
import { Bell, Trash2 } from "lucide-react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";
import { IconAction } from "../primitives/parts";
import { StateMessage } from "../primitives/state-message";

// =====================================================
// NOTIFICATION
// Presentational notification primitives — a bell trigger with an unread badge,
// a single notification row, and the dropdown panel chrome. The HOST owns data
// fetching, auth, polling, mark-as-read and the open/close state; these just
// render. Copy is passed in (no bundled i18n); routing uses the adapter Link.
// =====================================================

/** An icon trigger (the bell) carrying an unread-count badge. */
export interface NotificationBellProps {
    /** Unread count; the badge is hidden when 0 / undefined. */
    count?: number;
    /** Cap the displayed number — above it shows `{max}+`. */
    max?: number;
    /** Accessible label for the trigger. @defaultValue "Notifications" */
    label?: string;
    /** Override the bell glyph. */
    icon?: ReactNode;
    onClick?: () => void;
    className?: string;
}

export function NotificationBell({ count = 0, max = 99, label = "Notifications", icon, onClick, className }: NotificationBellProps) {
    return (
        <IconAction label={label} size="lg" onClick={onClick} aria-description={count > 0 ? String(count) : undefined} className={cn("relative", className)}>
            {icon ?? <Bell />}
            {count > 0 && (
                <span aria-hidden className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-(--error) px-1 text-2xs font-semibold tabular-nums text-pure-white">
                    {count > max ? `${max}+` : count}
                </span>
            )}
        </IconAction>
    );
}

/** A single notification row: type glyph · title + body · time, optionally a
 *  link (adapter Link) and a dismiss button (on hover or focus; always there on touch). */
export interface NotificationItemProps {
    /** Type glyph — the host renders it (e.g. an icon for the notification type). */
    icon?: ReactNode;
    /** Tint classes for the icon square (bg + text color). */
    iconClassName?: string;
    title: ReactNode;
    body?: ReactNode;
    /** Host-formatted relative time (e.g. "2h"). */
    time?: ReactNode;
    /** An unread row has an ink dot by its time and a darker title; read rows are muted. */
    unread?: boolean;
    /** What the dot says to a screen reader. @defaultValue "Unread" */
    unreadLabel?: string;
    /** Optional target — when set the row is an adapter `<Link>`. */
    href?: string;
    /** Fires on row activation (also use to close the panel). */
    onSelect?: () => void;
    /** Show a dismiss (trash) button. */
    dismissible?: boolean;
    onDismiss?: () => void;
    /** @defaultValue "Dismiss" */
    dismissLabel?: string;
    className?: string;
}

export function NotificationItem({
    icon,
    iconClassName,
    title,
    body,
    time,
    unread,
    unreadLabel = "Unread",
    href,
    onSelect,
    dismissible,
    onDismiss,
    dismissLabel = "Dismiss",
    className,
}: NotificationItemProps) {
    const { Link } = useYunUI();

    const inner = (
        <>
            {icon != null && (
                // bare, level with the title; a background from an older host's `iconClassName` is dropped, its ink kept
                <span className={cn("mt-0.5 flex size-4 shrink-0 items-center justify-center self-start text-muted-foreground [&_svg]:size-4", iconClassName, "bg-transparent")}>{icon}</span>
            )}
            <div className="flex-1 min-w-0">
                <p className={cn("m-0 truncate text-ui", unread ? "font-medium" : "text-muted-foreground")}>
                    {title}
                </p>
                {/* No alpha on the muted ink: `text-muted-foreground` is already the
                    faintest step in the ramp, and fading it further put small text
                    under 2.5:1 — measured 2.42:1 on a 12px line. */}
                {body && <p className="m-0 line-clamp-1 text-xs text-muted-foreground">{body}</p>}
            </div>
            {(unread || time != null) && (
                <span className="flex shrink-0 items-center gap-1.5 text-2xs tabular-nums text-muted-foreground">
                    {unread && (
                        <>
                            <span aria-hidden data-unread-dot="" className="size-1.5 rounded-full bg-(--fill-ink,var(--color-foreground))" />
                            <span className="sr-only">{unreadLabel}</span>
                        </>
                    )}
                    {time}
                </span>
            )}
        </>
    );

    const rowClass = cn("flex min-h-11 items-center gap-2 rounded-xl py-2 pl-3 focus-ring-inset", dismissible ? "pr-10 [@media(hover:hover)]:pr-3 [@media(hover:hover)]:group-hover/notif:pr-10 [@media(hover:hover)]:group-focus-within/notif:pr-10" : "pr-3");

    return (
        <div className={cn("group/notif relative rounded-xl transition-colors hover:bg-hover", className)}>
            {href ? (
                <Link href={href} onClick={onSelect} className={rowClass}>
                    {inner}
                </Link>
            ) : (
                <button type="button" onClick={onSelect} className={cn(rowClass, "w-full text-left")}>
                    {inner}
                </button>
            )}
            {dismissible && (
                <IconAction
                    label={dismissLabel}
                    tone="danger"
                    onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        onDismiss?.();
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 focus-visible:opacity-100 group-hover/notif:opacity-100 group-focus-within/notif:opacity-100 [@media(hover:hover)]:opacity-0"
                >
                    <Trash2 aria-hidden />
                </IconAction>
            )}
        </div>
    );
}

/** The dropdown panel chrome: header (title + unread count), a scrollable list
 *  with loading / empty states, and a footer slot (e.g. a "view all" link).
 *  Render `<NotificationItem>`s as children. */
export interface NotificationPanelProps {
    title: ReactNode;
    /** Unread count shown in the header; hidden when 0. */
    unreadCount?: number;
    loading?: boolean;
    /** When true (and not loading) the empty state replaces the children. */
    empty?: boolean;
    /** @deprecated Use labels.unread. Retained for 0.2.17 compatibility. */
    unreadLabel?: ReactNode;
    /** @deprecated Use labels.loading. Retained for 0.2.17 compatibility. */
    loadingLabel?: ReactNode;
    /** @deprecated Use labels.empty. Retained for 0.2.17 compatibility. */
    emptyLabel?: ReactNode;
    /** Every string the panel renders besides `title`. See CONTRIBUTING.md. */
    labels?: {
        /** Word rendered after the unread count (e.g. "unread"). */
        unread?: ReactNode;
        /** Shown in place of the list while `loading`. */
        loading?: ReactNode;
        /** Shown in place of the list while `empty`. */
        empty?: ReactNode;
    };
    /** Footer slot — typically a centered "view all" adapter Link. */
    footer?: ReactNode;
    /** The notification rows. */
    children?: ReactNode;
    className?: string;
}

export function NotificationPanel({
    title,
    unreadCount = 0,
    loading,
    empty,
    labels,
    unreadLabel,
    loadingLabel,
    emptyLabel,
    footer,
    children,
    className,
}: NotificationPanelProps) {
    return (
        <div
            className={cn(
                "w-80 max-w-[calc(100vw-1rem)] sm:w-[400px] rounded-2xl border border-border bg-popover shadow-raised",
                className,
            )}
        >
            <div className="flex items-center justify-between gap-3 px-4 py-3">
                <h3 className="m-0 min-w-0 truncate text-sm font-semibold">{title}</h3>
                {unreadCount > 0 && (
                    <span className="shrink-0 text-2xs tabular-nums text-muted-foreground">
                        {unreadCount}
                        {(labels?.unread ?? unreadLabel) ? <> {labels?.unread ?? unreadLabel}</> : null}
                    </span>
                )}
            </div>

            <div className="flex max-h-[min(25rem,60dvh)] flex-col gap-0.5 overflow-y-auto px-1 pb-1">
                {loading ? (
                    <StateMessage status="loading" size="panel" title={labels?.loading ?? loadingLabel ?? "Loading…"} />
                ) : empty ? (
                    <StateMessage size="panel" icon={<Bell />} title={labels?.empty ?? emptyLabel ?? "No notifications"} />
                ) : (
                    children
                )}
            </div>

            {footer && (
                <div className="px-1 pb-1 text-center text-xs text-muted-foreground [&>a]:block [&>a]:rounded-xl [&>a]:py-2 [&>a]:transition-colors [&>a:hover]:bg-hover [&>a:hover]:text-foreground">
                    {footer}
                </div>
            )}
        </div>
    );
}
