"use client";

import type { ReactNode } from "react";
import { useSlidingPill } from "../lib/use-sliding-pill";
import { useYunUI } from "../adapters/context";

export interface NavTab {
    /** Unique key; matched against `activeKey` to mark the active tab. */
    key: string;
    /** Tab label content. */
    label: ReactNode;
    /** When set, the tab renders as a route Link instead of a button. */
    href?: string;
}

interface NavTabsProps {
    /** The tabs to render. */
    tabs: NavTab[];
    /** Key of the currently active tab. */
    activeKey: string;
    /** Called for button-mode (in-page) tabs. Ignored when tabs use `href`. */
    onChange?: (key: string) => void;
    className?: string;
    /** Accessible label for the tab `<nav>`. */
    ariaLabel?: string;
}

/**
 * The canonical horizontal tab bar. Each tab owns its indicator (the `.nav-tab`
 * `::after`), which slides in + fades + grows exactly like the sidebar's
 * per-item active bar, just rotated to the bottom edge and sitting inside the
 * tab's floating hover box. Hovering raises that soft rounded box (懸浮框).
 *
 * `NavTabs` is a controlled nav bar (active key + onChange) — use it for page/
 * section navigation. For tab panels that show/hide content, use `Tabs` (Radix,
 * with `TabsList`/`TabsTrigger`/`TabsContent`).
 */
export function NavTabs({ tabs, activeKey, onChange, className = "", ariaLabel }: NavTabsProps) {
    const { Link } = useYunUI();
    const { containerRef, pillRef } = useSlidingPill<HTMLElement, HTMLSpanElement>(".nav-tab.active", [activeKey, tabs.length]);
    return (
        <div className={className}>
            <nav ref={containerRef} className="yunui-nav-tabs-slide relative flex items-center gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={ariaLabel}>
                <span ref={pillRef} aria-hidden="true" className="yunui-slider-pill is-nav-underline" data-ready="false" />
                {tabs.map((tab) => {
                    const active = tab.key === activeKey;
                    // 36px like Tabs. No touch ::after: it would take over the one that draws the tab's bar.
                    const cls = `nav-tab h-9 shrink-0 rounded-full ${active ? "active" : ""}`;
                    return tab.href ? (
                        <Link key={tab.key} href={tab.href} className={cls} data-no-tap-target="" aria-current={active ? "page" : undefined}>
                            {tab.label}
                        </Link>
                    ) : (
                        <button
                            key={tab.key}
                            type="button"
                            data-no-tap-target=""
                            onClick={() => onChange?.(tab.key)}
                            className={cls}
                            aria-current={active ? "true" : undefined}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
