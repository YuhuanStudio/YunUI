"use client";

import { Globe } from "lucide-react";
import { useState, useRef, useEffect, useId, useMemo } from "react";
import { FloatingPanel } from "../lib/floating-panel";
import { useDismissOnOutside } from "../lib/hooks";
import { cn } from "../lib/cn";
import { panelClass } from "../primitives/parts";

export interface LanguageOption {
    /** Locale code (e.g. "en", "zh-TW"). */
    value: string;
    /** Display name for the locale. */
    label: string;
}

interface LanguageSwitcherProps {
    /** Available languages. The host app supplies these. */
    locales: LanguageOption[];
    /** Currently active locale value. */
    currentLocale: string;
    /** Called when the user picks a different locale. Host owns cookie/reload. */
    onChange: (locale: string) => void;
    /** Visual variant */
    variant?: "icon" | "pill";
    /** Dropdown alignment */
    align?: "left" | "right";
    /** Accessible label for the trigger. */
    label?: string;
    /** Disables the control while a change is in flight. */
    pending?: boolean;
    /** Additional className */
    className?: string;
}

/** Locale picker dropdown; the host owns the actual locale change (cookie/reload). */
export function LanguageSwitcher({
    locales,
    currentLocale,
    onChange,
    variant = "icon",
    align = "right",
    label = "Language",
    pending = false,
    className = "",
}: LanguageSwitcherProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const id = useId();
    const panelId = `${id}-language-options`;
    const insideRefs = useMemo(() => [panelRef], []);

    // Escape is handled separately below (it also restores focus to the trigger).
    useDismissOnOutside(isOpen, () => setIsOpen(false), containerRef, { escape: false, extraRefs: insideRefs });

    // Close on Escape + restore focus to the trigger. A document-level listener
    // (not a container onKeyDown) because WebKit/Safari on macOS doesn't focus a
    // <button> on click, so focus wouldn't be inside the container to bubble from.
    // On window, capturing: a dialog around it listens on the document, and would close first.
    useEffect(() => {
        if (!isOpen) return;
        const options = () => Array.from(panelRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
        const frame = requestAnimationFrame(() => {
            const all = options();
            (all.find((option) => option.getAttribute("aria-pressed") === "true") ?? all[0])?.focus();
        });
        const onKey = (e: KeyboardEvent) => {
            const all = options();
            const at = all.indexOf(document.activeElement as HTMLButtonElement);
            const next = e.key === "ArrowDown" ? (at + 1) % all.length
                : e.key === "ArrowUp" ? (at <= 0 ? all.length : at) - 1
                    : e.key === "Home" ? 0
                        : e.key === "End" ? all.length - 1
                            : undefined;
            if (at >= 0 && next !== undefined) {
                e.preventDefault();
                e.stopPropagation();
                all[next]?.focus();
                return;
            }
            // The panel is portalled: from the trigger, Tab goes on to what follows it.
            if (e.key === "Tab" && at >= 0) {
                triggerRef.current?.focus();
                setIsOpen(false);
                return;
            }
            if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                setIsOpen(false);
                triggerRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKey, true);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("keydown", onKey, true);
        };
    }, [isOpen]);

    const handleLocaleChange = (newLocale: string) => {
        if (pending) return;
        triggerRef.current?.focus();
        setIsOpen(false);
        if (newLocale === currentLocale) return;
        onChange(newLocale);
    };

    const currentLabel = locales.find((l) => l.value === currentLocale)?.label ?? currentLocale;

    return (
        // inline-flex so the root shrink-wraps the trigger; a block root filled the row and made the
        // right-0 dropdown anchor to the row's far edge instead of the trigger.
        <div ref={containerRef} className={`relative inline-flex ${className}`}>
            {/* Trigger */}
            {variant === "pill" ? (
                <button
                    ref={triggerRef}
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-full text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) bg-muted hover:bg-selected border border-hairline text-soft hover:text-foreground disabled:opacity-50 focus-ring"
                    disabled={pending}
                    aria-label={`${label}: ${currentLabel}`}
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? panelId : undefined}
                >
                    <Globe size={14} className="shrink-0" />
                    <span className="whitespace-nowrap">{currentLabel}</span>
                </button>
            ) : (
                <button
                    ref={triggerRef}
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-hover transition-colors disabled:opacity-50 focus-ring"
                    disabled={pending}
                    aria-label={`${label}: ${currentLabel}`}
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? panelId : undefined}
                >
                    <Globe className="size-4" />
                </button>
            )}

            {/* Dropdown */}
            {isOpen && (
                <FloatingPanel
                    ref={panelRef}
                    anchorRef={containerRef}
                    align={align === "left" ? "start" : "end"}
                    id={panelId}
                    role="group"
                    aria-label={label}
                    aria-busy={pending || undefined}
                    className={cn(panelClass, "flex min-w-36 flex-col motion-pop")}
                >
                    <div className="p-1 flex-1 min-h-0 overflow-y-auto">
                        {locales.map((lang) => (
                            <button
                                key={lang.value}
                                type="button"
                                disabled={pending}
                                aria-pressed={currentLocale === lang.value}
                                onClick={() => handleLocaleChange(lang.value)}
                                className={cn("dropdown-item w-full text-left disabled:opacity-50", currentLocale === lang.value && "active")}
                            >
                                <span className="min-w-0 flex-1 truncate">{lang.label}</span>
                            </button>
                        ))}
                    </div>
                </FloatingPanel>
            )}
        </div>
    );
}

export default LanguageSwitcher;
