/**
 * Centralized date formatting utilities.
 *
 * The `locale` defaults to a FIXED value ("en-US") rather than the runtime
 * default so server and client render identically — otherwise SSR hydration
 * mismatches occur when the Node server's locale differs from the browser's.
 * Pass an explicit locale (e.g. the user's) for localized output.
 */

type DateInput = string | number | Date;

const DEFAULT_LOCALE = "en-US";

function toDate(input: DateInput): Date {
  return input instanceof Date ? input : new Date(input);
}

/** "2026-01-05" is a day, not a moment: read as midnight in London it would be the 4th to a reader in America. */
const zoneOf = (input: DateInput) => (typeof input === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input) ? { timeZone: "UTC" } : null);

/** "Jan 5, 2026" */
export function formatDate(input: DateInput, locale: string = DEFAULT_LOCALE): string {
  return toDate(input).toLocaleDateString(locale, {
    ...zoneOf(input),
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** "Jan 5, 2026, 3:45 PM" */
export function formatDateTime(input: DateInput, locale: string = DEFAULT_LOCALE): string {
  return toDate(input).toLocaleString(locale, {
    ...zoneOf(input),
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** "Jan 5" */
export function formatShortDate(input: DateInput, locale: string = DEFAULT_LOCALE): string {
  return toDate(input).toLocaleDateString(locale, {
    ...zoneOf(input),
    month: "short",
    day: "numeric",
  });
}

/** "January 5, 2026" */
export function formatLongDate(input: DateInput, locale: string = DEFAULT_LOCALE): string {
  return toDate(input).toLocaleDateString(locale, {
    ...zoneOf(input),
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** How far off a date is, in the words Intl has for the locale: "3 min. ago", "yesterday", "in 2 weeks". */
export function formatRelativeTime(input: DateInput, { locale = DEFAULT_LOCALE, now = Date.now(), style = "long" }: { locale?: string; now?: number; style?: Intl.RelativeTimeFormatStyle } = {}): string {
  const seconds = (toDate(input).getTime() - now) / 1000;
  if (Number.isNaN(seconds)) return "";
  const size = Math.abs(seconds);
  const key = `${locale}|${style}`;
  let words = relative.get(key);
  if (!words) relative.set(key, (words = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style })));
  // under 45 seconds is "now": counting seconds up in a list is noise
  if (size < 45) return words.format(0, "second");
  // each unit is used until it would read as most of the next one
  const [unit, length] = STEPS.find(([, length, below]) => size < below * length) ?? STEPS[STEPS.length - 1];
  return words.format(Math.sign(seconds) * Math.max(1, Math.round(size / length)), unit);
}

const relative = new Map<string, Intl.RelativeTimeFormat>();
const DAY = 86_400;
/** Unit, its length in seconds, and how many of it before the next one. */
const STEPS: [Intl.RelativeTimeFormatUnit, number, number][] = [
  ["minute", 60, 45],
  ["hour", 3600, 22],
  ["day", DAY, 6],
  ["week", 7 * DAY, 4],
  ["month", 30.44 * DAY, 11],
  ["year", 365.25 * DAY, Infinity],
];
