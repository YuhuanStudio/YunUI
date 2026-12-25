// Figures written the same way wherever they appear. Dates are in `format-date.ts`, chart ticks in `chart-math.ts`.

/** 2570 → "2.57K", 1_200_000 → "1.20M". The one token-count format of every YunUI stat. */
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
