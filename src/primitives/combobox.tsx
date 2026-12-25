"use client";

import { isComposingKey } from "../lib/composing";
import { useState, useRef, useEffect, useId, useMemo, type ReactNode } from "react";
import { X, Plus } from "lucide-react";
import { cn } from "../lib/cn";
import { Chevron, fieldClass, IconAction, panelClass } from "./parts";
import { PickerRow } from "./picker";
import { useYunUI } from "../adapters/context";
import { FloatingPanel } from "../lib/floating-panel";
import { useDismissOnOutside } from "../lib/hooks";

export interface ComboboxOption {
    /** The value reported to `onChange` when selected. */
    value: string;
    /** Display text for the option. */
    label: string;
    /** Optional secondary text for the option. */
    description?: string;
    /**
     * Optional resolved icon URL for the option. The host app resolves this
     * (e.g. from a provider id) before passing options in — YunUI stays
     * domain-agnostic.
     */
    iconUrl?: string | null;
}

interface ComboboxProps {
    /** The selectable options. */
    options: ComboboxOption[];
    /** Currently selected value (controlled). */
    value: string;
    /** Called with the chosen (or newly created) value. */
    onChange: (value: string) => void;
    /** Placeholder for the input (falls back to i18n default). */
    placeholder?: string;
    /** Accessible names for the clear / toggle affordances. The library ships no
     *  copy of its own; the English defaults only keep it usable untranslated. */
    labels?: { clear?: string; toggle?: string };
    className?: string;
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    /** Show a clear (×) action for the current value. @defaultValue true */
    clearable?: boolean;
    /** Allow entering a value not in `options` (creatable). @defaultValue true */
    allowCustom?: boolean;
    /** Label template for the "create new" row; `{value}` is replaced with the typed text. */
    creatableText?: string;
    /** When set, the "create new" row only appears for inputs passing this test. */
    creatableFilter?: (input: string) => boolean;
    /** Glyph shown on the "create new" row (default `+`). */
    creatableIcon?: ReactNode;
}

/** Searchable, optionally creatable combobox — type to filter, Enter to pick or create.
 *  The field itself is typed in; `Picker` is the control for everything else, and draws these rows. */
export function Combobox({
    options,
    value,
    onChange,
    placeholder,
    labels,
    className = "",
    disabled = false,
    clearable = true,
    allowCustom = true,
    creatableText,
    creatableFilter,
    creatableIcon,
}: ComboboxProps) {
    const { Image, useT } = useYunUI();
    const t = useT("common.combobox");
    const resolvedPlaceholder = placeholder || t("placeholder");
    const resolvedCreatableText = creatableText || t("creatableText", { value: "" });
    const [isOpen, setIsOpen] = useState(false);
    const [inputValue, setInputValue] = useState(value || "");
    const [highlighted, setHighlighted] = useState(-1);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const insideRefs = useMemo(() => [panelRef], []);
    const listboxId = useId();
    const optionId = (i: number) => `${listboxId}-opt-${i}`;
    const selectedOption = options.find(o => o.value === value);
    const selectedDisplayValue = selectedOption?.label || value || "";

    // 當 value 從外部變化時更新輸入值
    useEffect(() => {
        setInputValue(selectedDisplayValue);
    }, [selectedDisplayValue]);

    // Escape is handled separately below (it is used up there),
    // so this only takes the outside-press half.
    useDismissOnOutside(
        isOpen,
        () => {
            setIsOpen(false);
            setInputValue(selectedDisplayValue);
        },
        containerRef,
        { escape: false, extraRefs: insideRefs },
    );

    // On window (before a dialog's own listener on the document), not the input: a press on the list's edge or scrollbar takes focus off the input. The press
    // is used up here, so it closes the list only and not the surface the field sits on.
    useEffect(() => {
        if (!isOpen) return;
        const onEscape = (e: globalThis.KeyboardEvent) => {
            if (e.key !== "Escape" || isComposingKey(e)) return;
            e.preventDefault();
            e.stopPropagation();
            setIsOpen(false);
            setInputValue(selectedDisplayValue);
        };
        window.addEventListener("keydown", onEscape, true);
        return () => window.removeEventListener("keydown", onEscape, true);
    }, [isOpen, selectedDisplayValue]);

    // Reset the keyboard highlight when the list changes or the panel closes —
    // start at "no highlight" (-1) so the ring only appears after an arrow press.
    useEffect(() => {
        setHighlighted(-1);
    }, [inputValue, isOpen]);

    // 過濾選項
    // Opening shows every option: the committed label is not a search until it is changed.
    const searching = !!inputValue && inputValue !== selectedDisplayValue;
    const filteredOptions = searching
        ? options.filter(o =>
            o.label.toLowerCase().includes(inputValue.toLowerCase()) ||
            o.value.toLowerCase().includes(inputValue.toLowerCase())
        )
        : options;

    // 檢查是否可以創建新選項
    const canCreateNew = allowCustom && !!inputValue &&
        !options.some(o =>
            o.value.toLowerCase() === inputValue.toLowerCase() ||
            o.label.toLowerCase() === inputValue.toLowerCase()
        ) &&
        (!creatableFilter || creatableFilter(inputValue));

    const handleSelect = (selectedValue: string) => {
        const option = options.find(o => o.value === selectedValue);
        setInputValue(option?.label || selectedValue);
        onChange(selectedValue);
        setIsOpen(false);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
        setIsOpen(true);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (isComposingKey(e)) return;
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                if (!isOpen) return setIsOpen(true);
                setHighlighted((h) => Math.min(h + 1, filteredOptions.length - 1));
                break;
            case "ArrowUp":
                e.preventDefault();
                if (!isOpen) return setIsOpen(true);
                setHighlighted((h) => Math.max(h - 1, 0));
                break;
            case "Home":
                if (isOpen) { e.preventDefault(); setHighlighted(0); }
                break;
            case "End":
                if (isOpen) { e.preventDefault(); setHighlighted(filteredOptions.length - 1); }
                break;
            case "Enter":
                e.preventDefault();
                if (isOpen && highlighted >= 0 && filteredOptions[highlighted]) {
                    handleSelect(filteredOptions[highlighted].value);
                } else if (canCreateNew) {
                    handleSelect(inputValue);
                } else if (filteredOptions.length > 0) {
                    handleSelect(filteredOptions[0].value);
                }
                break;
        }
    };

    const clearValue = () => {
        onChange("");
        setInputValue("");
        inputRef.current?.focus();
    };

    // Only show the committed selection's icon while its label is displayed.
    // Keeping that icon during free-text filtering falsely associates the typed
    // query (and its matching options) with the previously selected item.
    const selectedIconPath = inputValue === selectedDisplayValue
        ? selectedOption?.iconUrl ?? null
        : null;

    const icon = (src: string) => <Image src={src} alt="" aria-hidden="true" width={16} height={16} className="rounded object-cover" unoptimized />;

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            <div className="relative">
                {selectedIconPath && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">{icon(selectedIconPath)}</span>}
                <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onFocus={() => !disabled && setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    placeholder={resolvedPlaceholder}
                    aria-label={resolvedPlaceholder}
                    role="combobox"
                    aria-expanded={isOpen}
                    aria-controls={listboxId}
                    aria-autocomplete="list"
                    aria-activedescendant={isOpen && highlighted >= 0 ? optionId(highlighted) : undefined}
                    disabled={disabled}
                    className={cn(fieldClass(), "truncate", selectedIconPath && "pl-10", clearable && inputValue && !disabled ? "pr-14" : "pr-8")}
                />
                {/* Clear button */}
                {clearable && inputValue && !disabled && (
                    <IconAction label={labels?.clear ?? "Clear"} onClick={clearValue} className="absolute right-8 top-1/2 -translate-y-1/2">
                        <X aria-hidden />
                    </IconAction>
                )}
                {/* Dropdown arrow */}
                <IconAction label={labels?.toggle ?? "Toggle options"} disabled={disabled} onClick={() => {
                        if (disabled) return;
                        if (isOpen) setInputValue(selectedDisplayValue);
                        setIsOpen(!isOpen);
                    }} className="absolute right-1.5 top-1/2 -translate-y-1/2">
                    <Chevron open={isOpen} />
                </IconAction>
            </div>

            {/* Dropdown */}
            {isOpen && !disabled && (
                <FloatingPanel
                    ref={panelRef}
                    anchorRef={containerRef}
                    matchWidth
                    className={cn(panelClass, "flex flex-col motion-pop")}
                >
                    <div className="max-h-64 min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]" role="listbox" id={listboxId}>
                        {filteredOptions.map((option, i) => (
                            <PickerRow
                                key={option.value}
                                domId={optionId(i)}
                                option={{ value: option.value, label: option.label, description: option.description, icon: option.iconUrl ? icon(option.iconUrl) : undefined }}
                                selected={option.value === value}
                                active={i === highlighted}
                                onSelect={() => handleSelect(option.value)}
                            />
                        ))}
                        {canCreateNew && (
                            <PickerRow
                                option={{ value: inputValue, label: resolvedCreatableText.replace("{value}", inputValue), icon: creatableIcon ?? <Plus size={14} aria-hidden /> }}
                                onSelect={() => handleSelect(inputValue)}
                            />
                        )}
                        {filteredOptions.length === 0 && !canCreateNew && (
                            <div role="option" aria-disabled="true" aria-selected="false" className="px-3 py-6 text-center text-ui text-muted-foreground">{t("noResults")}</div>
                        )}
                    </div>
                </FloatingPanel>
            )}
        </div>
    );
}
