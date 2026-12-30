"use client";

import type { ElementType, ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "../lib/cn";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../primitives";
import { NavStateIndicator } from "./nav-state-indicator";
import { useSlidingPill } from "../lib/use-sliding-pill";
import { IconAction, rowHeadingClass } from "../primitives/parts";

export interface SettingsNavItem {
    key: string;
    label: ReactNode;
    icon?: ElementType;
}

export interface SettingsNavGroup {
    key: string;
    label?: ReactNode;
    items: SettingsNavItem[];
}

export interface SettingsShellProps {
    /** Dialog/page heading. Pass the host's accessible title primitive here. */
    header: ReactNode;
    groups: SettingsNavGroup[];
    value: string;
    onValueChange: (key: string) => void;
    children: ReactNode;
    navigationLabel?: string;
    /**
     * Draws a close button. In a `Dialog`, hide the dialog's own so there is one.
     */
    onClose?: () => void;
    /**
     * `"heading"`: beside the heading of the navigation. `"corner"`: in the top right corner of the whole, over the
     * content, where a window has it. On a phone both are the corner.
     * @defaultValue "heading"
     */
    closePosition?: "heading" | "corner";
    /**
     * From which window width the navigation stands beside the content; below it, it is the picker of a phone. Raise it
     * in an app with a sidebar of its own, which leaves the page less room than the window has.
     * @defaultValue "sm"
     */
    sidebarFrom?: "sm" | "md" | "lg" | "xl";
    /** Name of the close button. @defaultValue "Close" */
    closeLabel?: string;
    /** Stands under the navigation (version, sign out); at the foot of the screen on a phone. */
    footer?: ReactNode;
    className?: string;
    sidebarClassName?: string;
    contentClassName?: string;
}

/** Written out: Tailwind reads classes, it does not run them. */
const WIDE = {
    sm: { show: "hidden sm:flex", hide: "sm:hidden" },
    md: { show: "hidden md:flex", hide: "md:hidden" },
    lg: { show: "hidden lg:flex", hide: "lg:hidden" },
    xl: { show: "hidden xl:flex", hide: "xl:hidden" },
} as const;

/**
 * Canonical settings layout: grouped desktop navigation, compact mobile
 * navigation and one scroll-safe content lane. The host owns the active panel
 * and dialog lifecycle; YunUI owns all navigation spacing and active states.
 */
export function SettingsShell({
    header,
    groups,
    value,
    onValueChange,
    children,
    navigationLabel = "Settings",
    onClose,
    closePosition = "heading",
    closeLabel = "Close",
    sidebarFrom = "sm",
    footer,
    className,
    sidebarClassName,
    contentClassName,
}: SettingsShellProps) {
    const items = groups.flatMap((group) => group.items);
    const activeItem = items.find((item) => item.key === value);
    const ActiveIcon = activeItem?.icon;
    const pill = useSlidingPill<HTMLElement, HTMLSpanElement>(".nav-item.active", [value]);
    const close = onClose && (
        <IconAction label={closeLabel} size="md" onClick={onClose} className="-my-1">
            <X aria-hidden />
        </IconAction>
    );
    const wide = WIDE[sidebarFrom];
    const corner = closePosition === "corner";
    return (
        <div className={cn("relative flex h-full min-h-0", className)}>
            <aside
                className={cn(
                    "w-56 shrink-0 flex-col bg-muted-soft",
                    wide.show,
                    sidebarClassName,
                )}
            >
                {/* the list's 12px and --row-x: the heading starts where the rows' text does */}
                {/* the close button stays in the corner, level with the title, however tall the head is (a search field under it) */}
                <div className={cn("flex shrink-0 items-start justify-between gap-2 pb-2 pl-6.5 pt-4", close && !corner ? "pr-3" : "pr-4")}>
                    <div className="min-w-0 flex-1">{header}</div>
                    {!corner && close}
                </div>
                <nav
                    ref={pill.containerRef}
                    aria-label={navigationLabel}
                    className="yunui-soft-edges relative min-h-0 flex-1 [overflow-y:var(--yunui-scroll,auto)] pb-4 pl-3 pr-[calc(0.75rem-var(--yunui-scrollbar,0px))] pt-1 [scrollbar-gutter:stable]"
                >
                    <span ref={pill.pillRef} aria-hidden="true" className="yunui-slider-pill is-nav-bg" data-ready="false" />
                    {groups.map((group, groupIndex) => (
                        <section
                            key={group.key}
                            aria-label={typeof group.label === "string" ? group.label : undefined}
                            className={cn(groupIndex > 0 && "mt-2")}
                        >
                            {group.label ? (
                                <div className="nav-section pl-(--row-x)! pt-2! pb-1!">
                                    {group.label}
                                </div>
                            ) : null}
                            <div className="flex flex-col gap-0.5">
                                {group.items.map((item) => {
                                    const Icon = item.icon;
                                    const active = item.key === value;
                                    return (
                                        <button
                                            key={item.key}
                                            type="button"
                                            className={cn(
                                                "nav-item w-full text-left",
                                                active && "active",
                                            )}
                                            aria-current={active ? "page" : undefined}
                                            onClick={() => onValueChange(item.key)}
                                        >
                                            <NavStateIndicator active={active} />
                                            {Icon ? <Icon aria-hidden size={14} className="shrink-0" /> : null}
                                            <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </nav>
                {footer != null && <div className="shrink-0 px-3 py-3">{footer}</div>}
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                {/* its own ground: the content may scroll under it */}
                {corner && onClose && (
                    <div className={cn("absolute right-3 top-3 z-10", wide.show)}>
                        <IconAction label={closeLabel} size="md" onClick={onClose} className="bg-muted">
                            <X aria-hidden />
                        </IconAction>
                    </div>
                )}
                <div className={cn("shrink-0 px-4 pb-3 pt-4", wide.hide)}>
                    {/* floated: the title's line goes round it, and a search field under the title has the whole width */}
                    <div className="mb-3 flow-root">
                        {close && <div className="float-end ml-2">{close}</div>}
                        {header}
                    </div>
                    <Select value={value} onValueChange={onValueChange}>
                        <SelectTrigger aria-label={navigationLabel} className="h-9">
                            <span className="flex min-w-0 items-center gap-2">
                                {ActiveIcon ? <ActiveIcon aria-hidden size={14} className="shrink-0 text-muted-foreground" /> : null}
                                <SelectValue />
                            </span>
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                            {groups.map((group) => (
                                <div key={group.key}>
                                    {group.label ? (
                                        <div className={rowHeadingClass}>
                                            {group.label}
                                        </div>
                                    ) : null}
                                    {group.items.map((item) => (
                                        <SelectItem key={item.key} value={item.key}>
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </div>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className={cn("min-h-0 flex-1 overflow-hidden", contentClassName)}>
                    {children}
                </div>
                {footer != null && <div className={cn("shrink-0 px-4 py-3", wide.hide)}>{footer}</div>}
            </div>
        </div>
    );
}
