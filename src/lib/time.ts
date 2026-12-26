// Times of a day as `HH:mm`, for DatePicker. Not exported from the package.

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
