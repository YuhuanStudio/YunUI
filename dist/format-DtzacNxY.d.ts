/** 2570 → "2.57K", 1_200_000 → "1.20M". The running figure. */
declare function formatTokenCount(n: number): string;
/** 0.0123 → "$0.0123", 0 → "$0.0000"; `null`/`undefined` (no price known) → "—". */
declare function formatCostUsd(usd: number | null | undefined, digits?: number): string;
/** 1_536_000 → "1.5 MB", in the locale's digits and unit names. Steps of 1000, as file managers count. */
declare function formatBytes(bytes: number, locale?: string): string;

export { formatTokenCount as a, formatBytes as b, formatCostUsd as f };
