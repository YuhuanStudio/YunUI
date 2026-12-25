"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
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
    /**
     * Nesting level of a row in a tree (0 = top level, the default). Each level adds one
     * `--nav-indent` step of left padding through the `.nav-item` token.
     */
    depth?: number;
    /** Something in this row is still going: the line at the left breathes, and the row is `aria-busy`. */
    running?: boolean;
    /** Said to a screen reader while `running`. @defaultValue "Running" */
    runningLabel?: string;
    /**
     * A button or a menu for this row (more, delete). It sits beside the row's own button, never inside it,
     * comes with the pointer or the keyboard, stays while its menu is open, and is always there on touch.
     */
    action?: ReactNode;
    className?: string;
}

/** True while the line is out of view, where it has no reason to move. Watches only while something runs. */
function useOffScreen(running: boolean) {
    const ref = useRef<HTMLSpanElement>(null);
    const [off, setOff] = useState(false);
    useEffect(() => {
        const node = ref.current;
        if (!running || !node || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(([entry]) => setOff(!entry.isIntersecting));
        // the row, not the line: the line waits beside its place with a transform
        observer.observe(node.parentElement ?? node);
        return () => observer.disconnect();
    }, [running]);
    return [ref, running && off] as const;
}

/**
 * A sidebar navigation row built on the `.nav-item` class. It is a button (in-page action or
 * disclosure toggle, with `expanded`) or a Link (when `href` is set), with the same hover, focus
 * and active indicator as the sidebar. `NavTabs` is the horizontal counterpart.
 */
export function NavItem({ label, icon, href, onClick, active = false, expanded, chevron, depth = 0, running = false, runningLabel = "Running", action, className }: NavItemProps) {
    const { Link } = useYunUI();
    const [line, offScreen] = useOffScreen(running);
    const cls = cn("nav-item w-full text-left", active && "active", className);
    const style = depth > 0 ? ({ "--nav-depth": depth } as CSSProperties) : undefined;
    const content = (
        <>
            <span ref={line} className="nav-state-indicator" data-active={active ? "true" : "false"} data-running={running ? "true" : undefined} data-offscreen={offScreen ? "" : undefined} aria-hidden="true" />
            {icon}
            <span className="min-w-0 flex-1 truncate" title={typeof label === "string" ? label : undefined}>{label}</span>
            {running && <span className="sr-only">{runningLabel}</span>}
            {chevron && <span className="ml-auto flex shrink-0 items-center">{chevron}</span>}
        </>
    );

    const row = href ? (
        <Link href={href} className={cls} style={style} aria-current={active ? "page" : undefined} aria-expanded={expanded} aria-busy={running || undefined}>
            {content}
        </Link>
    ) : (
        <button
            type="button"
            onClick={onClick}
            className={cls}
            style={style}
            aria-current={active ? "true" : undefined}
            aria-expanded={expanded}
            aria-busy={running || undefined}
        >
            {content}
        </button>
    );

    if (action == null) return row;
    return (
        <div className="nav-item-row">
            {row}
            <div className="nav-item-action">{action}</div>
        </div>
    );
}
