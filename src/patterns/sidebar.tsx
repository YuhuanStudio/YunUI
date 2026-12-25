"use client";

import { type ElementType, type ReactNode, useEffect, useMemo, useRef } from "react";
import { X, PanelLeftClose } from "lucide-react";
import { IconAction } from "../primitives/parts";
import { useYunUI } from "../adapters/context";
import { NavStateIndicator } from "./nav-state-indicator";
import { cn } from "../lib/cn";
import { useSlidingPill } from "../lib/use-sliding-pill";

export interface SidebarNavItem {
    /** Link text. */
    label: string;
    /** Destination href; also the basis for active-state matching. */
    href: string;
    /** Optional leading icon component. */
    icon?: ElementType;
    /** Extra path prefixes that should also mark this item active. */
    match?: string[];
}

export interface SidebarSection {
    /** Optional section heading. */
    title?: string;
    /** Nav items in this section. */
    items: SidebarNavItem[];
}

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
    /** Called to close the mobile drawer. */
    onClose?: () => void;
    /** Desktop collapse state (hides the sidebar off-canvas). */
    collapsed?: boolean;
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
    /** sessionStorage key for persisting nav scroll position across navigations. */
    scrollStorageKey?: string;
    /** Fixed application rail or an in-flow shell owned by the host layout. */
    layout?: "fixed" | "inline";
    /** Replaces the built-in logo row while retaining the Sidebar shell. */
    header?: ReactNode;
    /** Replaces generated sections with custom dynamic Sidebar content. */
    children?: ReactNode;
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
    onToggleCollapse,
    onNavigate,
    footer,
    footerItems,
    closeLabel = "Close",
    loading = false,
    scrollStorageKey = "yunui-sidebar-scroll",
    layout = "fixed",
    header,
    children,
    className,
    role = "navigation",
    ariaLabel = "Main navigation",
}: SidebarProps) {
    const { Link, Image } = useYunUI();
    const navRef = useRef<HTMLElement>(null);
    // One selection pill slides between items (the nav and the footer list each carry one).
    const navPill = useSlidingPill<HTMLDivElement, HTMLSpanElement>(".nav-item.active", [currentPath, loading]);
    const footerPill = useSlidingPill<HTMLDivElement, HTMLSpanElement>(".nav-item.active", [currentPath, loading]);
    // A navigation sidebar is one <nav> landmark (no aside+role, no nested nav).
    const Outer = (role === "navigation" ? "nav" : "aside") as "aside";
    const Inner = (role === "navigation" ? "div" : "nav") as "nav";

    const renderItem = (item: SidebarNavItem) => {
        const active = strongestMatch >= 0 && matchStrength(item, currentPath, homeHref) === strongestMatch;
        const Icon = item.icon;
        const content = (
            <>
                <NavStateIndicator active={active} />
                {Icon && <Icon size={14} aria-hidden className="shrink-0" />}
                <span className="flex-1 min-w-0 truncate" title={item.label}>{item.label}</span>
            </>
        );
        const itemClass = cn("nav-item", active && "active");
        const current = active ? ("page" as const) : undefined;
        return onNavigate ? (
            <a
                key={item.href}
                href={item.href}
                aria-current={current}
                onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.href);
                    onClose?.();
                }}
                className={itemClass}
            >
                {content}
            </a>
        ) : (
            <Link key={item.href} href={item.href} aria-current={current} onClick={() => onClose?.()} className={itemClass}>
                {content}
            </Link>
        );
    };

    // The open drawer is the top layer: Escape closes it, unless something above it has taken the key.
    useEffect(() => {
        if (!isOpen || !onClose || layout !== "fixed") return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape" || e.defaultPrevented) return;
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
                    section.items.reduce((inner, item) => Math.max(inner, matchStrength(item, currentPath, homeHref)), best),
                (footerItems ?? []).reduce((best, item) => Math.max(best, matchStrength(item, currentPath, homeHref)), -1),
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
        <>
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
                    "min-w-64 w-64 bg-(--bg-window) border-r border-hairline flex flex-col",
                    layout === "fixed"
                        ? "fixed inset-y-0 left-0 z-50 h-dvh transition-[translate,visibility] duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none"
                        : "relative z-0 h-full min-w-0 w-full",
                    layout === "fixed" && (
                        isOpen
                            ? "translate-x-0"
                            // off canvas is also out of the tab order
                            : collapsed
                                ? "-translate-x-full invisible"
                                : "-translate-x-full max-lg:invisible lg:translate-x-0"
                    ),
                    className,
                )}
            >
                {/* Logo */}
                {header !== undefined ? header : <div className="shrink-0 p-3">
                    <div className="flex items-center gap-1">
                        {/* --row-x: the logo starts where the rows' icons do */}
                        <Link href={homeHref} className="flex min-h-11 flex-1 min-w-0 items-center gap-2 rounded-xl pl-(--row-x) pr-(--row-x) hover:bg-hover transition-colors duration-(--dur-base) focus-ring-inset">
                            <Image src={logoSrc} alt="" width={28} height={28} className="shrink-0" />
                            <span className="truncate text-base font-semibold" title={appName}>{appName}</span>
                        </Link>
                        {onToggleCollapse && (
                            <IconAction label={closeLabel} size="lg" onClick={onToggleCollapse} className="max-lg:hidden">
                                <PanelLeftClose />
                            </IconAction>
                        )}
                        {onClose && (
                            <IconAction label={closeLabel} size="lg" onClick={onClose} className="lg:hidden">
                                <X />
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
                    className="relative flex-1 overflow-y-auto py-3 px-3"
                >
                    <span ref={navPill.pillRef} aria-hidden="true" className="yunui-slider-pill is-nav-bg" data-ready="false" />
                    {loading ? (
                        <div className="space-y-2">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="skeleton h-9 rounded-xl" />
                            ))}
                        </div>
                    ) : (
                    sections.map((section, i) => (
                        <div key={i} className={cn("flex flex-col gap-0.5", i > 0 && "mt-2")}>
                            {/* the heading starts where the rows' text does */}
                            {section.title && <div className="nav-section pl-(--row-x)! pt-2! pb-1!">{section.title}</div>}
                            {section.items.map(renderItem)}
                        </div>
                    )))}
                </Inner>}

                {/* Footer slot */}
                {footerItems && footerItems.length > 0 && !loading && children == null && (
                    <div ref={footerPill.containerRef} className="relative flex shrink-0 flex-col gap-0.5 px-3 pb-1">
                        <span ref={footerPill.pillRef} aria-hidden="true" className="yunui-slider-pill is-nav-bg" data-ready="false" />
                        {footerItems.map(renderItem)}
                    </div>
                )}
                {footer && <div className="p-3 shrink-0">{footer}</div>}
            </Outer>
        </>
    );
}
