"use client";

// A group of a page's own rows under the navigation (Sidebar `content`), headed like the navigation's own groups,
// and the bar that takes the heading's place while rows are being chosen.
import * as React from "react";
import { Trash2 } from "lucide-react";
import { cn } from "../lib/cn";
import { NavFold } from "../lib/nav-fold";
import { Chevron, IconAction, TextAction } from "../primitives/parts";
import type { ActionBarSelection } from "./action-bar";
import type { SidebarNavItem } from "./sidebar";

/** A group of the Sidebar's `sections`. The component of the same name draws such a group around rows of your own. */
export interface SidebarSection {
    /** Optional section heading. */
    title?: string;
    /** Nav items in this section. */
    items: SidebarNavItem[];
    /** A button beside the heading ("New project"). A 24px icon button keeps the heading's height. */
    action?: React.ReactNode;
}

export interface SidebarSectionProps {
    /** The heading. */
    title: React.ReactNode;
    /** A button beside the heading. A 24px icon button keeps the heading's height. */
    action?: React.ReactNode;
    /** Said in small quiet words when there are no rows. */
    empty?: React.ReactNode;
    /** The rows. */
    children?: React.ReactNode;
    /** The heading folds and unfolds the rows. @defaultValue false */
    collapsible?: boolean;
    /** Unfolded, when the host holds it. */
    open?: boolean;
    /** @defaultValue true */
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** While given, it stands where the heading was: a `SidebarSelectBar`. The rows stay unfolded. */
    selectBar?: React.ReactNode;
    className?: string;
}

export function SidebarSection({ title, action, empty, children, collapsible = false, open: asked, defaultOpen = true, onOpenChange, selectBar, className }: SidebarSectionProps) {
    const id = React.useId();
    const [own, setOwn] = React.useState(defaultOpen);
    const choosing = !!selectBar;
    const open = !collapsible || choosing || (asked ?? own);
    const none = React.Children.toArray(children).length === 0;
    const root = React.useRef<HTMLDivElement>(null);
    // the bar leaves with the focus in it: hand it to the heading rather than to nowhere
    const held = React.useRef(false);
    React.useEffect(() => {
        if (choosing || !held.current) return;
        held.current = false;
        if (document.activeElement && document.activeElement !== document.body) return;
        (root.current?.querySelector<HTMLElement>("button, a[href]") ?? root.current)?.focus({ preventScroll: true });
    }, [choosing]);
    const words = <span id={id} className="min-w-0 truncate">{title}</span>;
    return (
        <div
            ref={root}
            role="group"
            aria-labelledby={choosing ? undefined : id}
            tabIndex={-1}
            data-yunui="sidebar-section"
            onFocus={() => { if (choosing) held.current = true; }}
            className={cn("flex min-w-0 flex-col gap-0.5 outline-none", className)}
        >
            {choosing ? selectBar : (
                <div className="nav-section pl-(--row-x)! pr-1! pt-2! pb-1!">
                    {collapsible ? (
                        <button
                            type="button"
                            aria-expanded={open}
                            onClick={() => {
                                setOwn(!open);
                                onOpenChange?.(!open);
                            }}
                            className="-mx-1 flex min-w-0 items-center gap-1 rounded-full px-1 focus-ring-inset"
                        >
                            {words}
                            <Chevron open={open} className="size-3" />
                        </button>
                    ) : words}
                    {action != null && <span className="yunui-rail-full nav-section-end -my-1 flex shrink-0 items-center">{action}</span>}
                </div>
            )}
            <NavFold folded={!open}>
                <div className="flex min-w-0 flex-col gap-0.5">
                    {children}
                    {none && empty != null && <p className="m-0 px-(--row-x) py-1 text-2xs text-muted-foreground">{empty}</p>}
                </div>
            </NavFold>
        </div>
    );
}

export interface SidebarSelectBarProps {
    /** How many are chosen. */
    count: number;
    /** How many could be. "Select all" goes once all of them are. */
    total?: number;
    /** Without it there is no "Select all". */
    onSelectAll?: () => void;
    /** Choosing is over; Escape in the section does the same. */
    onDone: () => void;
    /** A delete button, off while nothing is chosen. */
    onDelete?: () => void;
    /** More actions on the chosen rows, before delete: `IconButton size="sm"` or the like. */
    actions?: React.ReactNode;
    /** `selected` and `selectAll` as in `ActionBar`'s selection, so one object serves both. `bar` names the group. */
    labels?: ActionBarSelection["labels"] & { done?: string; delete?: string; bar?: string };
    className?: string;
}

export function SidebarSelectBar({ count, total, onSelectAll, onDone, onDelete, actions, labels, className }: SidebarSelectBarProps) {
    const ref = React.useRef<HTMLDivElement>(null);
    const done = React.useRef(onDone);
    done.current = onDone;
    // Escape from any row of the section, and before the drawer around it takes the key
    React.useEffect(() => {
        const node = ref.current;
        const place = node?.closest<HTMLElement>('[data-yunui="sidebar-section"]') ?? node;
        const key = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;
            event.preventDefault();
            done.current();
        };
        place?.addEventListener("keydown", key);
        return () => place?.removeEventListener("keydown", key);
    }, []);
    return (
        <div ref={ref} role="group" aria-label={labels?.bar ?? "Selection"} data-yunui="sidebar-select-bar" className={cn("flex min-w-0 items-center gap-0.5 pb-1 pl-(--row-x) pr-1 pt-2", className)}>
            <span role="status" className="min-w-0 flex-1 truncate text-2xs font-semibold leading-4 tabular-nums">
                {labels?.selected?.(count) ?? `${count} selected`}
            </span>
            <span className="-my-1 flex shrink-0 items-center gap-0.5">
                {onSelectAll && !(total !== undefined && count >= total) && <TextAction onClick={onSelectAll}>{labels?.selectAll ?? "Select all"}</TextAction>}
                {actions}
                {onDelete && (
                    <IconAction label={labels?.delete ?? "Delete"} tone="danger" disabled={count === 0} onClick={onDelete}>
                        <Trash2 />
                    </IconAction>
                )}
                <TextAction onClick={onDone}>{labels?.done ?? "Done"}</TextAction>
            </span>
        </div>
    );
}
