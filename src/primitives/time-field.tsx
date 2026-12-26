"use client";

// The time of a DatePicker `withTime`: typed, not picked from a wheel. Not exported.

import * as React from "react";
import { cn } from "../lib/cn";
import { isComposingKey } from "../lib/composing";
import { fieldClass } from "./parts";

const pad = (n: number) => String(n).padStart(2, "0");
export const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const timeOf = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
/** The nearest step of the day; past the last one it stays on it. */
export const snap = (minutes: number, step: number) => Math.max(0, Math.min(Math.floor(1439 / step) * step, Math.round(minutes / step) * step));

export function uses12h(locale: string): boolean {
    const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
    return cycle === "h12" || cycle === "h11";
}

export function formatTime(time: string, locale: string, twelve: boolean): string {
    return new Intl.DateTimeFormat(locale, { hour: twelve ? "numeric" : "2-digit", minute: "2-digit", hourCycle: twelve ? "h12" : "h23", timeZone: "UTC" }).format(minutesOf(time) * 60000);
}

/** The locale's words for the two halves of the day, lower case. */
function dayPeriods(locale: string): [string[], string[]] {
    const format = new Intl.DateTimeFormat(locale, { hour: "numeric", hourCycle: "h12", timeZone: "UTC" });
    const word = (hour: number) => format.formatToParts(hour * 3600000).find((part) => part.type === "dayPeriod")?.value.toLowerCase() ?? "";
    const morning = [word(1), word(9), "a.m.", "am", "a"];
    const evening = [word(13), word(21), "p.m.", "pm", "p"];
    return [morning.filter(Boolean), evening.filter(Boolean)];
}

/** "9", "930", "9:30", "21:30", "9.30 pm", "下午9:30" as minutes of the day; null for anything else. */
export function parseTime(text: string, locale: string): number | null {
    let rest = text.normalize("NFKC").toLowerCase().trim();
    let half: "am" | "pm" | undefined;
    const [morning, evening] = dayPeriods(locale);
    for (const [name, words] of [["pm", evening], ["am", morning]] as const) {
        const found = [...words].sort((a, b) => b.length - a.length).find((word) => rest.startsWith(word) || rest.endsWith(word));
        if (!found || half) continue;
        half = name;
        rest = (rest.startsWith(found) ? rest.slice(found.length) : rest.slice(0, -found.length)).trim();
    }
    const match = /^(\d{1,2})\s*[:.h]\s*(\d{2})$/.exec(rest) ?? /^(\d{1,2}?)(\d{2})$/.exec(rest) ?? /^(\d{1,2})$/.exec(rest);
    if (!match) return null;
    let hour = Number(match[1]);
    const minute = Number(match[2] ?? 0);
    if (half) {
        if (hour < 1 || hour > 12) return null;
        hour = (hour % 12) + (half === "pm" ? 12 : 0);
    }
    return hour < 24 && minute < 60 ? hour * 60 + minute : null;
}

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
            className={cn(fieldClass({ size: "sm", invalid: bad }), "w-24 text-center tabular-nums max-md:text-base", className)}
        />
    );
}
