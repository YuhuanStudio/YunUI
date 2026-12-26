"use client";

// The time of a DatePicker `withTime`: typed, not picked from a wheel. Not exported.

import * as React from "react";
import { cn } from "../lib/cn";
import { isComposingKey } from "../lib/composing";
import { formatTime, minutesOf, parseTime, snap, timeOf } from "../lib/time";
import { fieldClass } from "./parts";

export interface TimeFieldProps {
    /** `HH:mm`. */
    value: string;
    onChange: (value: string) => void;
    step: number;
    locale: string;
    twelve: boolean;
    label: string;
    disabled?: boolean;
    className?: string;
}

/** A text field for a time of day. Enter or leaving it takes the text; the arrows step it (Shift: by an hour). */
export function TimeField({ value, onChange, step, locale, twelve, label, disabled, className }: TimeFieldProps) {
    const [draft, setDraft] = React.useState<string>();
    const [bad, setBad] = React.useState(false);
    const commit = () => {
        if (draft === undefined) return;
        const minutes = parseTime(draft, locale);
        setDraft(undefined);
        // what cannot be read goes back to what it was
        if (minutes !== null) onChange(timeOf(snap(minutes, step)));
    };
    return (
        <input
            type="text"
            autoComplete="off"
            aria-label={label}
            aria-invalid={bad || undefined}
            disabled={disabled}
            value={draft ?? (value ? formatTime(value, locale, twelve) : "")}
            onChange={(e) => {
                setDraft(e.target.value);
                setBad(e.target.value.trim() !== "" && parseTime(e.target.value, locale) === null);
            }}
            onFocus={(e) => e.target.select()}
            onBlur={() => {
                setBad(false);
                commit();
            }}
            onKeyDown={(e) => {
                if (isComposingKey(e)) return;
                if (e.key === "Enter") {
                    e.preventDefault();
                    setBad(false);
                    commit();
                    return;
                }
                if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
                e.preventDefault();
                const from = (draft !== undefined ? parseTime(draft, locale) : null) ?? (value ? minutesOf(value) : 0);
                const by = (e.shiftKey ? 60 : step) * (e.key === "ArrowUp" ? 1 : -1);
                setDraft(undefined);
                setBad(false);
                onChange(timeOf(snap(from + by, step)));
            }}
            className={cn(fieldClass({ size: "sm", invalid: bad }), "w-28 px-2 text-center tabular-nums max-md:text-base", className)}
        />
    );
}
