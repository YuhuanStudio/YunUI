"use client";

import { useRef, type TimeHTMLAttributes } from "react";
import { formatRelativeTime } from "../lib/format-date";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { watchTime } from "../lib/relative-clock";

export interface RelativeTimeProps extends Omit<TimeHTMLAttributes<HTMLTimeElement>, "children" | "dateTime"> {
    date: string | number | Date;
    /** @defaultValue the page's `lang`, else the browser's language */
    locale?: string;
    /** How short Intl words it: "3 minutes ago", "3 min. ago", "3m ago". @defaultValue "long" */
    format?: Intl.RelativeTimeFormatStyle;
}

/**
 * "3 minutes ago", kept current, with the full date as its tooltip. The words are Intl's, in the page's language. The
 * server draws the date itself, since it cannot know how long the page will take to arrive.
 */
export function RelativeTime({ date, locale, format = "long", title, ...props }: RelativeTimeProps) {
    const ref = useRef<HTMLTimeElement>(null);
    const value = new Date(date);
    const known = !Number.isNaN(value.getTime());

    // written straight into the element: a list of a thousand dates renders none of them again as time passes
    const paint = useRef(() => {});
    paint.current = () => {
        const el = ref.current;
        if (!el?.firstChild) return;
        const lang = locale || document.documentElement.lang || navigator.language || "en-US";
        const words = formatRelativeTime(value, { locale: lang, style: format });
        if (el.firstChild.nodeValue !== words) el.firstChild.nodeValue = words;
        if (title === undefined) {
            const full = value.toLocaleString(lang, { dateStyle: "full", timeStyle: "short" });
            if (el.title !== full) el.title = full;
        }
    };
    useIsomorphicLayoutEffect(() => {
        if (known && ref.current) return watchTime(ref.current, () => paint.current());
    }, [known]);
    useIsomorphicLayoutEffect(() => {
        if (known) paint.current();
    });

    if (!known) return null;
    return (
        <time ref={ref} dateTime={value.toISOString()} title={title} {...props}>
            {value.toLocaleDateString(locale ?? "en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })}
        </time>
    );
}
