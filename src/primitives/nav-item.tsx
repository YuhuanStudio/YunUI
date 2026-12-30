"use client";

import { useContext, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { RailContext } from "../lib/rail-context";
import { NavFlyout, NavFold } from "../lib/nav-fold";
import { useOpenState } from "../lib/lazy-overlay";
import { Chevron, IconAction } from "./parts";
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
    /** On a press, with `href` too (to shut a drawer, to note the place): the link is followed after it. */
    onClick?: () => void;
    /** Marks the current item (`.nav-item.active`; `aria-current="page"` in link mode). */
    active?: boolean;
    /**
     * For a disclosure row (a folder). Sets `aria-expanded` on the control.
     * Omit it for a plain navigation row.
     */
    expanded?: boolean;
    /** Trailing slot, e.g. a chevron that turns with `expanded`. Pushed to the right edge. With `items` it stands before the row's own arrow (a count). */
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
    /**
     * Rows inside this one. It then folds (`open`), with a chevron at its end; shut, a row that is `active` stays in
     * sight. In a rail they open beside it. With `href` the row itself is the link (it opens the folder on its way) and
     * the arrow at its end is a button of its own.
     */
    items?: (NavItemProps & { key?: string })[];
    /** Under the rows of `items`, and folded with them: "Show all", an empty line. */
    itemsFooter?: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Said of a shut row that shows only its active rows. @defaultValue "2 more hidden" */
    hiddenLabel?: (count: number) => string;
    /** Names the arrow of a folder that is a link. @defaultValue "Show what is inside" */
    foldLabel?: string;
    /** A native tooltip. */
    title?: string;
    className?: string;
    /** On the row's own button or link. */
    [data: `data-${string}`]: string | number | boolean | undefined;
}

const holdsActive = (items: NavItemProps[]): boolean => items.some((item) => item.active || holdsActive(item.items ?? []));

/**
 * A sidebar navigation row built on the `.nav-item` class. It is a button (in-page action or
 * disclosure toggle, with `expanded`) or a Link (when `href` is set), with the same hover, focus
 * and active indicator as the sidebar. `NavTabs` is the horizontal counterpart.
 */
export function NavItem(props: NavItemProps) {
    return props.items ? <NavFolder {...props} /> : <NavRow {...props} />;
}

function NavFolder({ items = [], itemsFooter, open: given, defaultOpen, onOpenChange, depth = 0, chevron, hiddenLabel = (count) => `${count} more hidden`, foldLabel = "Show what is inside", ...row }: NavItemProps) {
    const rail = useContext(RailContext);
    const inside = holdsActive(items);
    const [open, , toggle] = useOpenState(given, defaultOpen ?? inside, onOpenChange);
    const stays = (item: NavItemProps) => !!item.active || holdsActive(item.items ?? []);
    const kept = items.filter(stays).length;
    const more = !open && !rail && kept > 0 ? items.length - kept : 0;
    const key = (item: NavItemProps & { key?: string }, i: number) => item.key ?? item.href ?? (typeof item.label === "string" ? item.label : i);
    const link = !!row.href && !rail;
    const extra = (
        <>
            {more > 0 && (
                <>
                    <span aria-hidden className="yunui-swap-in text-xs font-normal tabular-nums text-muted-foreground">+{more}</span>
                    <span className="sr-only">{hiddenLabel(more)}</span>
                </>
            )}
            {chevron}
        </>
    );
    const own = link ? (
        <NavRow {...row} depth={depth} onClick={() => { row.onClick?.(); if (!open) toggle(); }}
            chevron={more > 0 || chevron != null ? <span className="flex items-center gap-1.5">{extra}</span> : undefined}
            fold={<IconAction label={foldLabel} title="" aria-expanded={open} onClick={toggle}><Chevron open={open} /></IconAction>} />
    ) : (
        <NavRow {...row} href={undefined} depth={depth} holds={rail && inside} expanded={rail ? undefined : open} onClick={() => { row.onClick?.(); if (!rail) toggle(); }}
            chevron={
                <span className="flex items-center gap-1.5">
                    {extra}
                    <Chevron open={open} />
                </span>
            } />
    );
    return (
        <div data-slot="nav-folder">
            {rail ? <NavFlyout title={row.label} trigger={own}>{items.map((item, i) => <NavItem {...item} key={key(item, i)} />)}{itemsFooter}</NavFlyout> : own}
            <div className="yunui-fold-list">
                {items.map((item, i) => (
                    <NavFold key={key(item, i)} folded={!open && !stays(item)}>
                        <NavItem {...item} depth={item.depth ?? depth + 1} />
                    </NavFold>
                ))}
                {itemsFooter != null && <NavFold folded={!open}>{itemsFooter}</NavFold>}
            </div>
        </div>
    );
}

function NavRow({ label, icon, href, onClick, active = false, expanded, chevron, depth = 0, running = false, runningLabel = "Running", action, className, holds, title, items: _items, itemsFooter: _footer, open: _open, defaultOpen: _defaultOpen, onOpenChange: _onOpenChange, hiddenLabel: _hiddenLabel, foldLabel: _foldLabel, fold, ref, ...rest }: NavItemProps & { holds?: boolean; fold?: ReactNode; ref?: Ref<HTMLButtonElement> }) {
    const { Link } = useYunUI();
    // in a sidebar narrowed to its icons the name is out of sight: the row carries it as a tooltip
    const tip = title ?? (useContext(RailContext) && typeof label === "string" ? label : undefined);
    const line = useRef<HTMLSpanElement>(null);
    // the row, not the line: the line waits beside its place with a transform
    const offScreen = useOffScreen(line, running, true);
    const cls = cn("nav-item w-full text-left", active && "active", className);
    const style = depth > 0 ? ({ "--nav-depth": depth } as CSSProperties) : undefined;
    const content = (
        <>
            <span ref={line} className="nav-state-indicator" data-active={active ? "true" : "false"} data-running={running ? "true" : undefined} data-offscreen={offScreen ? "" : undefined} data-holds={holds || undefined} aria-hidden="true" />
            {icon}
            <span className="yunui-nav-label min-w-0 flex-1 truncate" onPointerEnter={nameWhenCut}>{label}</span>
            {running && <span className="sr-only">{runningLabel}</span>}
            {chevron && <span className="ml-auto flex shrink-0 items-center">{chevron}</span>}
        </>
    );

    const row = href ? (
        <Link {...rest} href={href} onClick={onClick} title={tip} className={cls} style={style} aria-current={active ? "page" : undefined} aria-expanded={expanded} aria-busy={running || undefined}>
            {content}
        </Link>
    ) : (
        <button
            // the host's data attributes, and what a flyout hangs on it: hover, focus and its own state
            {...rest}
            ref={ref}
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

    if (fold) {
        return (
            <div className="nav-item-row" data-folds={action == null ? "" : "action"}>
                {row}
                <div className="nav-item-action">
                    {action != null && <div className="nav-item-own">{action}</div>}
                    {fold}
                </div>
            </div>
        );
    }
    if (action == null) return row;
    return (
        <div className="nav-item-row">
            {row}
            <div className="nav-item-action">{action}</div>
        </div>
    );
}
