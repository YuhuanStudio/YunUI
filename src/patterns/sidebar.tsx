"use client";

import { type ElementType, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { X, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { RailContext } from "../lib/rail-context";
import { NavFlyout, NavFold } from "../lib/nav-fold";
import { Chevron } from "../primitives/parts";
import { IconAction } from "../primitives/parts";
import { useYunUI } from "../adapters/context";
import { NavStateIndicator } from "./nav-state-indicator";
import { cn } from "../lib/cn";
import { nameWhenCut } from "../lib/name-when-cut";
import { useSlidingPill } from "../lib/use-sliding-pill";
import type { SidebarSection } from "./sidebar-section";

export interface SidebarNavItem {
    /** Link text. */
    label: string;
    /** Destination href; also the basis for active-state matching. */
    href: string;
    /** Optional leading icon component. */
    icon?: ElementType;
    /** Extra path prefixes that should also mark this item active. */
    match?: string[];
    /**
     * Rows inside this one, which then folds: pressing it opens and shuts, and its own `href` only names it. Shut, the
     * row you are on stays in sight. In the rail the rows open beside it.
     */
    items?: SidebarNavItem[];
    /** A folder that starts open. One that holds the current page does already. */
    defaultOpen?: boolean;
}

export type { SidebarSection };

export interface SidebarProps {
    /** Brand name shown next to the logo. */
    appName: string;
    /** Logo image src. @defaultValue "/favicon.ico" */
    logoSrc?: string;
    /** Where the logo links to. @defaultValue "/" */
    homeHref?: string;
    /** Grouped navigation sections. */
    sections: SidebarSection[];
    /** Used to compute the active item. */
    currentPath?: string;
    /** Mobile drawer open state. */
    isOpen?: boolean;
    /** Called to close the mobile drawer: its button, the page beside it, Escape, or a row pressed in it. Never for a row or Escape on a wide screen, where the sidebar stands beside the page. */
    onClose?: () => void;
    /** Desktop collapse state: what it looks like is `collapseMode`. */
    collapsed?: boolean;
    /**
     * `offcanvas` slides the collapsed sidebar away. `rail` narrows it to its icons on a wide screen (the drawer of a
     * phone stays whole): names become tooltips, section headings a gap.
     * @defaultValue "offcanvas"
     */
    collapseMode?: "offcanvas" | "rail";
    /** In the rail, in place of `header` (which is hidden there). */
    railHeader?: ReactNode;
    /** In the rail, in place of `footer` (which is hidden there). */
    railFooter?: ReactNode;
    /** Name of the button that widens a rail again. @defaultValue "Expand" */
    expandLabel?: string;
    /** The line at the right edge. @defaultValue true */
    border?: boolean;
    /** Called to toggle the desktop collapse state (also renders the collapse button when set). */
    onToggleCollapse?: () => void;
    /**
     * Called when a nav item is clicked. When provided, default link navigation
     * is prevented and the host owns routing (useful in SPAs / demos). When
     * omitted, items navigate via the injected Link adapter.
     */
    onNavigate?: (href: string) => void;
    /** Nav items pinned above the footer slot (e.g. Settings); same active-bar style and matching as `sections`. */
    footerItems?: SidebarNavItem[];
    /** Bottom-pinned slot (balance card, user card, etc.). */
    footer?: ReactNode;
    /** Accessible label for the close/collapse buttons. @defaultValue "Close" */
    closeLabel?: string;
    /** While true, the nav (and footer slot) render shimmer skeletons. */
    loading?: boolean;
    /** The folders that are open, by their `href`; without it the sidebar keeps and remembers its own. */
    openItems?: string[];
    onOpenItemsChange?: (hrefs: string[]) => void;
    /** Said of a shut folder that shows only the current page. @defaultValue "2 more hidden" */
    hiddenLabel?: (count: number) => string;
    /** localStorage key for which folders were opened and shut. @defaultValue "yunui-sidebar-open" */
    foldStorageKey?: string;
    /** sessionStorage key for persisting nav scroll position across navigations. */
    scrollStorageKey?: string;
    /** Fixed application rail or an in-flow shell owned by the host layout. */
    layout?: "fixed" | "inline";
    /** Replaces the built-in logo row while retaining the Sidebar shell. */
    header?: ReactNode;
    /** Replaces generated sections with custom dynamic Sidebar content. */
    children?: ReactNode;
    /**
     * A page's own list (`SidebarSection` and rows), under the navigation and scrolling with it. Hidden in the rail.
     */
    content?: ReactNode;
    /** `replace` puts `content` in the navigation's place; the rail still shows the navigation. @defaultValue "below" */
    contentPlacement?: "below" | "replace";
    /** Additional shell classes. */
    className?: string;
    /** Landmark role for custom application layouts. */
    role?: "navigation" | "complementary";
    /** Accessible name for the Sidebar landmark. */
    ariaLabel?: string;
}

/** How strongly an item claims `currentPath`: the length of its longest matching prefix, or
 *  -1 when nothing matches.
 *
 *  A prefix only counts on a path-segment boundary, so `/reports` never claims `/reports-archive`.
 *  The caller compares strengths across the whole nav and lights only the strongest, because a
 *  parent entry is a prefix of every child: on `/dashboard/playground`, plain `startsWith` lit
 *  both "Overview" (`/dashboard`) and "Playground" at once. */
function matchStrength(item: SidebarNavItem, currentPath: string, homeHref: string): number {
    let best = -1;
    for (const prefix of [item.href, ...(item.match ?? [])]) {
        if (currentPath === prefix) best = Math.max(best, prefix.length);
        else if (prefix !== homeHref && currentPath.startsWith(prefix.replace(/\/$/, "") + "/")) {
            best = Math.max(best, prefix.length);
        }
    }
    return best;
}

/** Every item, folders' rows included. */
const flat = (items: SidebarNavItem[]): SidebarNavItem[] => items.flatMap((item) => [item, ...(item.items ? flat(item.items) : [])]);

/** From `lg` up a fixed sidebar stands beside the page and is no drawer, so nothing in it closes it but its own button. */
const standsBeside = () => window.matchMedia?.("(min-width: 64rem)").matches === true;

/** App navigation sidebar: logo, grouped nav sections with active-state matching, a mobile drawer, desktop collapse, and a footer slot. */
export function Sidebar({
    appName,
    logoSrc = "/favicon.ico",
    homeHref = "/",
    sections,
    currentPath = "",
    isOpen = false,
    onClose,
    collapsed = false,
    collapseMode = "offcanvas",
    railHeader,
    railFooter,
    expandLabel = "Expand",
    border = true,
    onToggleCollapse,
    onNavigate,
    footer,
    footerItems,
    closeLabel = "Close",
    loading = false,
    scrollStorageKey = "yunui-sidebar-scroll",
    openItems,
    onOpenItemsChange,
    foldStorageKey = "yunui-sidebar-open",
    hiddenLabel = (count) => `${count} more hidden`,
    layout = "fixed",
    header,
    children,
    content: own,
    contentPlacement = "below",
    className,
    role = "navigation",
    ariaLabel = "Main navigation",
}: SidebarProps) {
    const { Link, Image } = useYunUI();
    const railable = collapseMode === "rail";
    const rail = railable && collapsed;
    const navRef = useRef<HTMLElement>(null);
    // on a phone the drawer stays whole, whatever a wide screen has been narrowed to
    const [beside, setBeside] = useState(true);
    useEffect(() => {
        if (layout !== "fixed") return setBeside(true);
        const query = window.matchMedia?.("(min-width: 64rem)");
        if (!query) return;
        const read = () => setBeside(query.matches);
        read();
        query.addEventListener?.("change", read);
        return () => query.removeEventListener?.("change", read);
    }, [layout]);
    /** Folders' rows are out of sight, so a folder opens beside. */
    const narrowed = rail && beside;
    // One selection pill slides between items (the nav and the footer list each carry one).
    // what the reader opened and shut, by href; read after the first draw, which the server shares
    const [turned, setTurned] = useState<Record<string, boolean>>({});
    useEffect(() => {
        try {
            const saved = JSON.parse(localStorage.getItem(foldStorageKey) ?? "null");
            if (saved && typeof saved === "object") setTurned(saved);
        } catch {
            // storage that is closed or holds something else: start afresh
        }
    }, [foldStorageKey]);
    /** Folders that have held the current page stay open, unless shut by hand. */
    const held = useRef(new Set<string>());
    const navPill = useSlidingPill<HTMLDivElement, HTMLSpanElement>(".nav-item.active", [currentPath, loading, rail]);
    const footerPill = useSlidingPill<HTMLDivElement, HTMLSpanElement>(".nav-item.active", [currentPath, loading, rail]);
    // A navigation sidebar is one <nav> landmark (no aside+role, no nested nav).
    const Outer = (role === "navigation" ? "nav" : "aside") as "aside";
    const Inner = (role === "navigation" ? "div" : "nav") as "nav";

    const closeDrawer = () => { if (layout !== "fixed" || !standsBeside()) onClose?.(); };
    const holdsCurrent = (item: SidebarNavItem) => strongestMatch >= 0 && flat(item.items ?? []).some((one) => matchStrength(one, currentPath, homeHref) === strongestMatch);
    const isOpenFolder = (item: SidebarNavItem) => {
        if (openItems) return openItems.includes(item.href);
        if (holdsCurrent(item)) held.current.add(item.href);
        return turned[item.href] ?? (item.defaultOpen || held.current.has(item.href));
    };
    const turn = (item: SidebarNavItem, open: boolean) => {
        const folders = flat([...sections.flatMap((section) => section.items), ...(footerItems ?? [])]).filter((one) => one.items);
        onOpenItemsChange?.(folders.filter((one) => (one === item ? open : isOpenFolder(one))).map((one) => one.href));
        if (openItems) return;
        const next = { ...turned, [item.href]: open };
        setTurned(next);
        try {
            localStorage.setItem(foldStorageKey, JSON.stringify(next));
        } catch {
            // not remembered, and that is all
        }
    };

    /** The one row a shut folder leaves in sight. */
    const stays = (child: SidebarNavItem) => (child.items ? holdsCurrent(child) : strongestMatch >= 0 && matchStrength(child, currentPath, homeHref) === strongestMatch);
    const renderFolder = (item: SidebarNavItem, depth: number) => {
        const open = isOpenFolder(item);
        const inside = holdsCurrent(item);
        const kept = item.items!.filter(stays).length;
        // only where a row is left in sight: without one a shut folder is plainly shut
        const more = !open && !narrowed && kept > 0 ? item.items!.length - kept : 0;
        const Icon = item.icon;
        const row = (
            <button
                type="button"
                title={narrowed ? item.label : undefined}
                aria-expanded={narrowed ? undefined : open}
                onClick={() => { if (!narrowed) turn(item, !open); }}
                className={cn("nav-item w-full text-left", !inside && matchStrength(item, currentPath, homeHref) === strongestMatch && strongestMatch >= 0 && "active")}
                style={depth ? ({ "--nav-depth": depth } as React.CSSProperties) : undefined}
            >
                {/* in the rail its rows are out of sight: the short line says the page is one of them */}
                <span aria-hidden="true" className="nav-state-indicator" data-holds={inside || undefined} />
                {Icon && <Icon size={14} aria-hidden className="shrink-0" />}
                {!Icon && railable && <span aria-hidden className="yunui-rail-only w-3.5 shrink-0 justify-center">{Array.from(item.label)[0]}</span>}
                <span className="yunui-nav-label flex-1 min-w-0 truncate" onPointerEnter={nameWhenCut}>{item.label}</span>
                <span className="ml-auto flex shrink-0 items-center gap-1.5">
                    {more > 0 && (
                        <>
                            <span aria-hidden className="yunui-swap-in text-xs font-normal tabular-nums text-muted-foreground">+{more}</span>
                            <span className="sr-only">{hiddenLabel(more)}</span>
                        </>
                    )}
                    <Chevron open={open} />
                </span>
            </button>
        );
        return (
            <div key={item.href} data-slot="sidebar-folder">
                {narrowed ? <NavFlyout title={item.label} trigger={row}>{item.items!.map((child) => renderItem(child, 0, true))}</NavFlyout> : row}
                <div className="yunui-fold-list">
                    {item.items!.map((child) => (
                        <NavFold key={child.href} folded={!open && !stays(child)}>
                            {renderItem(child, depth + 1)}
                        </NavFold>
                    ))}
                </div>
            </div>
        );
    };

    const renderItem = (item: SidebarNavItem, depth = 0, beside = false): ReactNode => {
        if (item.items) return renderFolder(item, depth);
        const active = strongestMatch >= 0 && matchStrength(item, currentPath, homeHref) === strongestMatch;
        const Icon = item.icon;
        const content = (
            <>
                <NavStateIndicator active={active} />
                {Icon && <Icon size={14} aria-hidden className="shrink-0" />}
                {/* a row without an icon shows its first letter in the rail */}
                {!Icon && railable && !beside && depth === 0 && <span aria-hidden className="yunui-rail-only w-3.5 shrink-0 justify-center">{Array.from(item.label)[0]}</span>}
                <span className="yunui-nav-label flex-1 min-w-0 truncate" onPointerEnter={nameWhenCut}>{item.label}</span>
            </>
        );
        const itemClass = cn("nav-item", active && "active");
        const current = active ? ("page" as const) : undefined;
        const tip = rail && !beside ? item.label : undefined;
        const style = depth ? ({ "--nav-depth": depth } as React.CSSProperties) : undefined;
        return onNavigate ? (
            <a
                key={item.href}
                href={item.href}
                title={tip}
                style={style}
                aria-current={current}
                onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.href);
                    closeDrawer();
                }}
                className={itemClass}
            >
                {content}
            </a>
        ) : (
            <Link key={item.href} href={item.href} title={tip} style={style} aria-current={current} onClick={closeDrawer} className={itemClass}>
                {content}
            </Link>
        );
    };

    // The open drawer is the top layer: Escape closes it, unless something above it has taken the key.
    useEffect(() => {
        if (!isOpen || !onClose || layout !== "fixed") return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape" || e.defaultPrevented || standsBeside()) return;
            e.preventDefault();
            onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [isOpen, onClose, layout]);

    // The whole nav decides together: only the item with the longest matching prefix lights up,
    // so a section root does not stay highlighted alongside the child page you are actually on.
    const strongestMatch = useMemo(
        () =>
            sections.reduce(
                (best, section) =>
                    flat(section.items).reduce((inner, item) => Math.max(inner, matchStrength(item, currentPath, homeHref)), best),
                flat(footerItems ?? []).reduce((best, item) => Math.max(best, matchStrength(item, currentPath, homeHref)), -1),
            ),
        [sections, footerItems, currentPath, homeHref],
    );

    // Persist + restore the nav scroll position across navigations (Yunxin parity).
    useEffect(() => {
        const nav = navRef.current;
        if (!nav) return;
        const saved = sessionStorage.getItem(scrollStorageKey);
        if (saved) nav.scrollTop = parseInt(saved, 10);
        // Persist at most once per frame: a synchronous sessionStorage write on
        // every scroll event is wasteful on a list that scrolls fast.
        let frame = 0;
        const onScroll = () => {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                sessionStorage.setItem(scrollStorageKey, String(nav.scrollTop));
            });
        };
        nav.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            if (frame) cancelAnimationFrame(frame);
            nav.removeEventListener("scroll", onScroll);
        };
    }, [scrollStorageKey]);

    return (
        <RailContext.Provider value={rail}>
            {/* Mobile overlay */}
            {layout === "fixed" && isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 z-40 lg:hidden"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <Outer
                role={role === "navigation" ? undefined : role}
                aria-label={ariaLabel}
                className={cn(
                    "bg-(--bg-window) flex flex-col",
                    border && "border-r border-hairline",
                    railable && "yunui-sidebar-rail",
                    !rail ? "min-w-64 w-64" : layout === "fixed" ? "min-w-64 w-64 lg:min-w-0 lg:w-[4.125rem]" : "w-[4.125rem] shrink-0",
                    layout === "fixed"
                        ? cn("fixed inset-y-0 left-0 z-50 h-dvh duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none", railable ? "transition-[translate,visibility,width,min-width]" : "transition-[translate,visibility]")
                        : cn("relative z-0 h-full", !rail && "min-w-0 w-full", railable && "transition-[width] duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none"),
                    layout === "fixed" && (
                        isOpen
                            ? "translate-x-0"
                            // off canvas is also out of the tab order
                            : collapsed && !railable
                                ? "-translate-x-full invisible"
                                : "-translate-x-full max-lg:invisible lg:translate-x-0"
                    ),
                    className,
                )}
            >
                {/* Logo */}
                {header !== undefined ? (railable ? <><div className="yunui-rail-full">{header}</div>{railHeader != null && <div className="yunui-rail-only shrink-0 flex-col items-center py-3">{railHeader}</div>}</> : header) : <div className="shrink-0 p-3">
                    <div className="relative flex items-center gap-1">
                        {/* --row-x: the logo starts where the rows' icons do */}
                        <Link href={homeHref} aria-label={rail ? appName : undefined} className="yunui-sidebar-brand flex min-h-11 flex-1 min-w-0 items-center gap-2 rounded-xl pl-(--row-x) pr-(--row-x) hover:bg-hover transition-colors duration-(--dur-base) focus-ring-inset">
                            <Image src={logoSrc} alt="" width={28} height={28} className="yunui-sidebar-logo shrink-0" />
                            <span className="yunui-nav-label truncate text-base font-semibold" onPointerEnter={nameWhenCut}>{appName}</span>
                        </Link>
                        {onToggleCollapse && (
                            <IconAction label={closeLabel} size="lg" onClick={onToggleCollapse} className="yunui-rail-full max-lg:hidden">
                                <PanelLeftClose />
                            </IconAction>
                        )}
                        {onClose && (
                            <IconAction label={closeLabel} size="lg" onClick={onClose} className="lg:hidden">
                                <X />
                            </IconAction>
                        )}
                        {/* in the rail the logo gives way to this under the pointer or the keyboard (on touch it is simply there) */}
                        {rail && onToggleCollapse && (
                            <IconAction label={expandLabel} size="lg" onClick={onToggleCollapse} className="yunui-rail-only absolute left-0.5 top-1 bg-(--bg-window) opacity-0 hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
                                <PanelLeftOpen />
                            </IconAction>
                        )}
                    </div>
                </div>}

                {/* Navigation */}
                {children != null ? (
                    <div className="flex min-h-0 flex-1 flex-col">{children}</div>
                ) : <Inner
                    ref={(node: HTMLElement | null) => {
                        (navRef as { current: HTMLElement | null }).current = node;
                        (navPill.containerRef as { current: HTMLElement | null }).current = node;
                    }}
                    // never sideways: while the width narrows the pill is still the old width, and the bar it raised made the nav
                    // shorter inside its own resize report (WebKit: "ResizeObserver loop")
                    className="relative flex-1 overflow-x-hidden [overflow-y:var(--yunui-scroll,auto)] py-3 pl-3 pr-[calc(0.75rem-var(--yunui-scrollbar,0px))] [scrollbar-gutter:stable]"
                >
                    <span ref={navPill.pillRef} aria-hidden="true" className="yunui-slider-pill is-nav-bg" data-ready="false" />
                    {loading ? (
                        <div className="space-y-2">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="skeleton h-9 rounded-xl" />
                            ))}
                        </div>
                    ) : (
                    (own != null && contentPlacement === "replace" && !narrowed ? [] : sections).map((section, i) => (
                        <div key={i} className={cn("flex flex-col gap-0.5", i > 0 && "mt-2")}>
                            {/* the heading starts where the rows' text does */}
                            {section.action != null ? (
                                <div className="nav-section pl-(--row-x)! pr-1! pt-2! pb-1!">
                                    <span className="min-w-0 truncate">{section.title}</span>
                                    <span className="yunui-rail-full nav-section-end -my-1 flex shrink-0 items-center">{section.action}</span>
                                </div>
                            ) : section.title && <div className="nav-section pl-(--row-x)! pt-2! pb-1!">{section.title}</div>}
                            {i > 0 && section.action == null && !section.title && <div aria-hidden="true" className="row-rule" />}
                            {section.items.map((item) => renderItem(item))}
                        </div>
                    )))}
                    {own != null && !loading && (
                        <div data-yunui="sidebar-content" className={cn("yunui-rail-full relative", contentPlacement === "below" && "mt-2")}>{own}</div>
                    )}
                </Inner>}

                {/* Footer slot */}
                {footerItems && footerItems.length > 0 && !loading && children == null && (
                    <div ref={footerPill.containerRef} className="relative flex shrink-0 flex-col gap-0.5 px-3 pb-1">
                        <span ref={footerPill.pillRef} aria-hidden="true" className="yunui-slider-pill is-nav-bg" data-ready="false" />
                        {footerItems.map((item) => renderItem(item))}
                    </div>
                )}
                {footer && <div className={cn("p-3 shrink-0", railable && "yunui-rail-full")}>{footer}</div>}
                {railable && railFooter != null && <div className="yunui-rail-only shrink-0 flex-col items-center py-3">{railFooter}</div>}
            </Outer>
        </RailContext.Provider>
    );
}
