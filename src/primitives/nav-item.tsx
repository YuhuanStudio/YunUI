"use client";

import type { ReactNode } from "react";
import { useYunUI } from "../adapters/context";
import { cn } from "../lib/cn";

export interface NavItemProps {
    /** The row's text. */
    label: ReactNode;
    /** Optional leading icon. */
    icon?: ReactNode;
    /** When set, the item renders as a route Link instead of a button. */
    href?: string;
    /** Button-mode click handler. Ignored when `href` is set. */
    onClick?: () => void;
    /** Marks the current item (`.nav-item.active`; `aria-current="page"` in link mode). */
    active?: boolean;
    /**
     * For a disclosure row (a folder). Sets `aria-expanded` on the control.
     * Omit it for a plain navigation row.
     */
    expanded?: boolean;
    /** Trailing slot, e.g. a chevron that turns with `expanded`. Pushed to the right edge. */
    chevron?: ReactNode;
    className?: string;
}

/**
 * A sidebar navigation row built on the `.nav-item` class. It is a button (in-page action or
 * disclosure toggle, with `expanded`) or a Link (when `href` is set), with the same hover, focus
 * and active indicator as the sidebar. `NavTabs` is the horizontal counterpart.
 */
export function NavItem({ label, icon, href, onClick, active = false, expanded, chevron, className }: NavItemProps) {
    const { Link } = useYunUI();
    const cls = cn("nav-item w-full text-left", active && "active", className);
    const content = (
        <>
            <span className="nav-state-indicator" data-active={active ? "true" : "false"} aria-hidden="true" />
            {icon}
            <span className="min-w-0 flex-1 truncate">{label}</span>
            {chevron && <span className="ml-auto flex shrink-0 items-center">{chevron}</span>}
        </>
    );

    if (href) {
        return (
            <Link href={href} className={cls} aria-current={active ? "page" : undefined} aria-expanded={expanded}>
                {content}
            </Link>
        );
    }

    return (
        <button
            type="button"
            onClick={onClick}
            className={cls}
            aria-current={active ? "true" : undefined}
            aria-expanded={expanded}
        >
            {content}
        </button>
    );
}
