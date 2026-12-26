"use client";

import { isComposingKey } from "../lib/composing";
import { useState, useRef, useCallback, useEffect, useId, useLayoutEffect, useMemo, type ReactNode } from "react";
import { X, Plus } from "lucide-react";
import { useFieldControl } from "../lib/field-context";
import { cn } from "../lib/cn";
import { Chevron, fieldClass, IconAction, panelClass } from "./parts";
import { PickerRow, rowDomId } from "./picker";
import { useYunUI } from "../adapters/context";
import { FloatingPanel } from "../lib/floating-panel";
import { useDismissOnOutside, useLayerEscape } from "../lib/hooks";
import { canWindow, RowBlock, toBlocks, WINDOW_BLOCK } from "../lib/windowed-rows";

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

const ignore = () => {};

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
    // the placeholder is handed back as itself: a host's translator would otherwise fill it with nothing
    const resolvedCreatableText = creatableText || t("creatableText", { value: "{value}" });
    const [isOpen, setIsOpen] = useState(false);
    const [inputValue, setInputValue] = useState(value || "");
    const [highlighted, setHighlighted] = useState(-1);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const insideRefs = useMemo(() => [panelRef], []);
    const listboxId = useId();
    const listRef = useRef<HTMLDivElement>(null);
    const selectedOption = options.find(o => o.value === value);
    const selectedDisplayValue = selectedOption?.label || value || "";

    // 當 value 從外部變化時更新輸入值
    useEffect(() => {
        setInputValue(selectedDisplayValue);
    }, [selectedDisplayValue]);

    // Escape is handled separately below (it is used up there), so this only takes the outside-press half.
    useDismissOnOutside(
        isOpen,
        () => {
            setIsOpen(false);
            setInputValue(selectedDisplayValue);
        },
        containerRef,
        { escape: false, extraRefs: insideRefs },
    );

    // Heard on window, not the input: a press on the list's edge or scrollbar takes focus off the input.
    useLayerEscape(isOpen, () => {
        setIsOpen(false);
        setInputValue(selectedDisplayValue);
    });

    // Reset the keyboard highlight when the list changes or the panel closes —
    // start at "no highlight" (-1) so the ring only appears after an arrow press.
    useEffect(() => {
        setHighlighted(-1);
    }, [inputValue, isOpen]);

    // Opening shows every option: the committed label is not a search until it is changed.
    const filter = () => {
        if (!inputValue || inputValue === selectedDisplayValue) return options;
        const q = inputValue.toLowerCase();
        return options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q));
    };
    const mayCreate = () => {
        if (!allowCustom || !inputValue) return false;
        const q = inputValue.toLowerCase();
        return !options.some((o) => o.value.toLowerCase() === q || o.label.toLowerCase() === q) && (!creatableFilter || creatableFilter(inputValue));
    };
    // Shut, there is no list to work out.
    const shown = isOpen && !disabled;
    const filteredOptions = shown ? filter() : [];
    const canCreateNew = shown && mayCreate();

    const select = (selectedValue: string) => {
        const option = options.find(o => o.value === selectedValue);
        setInputValue(option?.label || selectedValue);
        onChange(selectedValue);
        setIsOpen(false);
    };
    // One function for the life of the field: with a new one per render no row could skip a redraw.
    const latest = useRef(select);
    useLayoutEffect(() => { latest.current = select; });
    const handleSelect = useCallback((selectedValue: string) => latest.current(selectedValue), []);

    const activeValue = filteredOptions[highlighted]?.value;
    useEffect(() => {
        if (activeValue === undefined) return;
        listRef.current?.querySelector(`[data-model-id="${CSS.escape(activeValue)}"]`)?.scrollIntoView?.({ block: "nearest" });
    }, [activeValue]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
        setIsOpen(true);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (isComposingKey(e) || !["ArrowDown", "ArrowUp", "Home", "End", "Enter"].includes(e.key)) return;
        // Enter also answers on a shut field (it takes the first match), so the list is worked out here.
        const matches = shown ? filteredOptions : filter();
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                if (!isOpen) return setIsOpen(true);
                setHighlighted((h) => Math.min(h + 1, matches.length - 1));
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
                if (isOpen) { e.preventDefault(); setHighlighted(matches.length - 1); }
                break;
            case "Enter":
                e.preventDefault();
                if (isOpen && highlighted >= 0 && matches[highlighted]) {
                    handleSelect(matches[highlighted].value);
                } else if (shown ? canCreateNew : mayCreate()) {
                    handleSelect(inputValue);
                } else if (matches.length > 0) {
                    handleSelect(matches[0].value);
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

    const control = useFieldControl();
    const inField = control.field;
    const windowed = canWindow(filteredOptions.length);
    const row = (option: ComboboxOption, i: number) => (
        <PickerRow
            key={option.value}
            domId={rowDomId(listboxId, option.value)}
            option={{ value: option.value, label: option.label, description: option.description, icon: option.iconUrl ? icon(option.iconUrl) : undefined }}
            selected={option.value === value}
            active={i === highlighted}
            position={windowed ? i + 1 : undefined}
            total={windowed ? filteredOptions.length : undefined}
            onSelect={handleSelect}
        />
    );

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
                    id={inField ? control.id : undefined}
                    aria-label={inField ? undefined : resolvedPlaceholder}
                    aria-describedby={control.describedBy}
                    aria-invalid={inField?.invalid || undefined}
                    aria-required={inField?.required || undefined}
                    role="combobox"
                    aria-expanded={isOpen}
                    aria-controls={listboxId}
                    aria-autocomplete="list"
                    aria-activedescendant={activeValue === undefined ? undefined : rowDomId(listboxId, activeValue)}
                    disabled={disabled}
                    className={cn(fieldClass({ invalid: inField?.invalid }), "truncate", selectedIconPath && "pl-10", clearable && inputValue && !disabled ? "pr-14" : "pr-8")}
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
                    <div
                        ref={listRef}
                        className="max-h-64 min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]"
                        // RowBlock corrects the offset itself; the browser doing it too would correct twice.
                        style={windowed ? { overflowAnchor: "none" } : undefined}
                        role="listbox"
                        id={listboxId}
                    >
                        {windowed
                            ? toBlocks(filteredOptions).map((block, b) => {
                                const first = b * WINDOW_BLOCK;
                                return (
                                    <RowBlock
                                        key={block[0].value}
                                        listRef={listRef}
                                        count={block.length}
                                        keep={b === 0 || block.some((o) => o.value === activeValue || o.value === value)}
                                        onShown={ignore}
                                    >
                                        {() => block.map((o, i) => row(o, first + i))}
                                    </RowBlock>
                                );
                            })
                            : filteredOptions.map(row)}
                        {canCreateNew && (
                            <PickerRow
                                option={{ value: inputValue, label: resolvedCreatableText.replace("{value}", inputValue), icon: creatableIcon ?? <Plus size={14} aria-hidden /> }}
                                onSelect={handleSelect}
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
