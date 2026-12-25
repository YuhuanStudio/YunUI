"use client";

// What a calendar takes from the reader's locale: its month heading, its weekday initials and its first column.
// Shared by Calendar, DatePicker and ArchiveCalendar so that two calendars never disagree.

import { useSyncExternalStore } from "react";

export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const pageLocale = () => document.documentElement.lang || navigator.language || "en";

// Only wakes when the page's language is changed.
function subscribe(onChange: () => void) {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => observer.disconnect();
}

/** A tag Intl accepts: the one given, else the page's `lang`, else English. The server renders English. */
export function useCalendarLocale(locale?: string): string {
    const page = useSyncExternalStore(subscribe, pageLocale, () => "en");
    const tag = locale || page;
    try {
        Intl.DateTimeFormat.supportedLocalesOf(tag);
        return tag;
    } catch {
        return "en";
    }
}

/** "August 2026", "2026年8月". */
export function monthHeading(locale: string, year: number, month: number): string {
    return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", timeZone: "UTC" }).format(Date.UTC(year, month - 1, 1));
}

/** Weekday initials, Sunday first. */
export function weekdayInitials(locale: string): string[] {
    const format = new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" });
    // 4 January 1970 was a Sunday.
    return Array.from({ length: 7 }, (_, day) => format.format(Date.UTC(1970, 0, 4 + day)));
}

type WeekInfo = { firstDay?: number };

/** The locale's first day of the week (0 is Sunday), where Intl knows it; Monday otherwise. */
export function weekStart(locale: string): WeekStart {
    try {
        const info = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => WeekInfo; weekInfo?: WeekInfo };
        const first = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
        if (first) return (first % 7) as WeekStart;
    } catch {
        /* an unknown tag */
    }
    return 1;
}
