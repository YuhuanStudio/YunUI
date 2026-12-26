// Figures written the same way wherever they appear. Dates are in `format-date.ts`, chart ticks in `chart-math.ts`.

// Token counts come in two forms. A surface that sums usage up (ContextMeter, ContextBreakdown, UsageDialog,
// ModelUsageRow) reads the short one. A figure that runs while a reply arrives (GenerationStats, live numbers)
// keeps two decimals, so its digits do not jump in and out.

/** 1200 → "1.2K", 26_400 → "26.4K", 1_200_000 → "1.2M". */
export function formatTokensShort(n: number): string {
    return n >= 999_500 ? `${Number((n / 1_000_000).toPrecision(3))}M` : n >= 1_000 ? `${Number((n / 1_000).toPrecision(3))}K` : `${n}`;
}

/** 2570 → "2.57K", 1_200_000 → "1.20M". The running figure. */
export function formatTokenCount(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(2)}K`;
    return `${n}`;
}

/** 0.0123 → "$0.0123", 0 → "$0.0000"; `null`/`undefined` (no price known) → "—". */
export function formatCostUsd(usd: number | null | undefined, digits = 4): string {
    return usd == null ? "—" : `$${usd.toFixed(digits)}`;
}

/** 12.34 → "12.3%"; a real share too small for one decimal reads "<0.1%", not "0.0%". */
export function formatPercent(percent: number, digits: number): string {
    return digits > 0 && percent > 0 && percent < 0.05 ? "<0.1%" : `${percent.toFixed(digits)}%`;
}

/** "1 call", "1,204 calls". */
export function formatCallCount(n: number): string {
    return `${n.toLocaleString()} ${n === 1 ? "call" : "calls"}`;
}

/** 1_536_000 → "1.5 MB", in the locale's digits and unit names. Steps of 1000, as file managers count. */
export function formatBytes(bytes: number, locale: string = "en-US"): string {
    const units = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;
    let at = 0;
    let value = Math.max(0, bytes || 0);
    while (value >= 999.5 && at < units.length - 1) {
        value /= 1000;
        at += 1;
    }
    return new Intl.NumberFormat(locale, { style: "unit", unit: units[at], unitDisplay: at ? "short" : "long", maximumFractionDigits: value < 10 && at ? 1 : 0 }).format(value);
}
