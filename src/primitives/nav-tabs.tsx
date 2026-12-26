"use client";

import { useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { useSlidingPill } from "../lib/use-sliding-pill";
import { useTabRow } from "../lib/use-tab-row";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { useYunUI } from "../adapters/context";
import { afterClose } from "../lib/after-close";

export interface NavTab {
    /** Unique key; matched against `activeKey` to mark the active tab. */
    key: string;
    /** Tab label content. */
    label: ReactNode;
    /** When set, the tab renders as a route Link instead of a button. */
    href?: string;
    /** With `onClose`, `false` keeps this tab: no close button. @defaultValue true */
    closable?: boolean;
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
    /**
     * Makes the tabs closable: a button on each, Delete or Backspace on a focused one, and the middle button of the
     * mouse. The host removes the tab. `next` is the neighbour to show if the closed tab was the active one; in button
     * mode `onChange(next)` is called for that, after `onClose`. Return `false`, or a promise of `false`, to keep the
     * tab ("save first?"): then nothing changes.
     */
    onClose?: (key: string, next: string | undefined) => void | boolean | Promise<boolean | void>;
    /** Name of a close button. @defaultValue "Close {tab}" */
    closeLabel?: (tab: string) => string;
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
export function NavTabs({ tabs, activeKey, onChange, className = "", ariaLabel, onClose, closeLabel }: NavTabsProps) {
    const { Link } = useYunUI();
    const { containerRef, pillRef } = useSlidingPill<HTMLElement, HTMLSpanElement>(".nav-tab.active", [activeKey, tabs.length]);
    useTabRow(containerRef, ".nav-tab", ".nav-tab.active", [activeKey, tabs.length]);
    /** A close that had the focus: where it goes once the tab is gone. */
    const after = useRef<{ key: string; next: string | undefined } | null>(null);
    /** Tabs whose `onClose` has not answered yet: they are not asked twice. */
    const asking = useRef(new Set<string>());
    const chosen = useRef(activeKey);
    chosen.current = activeKey;
    useIsomorphicLayoutEffect(() => {
        const pending = after.current;
        if (!pending || tabs.some((tab) => tab.key === pending.key)) return;
        after.current = null;
        const lost = !document.activeElement || document.activeElement === document.body;
        if (lost) Array.from(containerRef.current?.querySelectorAll<HTMLElement>("[data-tab-key]") ?? []).find((el) => el.dataset.tabKey === pending.next)?.focus();
    }, [tabs]);

    const close = (key: string) => {
        if (asking.current.has(key)) return;
        const at = tabs.findIndex((tab) => tab.key === key);
        // as a browser does: the one that moves into its place, else the one before
        const next = (tabs[at + 1] ?? tabs[at - 1])?.key;
        after.current = containerRef.current?.contains(document.activeElement) ? { key, next } : null;
        const href = tabs[at]?.href;
        asking.current.add(key);
        afterClose(
            onClose?.(key, next),
            () => {
                asking.current.delete(key);
                // still the chosen one: the host, or the user while it was asked, may have gone elsewhere
                if (chosen.current === key && next !== undefined && !href) onChange?.(next);
            },
            () => {
                asking.current.delete(key);
                after.current = null;
            },
        );
    };

    return (
        <div className={className}>
            <nav ref={containerRef} className="yunui-nav-tabs-slide relative flex items-center gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={ariaLabel}>
                <span ref={pillRef} aria-hidden="true" className={`yunui-slider-pill is-nav-underline ${onClose && tabs.some((tab) => tab.key === activeKey && tab.closable !== false) ? "is-closable" : ""}`} data-ready="false" />
                {tabs.flatMap((tab) => {
                    const active = tab.key === activeKey;
                    // 36px like Tabs. No touch ::after: it would take over the one that draws the tab's bar.
                    const closable = !!onClose && tab.closable !== false;
                    const cls = `nav-tab h-9 shrink-0 rounded-full ${closable ? "is-closable pe-8" : ""} ${active ? "active" : ""}`;
                    // the middle button closes, and must not open the link elsewhere or start the browser's auto-scroll
                    const keys = closable
                        ? {
                              "data-tab-key": tab.key,
                              "aria-keyshortcuts": "Delete",
                              onKeyDown: (event: KeyboardEvent) => {
                                  if (event.key !== "Delete" && event.key !== "Backspace") return;
                                  event.preventDefault();
                                  close(tab.key);
                              },
                              onMouseDown: (event: MouseEvent) => {
                                  if (event.button === 1) event.preventDefault();
                              },
                              onAuxClick: (event: MouseEvent) => {
                                  if (event.button !== 1) return;
                                  event.preventDefault();
                                  close(tab.key);
                              },
                          }
                        : { "data-tab-key": onClose ? tab.key : undefined };
                    const name = typeof tab.label === "string" ? tab.label : tab.key;
                    const item = tab.href ? (
                        <Link key={tab.key} href={tab.href} className={cls} data-no-tap-target="" aria-current={active ? "page" : undefined} {...keys}>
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
                            {...keys}
                        >
                            {tab.label}
                        </button>
                    );
                    if (!closable) return [item];
                    // beside the tab, never inside it, and drawn over its right end. No box around the two: the sliding
                    // bar measures a tab from the row.
                    return [
                        item,
                        <button
                            key={`${tab.key}:close`}
                            type="button"
                            aria-label={closeLabel?.(name) ?? `Close ${name}`}
                            data-no-tap-target=""
                            onClick={() => close(tab.key)}
                            className="relative z-10 -ms-[1.875rem] me-1.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-(--dur-fast) hit-area hover:bg-hover hover:text-foreground focus-ring"
                        >
                            <X aria-hidden className="size-3" />
                        </button>,
                    ];
                })}
            </nav>
        </div>
    );
}
