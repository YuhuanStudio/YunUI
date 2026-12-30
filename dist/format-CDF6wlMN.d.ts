/** 2570 → "2.57K", 1_200_000 → "1.20M". The running figure. */
declare function formatTokenCount(n: number): string;
/** 0.0123 → "$0.0123", 0 → "$0.0000"; `null`/`undefined` (no price known) → "—". */
declare function formatCostUsd(usd: number | null | undefined, digits?: number): string;
/**
 * 1_536_000 → "1.5 MB", in the locale's digits and unit names. Steps of 1000, as file managers count; `base: 1024`
 * steps by 1024 and still writes KB, MB, GB, as macOS states memory. `digits` fixes the number of decimals, so a
 * figure that is running keeps its width.
 */
declare function formatBytes(bytes: number, locale?: string, { base, digits }?: {
    base?: 1000 | 1024;
    digits?: number;
}): string;
/**
 * One short reading of a length of time, for tables and panels: "40 ms", "2.4 s", "2m 5s", "1h 6m", in the locale's
 * unit names. From a minute on, whole seconds; from an hour on, whole minutes. `digits` fixes the decimals of a reading
 * under a minute, so a figure that is running keeps its width.
 */
declare function formatDuration(ms: number, locale?: string, { digits }?: {
    digits?: number;
}): string;

export { formatTokenCount as a, formatBytes as b, formatDuration as c, formatCostUsd as f };
