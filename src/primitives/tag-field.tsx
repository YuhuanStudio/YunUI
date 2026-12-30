"use client";

import type { PickerChange } from "./picker";
import { useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "../lib/cn";
import { isComposingKey } from "../lib/composing";
import { useFieldControl } from "../lib/field-context";
import { FREE_SPLIT, takeTags, type Refused, type TagCheck } from "../lib/tag-entry";
import { FieldError, IconAction } from "./parts";

// The face of a `Picker` that takes several typed values and has no options to list: the field itself is typed in.

export interface TagChipProps {
    value: string;
    label: string;
    icon?: ReactNode;
    size: "sm" | "md";
    disabled?: boolean;
    /** Why the value is wrong; marked with a dot. */
    wrong?: string | null | false;
    removeLabel: string;
    onRemove: () => void;
    className?: string;
}

/** A chosen value in a `Picker` field. */
export function TagChip({ value, label, icon, size, disabled, wrong, removeLabel, onRemove, className }: TagChipProps) {
    return (
        <span data-yunui="picker-chip" data-value={value} title={wrong ? `${label}: ${wrong}` : undefined} className={cn("inline-flex items-center gap-1 rounded-full bg-hover pl-2 text-xs font-medium", size === "sm" ? "h-5" : "h-6", className)}>
            {wrong ? <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-(--error)" /> : icon}
            <span className="min-w-0 max-w-36 truncate">{label}</span>
            {wrong ? <span className="sr-only">{wrong}</span> : null}
            <IconAction label={removeLabel} disabled={disabled} onClick={(e) => { e.stopPropagation(); onRemove(); }} className={cn("[&_svg]:size-3", size === "sm" && "size-5")}>
                <X size={11} aria-hidden />
            </IconAction>
        </span>
    );
}

/** The values that are wrong and why, under the field. Always in the page, so that a new reason is announced. */
export function TagReasons({ id, refused }: { id: string; refused: Refused[] }) {
    return (
        <div id={id} role="status">
            {refused.length > 0 && (
                <FieldError>
                    {refused.slice(0, 4).map((r) => <span key={r.value} className="block break-all">{r.value}: {r.reason}</span>)}
                    {refused.length > 4 && <span className="block">+{refused.length - 4}</span>}
                </FieldError>
            )}
        </div>
    );
}

export interface TagFieldProps {
    value: string[];
    onChange: (value: string[], change: PickerChange) => void;
    validate?: TagCheck;
    split?: RegExp | false;
    allow: (text: string) => boolean;
    max?: number;
    size: "sm" | "md";
    disabled: boolean;
    clearable: boolean;
    id?: string;
    className?: string;
    placeholder: string;
    "aria-label"?: string;
    labels: { removeChip: (label: string) => string; clearAll: string; maxReached: string; notAllowed: string; selectedCount: (n: number) => string };
}

export function TagField({ value: values, onChange, validate, split = FREE_SPLIT, allow, max, size, disabled, clearable, id, className, placeholder, labels, "aria-label": ariaLabel }: TagFieldProps) {
    const [text, setText] = useState("");
    const [refused, setRefused] = useState<Refused[]>([]);
    const input = useRef<HTMLInputElement>(null);
    const control = useFieldControl({ id });
    const field = control.field;
    const reasonsId = `${control.id}-reasons`;
    const check = (tag: string) => validate?.(tag) || (!allow(tag) && labels.notAllowed);

    // what stands in the field already and is wrong is said too: a host's value is not always clean
    const wrong = values.flatMap((tag) => {
        const reason = check(tag);
        return reason ? [{ value: tag, reason }] : [];
    });
    const reasons = [...refused, ...wrong];

    const add = (from: string) => {
        const taken = takeTags(from, { values, split, validate: check, max, full: labels.maxReached });
        if (taken.added.length) onChange([...values, ...taken.added], taken.added.length === 1 ? { type: "add", id: taken.added[0], index: values.length } : { type: "paste", ids: taken.added, index: values.length });
        setText(taken.rest);
        setRefused(taken.refused);
    };
    const type = (next: string) => {
        setText(next);
        if (refused.length) setRefused([]);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (isComposingKey(e)) return;
        // Enter with nothing typed is the form's
        if (e.key === "Enter" && text.trim()) {
            e.preventDefault();
            add(text);
        } else if (e.key === "Backspace" && !text && values.length) onChange(values.slice(0, -1), { type: "remove", id: values[values.length - 1], index: values.length - 1 });
    };
    const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
        const pasted = e.clipboardData.getData("text");
        if (!split || !split.test(pasted)) return;
        e.preventDefault();
        const { selectionStart: from, selectionEnd: to } = e.currentTarget;
        add(text.slice(0, from ?? text.length) + pasted + text.slice(to ?? text.length));
    };

    return (
        <div className={cn("w-full", className)}>
            <div
                data-yunui="picker-field"
                // a press on the field's own room goes to the input
                onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); input.current?.focus(); } }}
                className={cn(
                    "flex w-full cursor-text flex-wrap items-center gap-1 rounded-2xl border border-border bg-card p-1 transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard) field-focus-within hover:border-edge",
                    size === "sm" ? "min-h-7 p-0.5 text-xs" : "min-h-9 text-sm",
                    values.length > 0 && clearable && "relative pr-9",
                    (field?.invalid || reasons.length > 0) && "border-(--error) hover:border-(--error) focus-within:border-(--error)",
                    disabled && "pointer-events-none opacity-50",
                )}
            >
                {values.map((tag, index) => (
                    <TagChip
                        key={tag}
                        value={tag}
                        label={tag}
                        size={size}
                        disabled={disabled}
                        wrong={check(tag)}
                        removeLabel={labels.removeChip(tag)}
                        onRemove={() => { onChange(values.filter((_, i) => i !== index), { type: "remove", id: values[index], index }); input.current?.focus(); }}
                        className="max-w-full min-w-0"
                    />
                ))}
                <input
                    ref={input}
                    id={control.id}
                    value={text}
                    disabled={disabled}
                    aria-label={ariaLabel}
                    aria-describedby={[control.describedBy, reasonsId].filter(Boolean).join(" ")}
                    aria-invalid={field?.invalid || reasons.length > 0 || undefined}
                    aria-required={field?.required || undefined}
                    placeholder={values.length ? undefined : placeholder}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    enterKeyHint="enter"
                    // as wide as its words: it stays on the chips' line while there is room, and takes its own only when typed into
                    size={values.length ? Math.max(3, text.length + 2) : undefined}
                    onChange={(e) => {
                        const next = e.target.value;
                        // a separator typed at the end closes the value; an input method still composing is left alone
                        if (split && !(e.nativeEvent as InputEvent).isComposing && next.length > text.length && split.test(next.slice(-1))) add(next);
                        else type(next);
                    }}
                    onKeyDown={onKeyDown}
                    onPaste={onPaste}
                    // what was typed is not lost on the way to Save
                    onBlur={() => { if (text.trim() && !refused.length) add(text); }}
                    className={cn("min-w-8 max-w-full flex-1 bg-transparent px-2.5 text-base outline-none placeholder:text-muted-foreground md:text-sm", size === "sm" ? "h-5 md:text-xs" : "h-6.5")}
                />
                {clearable && values.length > 0 && (
                    <IconAction label={labels.clearAll} disabled={disabled} onClick={() => { onChange([], { type: "clear" }); setRefused([]); input.current?.focus(); }} className="absolute right-1.5 top-1">
                        <X size={13} aria-hidden />
                    </IconAction>
                )}
            </div>
            <span role="status" className="sr-only">{labels.selectedCount(values.length)}</span>
            <TagReasons id={reasonsId} refused={reasons} />
        </div>
    );
}
