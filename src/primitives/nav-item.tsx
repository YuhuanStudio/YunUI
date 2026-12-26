"use client";

import { useContext, useRef, type CSSProperties, type ReactNode } from "react";
import { RailContext } from "../lib/rail-context";
import { useOffScreen } from "../lib/hooks";
import { useYunUI } from "../adapters/context";
import { cn } from "../lib/cn";
import { nameWhenCut } from "../lib/name-when-cut";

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
     * Several buttons (a fragment) stand side by side; the row makes room for as many as there are, up to four.
     */
    action?: ReactNode;
    className?: string;
}

/**
 * A sidebar navigation row built on the `.nav-item` class. It is a button (in-page action or
 * disclosure toggle, with `expanded`) or a Link (when `href` is set), with the same hover, focus
 * and active indicator as the sidebar. `NavTabs` is the horizontal counterpart.
 */
export function NavItem({ label, icon, href, onClick, active = false, expanded, chevron, depth = 0, running = false, runningLabel = "Running", action, className }: NavItemProps) {
    const { Link } = useYunUI();
    // in a sidebar narrowed to its icons the name is out of sight: the row carries it as a tooltip
    const tip = useContext(RailContext) && typeof label === "string" ? label : undefined;
    const line = useRef<HTMLSpanElement>(null);
    // the row, not the line: the line waits beside its place with a transform
    const offScreen = useOffScreen(line, running, true);
    const cls = cn("nav-item w-full text-left", active && "active", className);
    const style = depth > 0 ? ({ "--nav-depth": depth } as CSSProperties) : undefined;
    const content = (
        <>
            <span ref={line} className="nav-state-indicator" data-active={active ? "true" : "false"} data-running={running ? "true" : undefined} data-offscreen={offScreen ? "" : undefined} aria-hidden="true" />
            {icon}
            <span className="yunui-nav-label min-w-0 flex-1 truncate" onPointerEnter={nameWhenCut}>{label}</span>
            {running && <span className="sr-only">{runningLabel}</span>}
            {chevron && <span className="ml-auto flex shrink-0 items-center">{chevron}</span>}
        </>
    );

    const row = href ? (
        <Link href={href} title={tip} className={cls} style={style} aria-current={active ? "page" : undefined} aria-expanded={expanded} aria-busy={running || undefined}>
            {content}
        </Link>
    ) : (
        <button
            type="button"
            onClick={onClick}
            title={tip}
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
