"use client";

import { Globe } from "lucide-react";
import { useId } from "react";
import { FloatingPanel } from "../lib/floating-panel";
import { useMenu } from "../lib/use-menu";
import { cn } from "../lib/cn";
import { Chevron, fieldTriggerClass, panelClass } from "../primitives/parts";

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
    /** `icon` is a globe, `pill` a capsule with the name, `field` a form field as wide and tall as a Picker beside it. */
    variant?: "icon" | "pill" | "field";
    /** Height of the `field`: 36 or 28px, as a Picker's. @defaultValue "md" */
    size?: "sm" | "md";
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
    size = "md",
}: LanguageSwitcherProps) {
    const { open: isOpen, setOpen: setIsOpen, close, rootRef: containerRef, triggerRef, panelRef } = useMenu();
    const panelId = `${useId()}-language-options`;

    const handleLocaleChange = (newLocale: string) => {
        if (pending) return;
        close();
        if (newLocale === currentLocale) return;
        onChange(newLocale);
    };

    const currentLabel = locales.find((l) => l.value === currentLocale)?.label ?? currentLocale;

    return (
        // inline-flex so the root shrink-wraps the trigger; a block root filled the row and made the
        // right-0 dropdown anchor to the row's far edge instead of the trigger.
        <div ref={containerRef} className={cn("relative", variant === "field" ? "flex w-full" : "inline-flex", className)}>
            {/* Trigger */}
            {variant === "field" ? (
                <button
                    ref={triggerRef}
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className={cn(fieldTriggerClass(size, "field", isOpen), "focus-ring disabled:pointer-events-none disabled:opacity-50")}
                    disabled={pending}
                    aria-label={`${label}: ${currentLabel}`}
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? panelId : undefined}
                >
                    <span className="min-w-0 flex-1 truncate font-medium">{currentLabel}</span>
                    <Chevron open={isOpen} />
                </button>
            ) : variant === "pill" ? (
                <button
                    ref={triggerRef}
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-full text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) bg-muted hover:bg-selected text-soft hover:text-foreground disabled:opacity-50 focus-ring"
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
                    align={variant === "field" || align === "left" ? "start" : "end"}
                    matchWidth={variant === "field"}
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
