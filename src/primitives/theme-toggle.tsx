"use client"

import * as React from "react"
import { Moon, Sun, Monitor, Droplet } from "lucide-react"
import { useTheme } from "next-themes"
import { useYunUI } from "../adapters/context"
import { FloatingPanel } from "../lib/floating-panel"
import { useDismissOnOutside } from "../lib/hooks";
import { cn } from "../lib/cn";
import { IconAction, panelClass } from "./parts";

interface ThemeToggleProps {
    /** Visual variant: `icon` (default, icon-only) or `pill`. */
    variant?: "icon" | "pill";
    /** Dropdown alignment: `left` or `right` (default). */
    align?: "left" | "right";
    /** Additional className */
    className?: string;
}

/** Theme switcher dropdown (light / dark / true-black / system) backed by next-themes. */
export function ThemeToggle({ variant = "icon", align = "right", className = "" }: ThemeToggleProps) {
    const { theme, setTheme } = useTheme()
    const t = useYunUI().useT("common.theme")
    const [mounted, setMounted] = React.useState(false)
    const [isOpen, setIsOpen] = React.useState(false)
    const containerRef = React.useRef<HTMLDivElement>(null)
    const triggerRef = React.useRef<HTMLButtonElement>(null)
    const panelRef = React.useRef<HTMLDivElement>(null)
    const insideRefs = React.useMemo(() => [panelRef], [])

    React.useEffect(() => {
        setMounted(true)
    }, [])

    // Escape is handled separately below (it also restores focus to the trigger).
    useDismissOnOutside(isOpen, () => setIsOpen(false), containerRef, { escape: false, extraRefs: insideRefs })

    // Focus moves into the menu, on the current theme, so the arrows work at once.
    React.useEffect(() => {
        if (!isOpen) return
        const timer = setTimeout(() => {
            const rows = panelRef.current
            rows?.querySelector<HTMLElement>('[aria-checked="true"], [role="menuitemradio"]')?.focus()
        }, 0)
        return () => clearTimeout(timer)
    }, [isOpen])

    const onMenuKey = (e: React.KeyboardEvent) => {
        const rows = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])
        const at = rows.indexOf(document.activeElement as HTMLElement)
        const to =
            e.key === "ArrowDown" ? at + 1 : e.key === "ArrowUp" ? at - 1 : e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : null
        if (e.key === "Tab") return setIsOpen(false)
        if (to === null || rows.length === 0) return
        e.preventDefault()
        rows[(to + rows.length) % rows.length].focus()
    }

    // Close on Escape + restore focus to the trigger. Document-level (not a
    // container onKeyDown): WebKit/Safari on macOS doesn't focus a <button> on
    // click, so focus wouldn't be inside the container to bubble an Escape from.
    React.useEffect(() => {
        if (!isOpen) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setIsOpen(false)
                triggerRef.current?.focus()
            }
        }
        document.addEventListener("keydown", onKey)
        return () => document.removeEventListener("keydown", onKey)
    }, [isOpen])

    const themes = [
        { value: "light", label: t("light"), icon: <Sun size={14} /> },
        { value: "dark", label: t("zincDark"), icon: <Moon size={14} /> },
        { value: "true-black", label: t("trueBlack"), icon: <Droplet size={14} fill="currentColor" /> },
        { value: "system", label: t("system"), icon: <Monitor size={14} /> },
    ]

    if (!mounted) {
        return (
            <div className={className}>
                {variant === "pill" ? (
                    /* Must match the mounted trigger's footprint (h-9, px-3 + one
                       14px icon ≈ w-10) — a wider skeleton reads as a stray blank
                       pill strip before hydration. */
                    <div className="h-9 w-10 rounded-full bg-muted border border-hairline" />
                ) : (
                    <div className="size-9" />
                )}
            </div>
        )
    }

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            {/* Trigger */}
            {variant === "pill" ? (
                <button
                    ref={triggerRef}
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-1.5 h-9 px-3 rounded-full text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) bg-muted hover:bg-selected border border-hairline text-soft hover:text-foreground focus-ring"
                    aria-label={t("toggle")}
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                >
                    {/* Stack both icons in one 14px slot. With the Sun in-flow and
                        the Moon absolutely positioned against the button, dark mode
                        showed the Moon off-center next to the invisible Sun's empty
                        layout slot — a lopsided pill with a blank stretch. */}
                    <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                        <Sun size={14} className="rotate-0 scale-100 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) dark:-rotate-90 dark:scale-0" />
                        <Moon size={14} className="absolute inset-0 rotate-90 scale-0 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) dark:rotate-0 dark:scale-100" />
                    </span>
                </button>
            ) : (
                <IconAction
                    ref={triggerRef}
                    size="lg"
                    label={t("toggle")}
                    onClick={() => setIsOpen(!isOpen)}
                    className="relative"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                >
                    <Sun className="absolute rotate-0 scale-100 transition-[rotate,scale] duration-(--dur-fast) ease-(--ease-standard) dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute rotate-90 scale-0 transition-[rotate,scale] duration-(--dur-fast) ease-(--ease-standard) dark:rotate-0 dark:scale-100" />
                </IconAction>
            )}

            {/* Dropdown */}
            {isOpen && (
                <FloatingPanel
                    ref={panelRef}
                    anchorRef={containerRef}
                    align={align === "left" ? "start" : "end"}
                    className={cn(panelClass, "flex flex-col motion-pop")}
                >
                    <div role="menu" aria-label={t("toggle")} onKeyDown={onMenuKey} className="min-h-0 min-w-36 flex-1 overflow-y-auto p-1">
                        {themes.map((themeItem) => (
                            <button
                                key={themeItem.value}
                                type="button"
                                role="menuitemradio"
                                aria-checked={theme === themeItem.value}
                                tabIndex={-1}
                                // rows touch each other: the phone's enlarged target would only make the menu scroll
                                data-no-tap-target=""
                                onClick={() => {
                                    setTheme(themeItem.value)
                                    setIsOpen(false)
                                    triggerRef.current?.focus()
                                }}
                                className={cn("dropdown-item min-h-8 w-full text-left [&_svg]:shrink-0", theme === themeItem.value && "active")}
                            >
                                {themeItem.icon}
                                <span className="flex-1">{themeItem.label}</span>
                            </button>
                        ))}
                    </div>
                </FloatingPanel>
            )}
        </div>
    )
}
