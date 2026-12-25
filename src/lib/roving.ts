/**
 * Where an arrow, Home or End takes the focus in a line of `count` items, wrapping at the ends; `null` for any other
 * key. With nothing focused (`at` is -1) a forward arrow starts at the first item and a back arrow at the last.
 */
export function rovingIndex(key: string, at: number, count: number, axis: "horizontal" | "vertical" | "both"): number | null {
    if (key === "Home") return 0;
    if (key === "End") return count - 1;
    const along = (x: string, y: string) => (axis !== "vertical" && key === x) || (axis !== "horizontal" && key === y);
    if (along("ArrowRight", "ArrowDown")) return at < 0 ? 0 : (at + 1) % count;
    if (along("ArrowLeft", "ArrowUp")) return at <= 0 ? count - 1 : at - 1;
    return null;
}

/** In a right-to-left line the left arrow goes forward: swap the two, so one reading of the keys serves both. */
export function mirrorKey(key: string, direction: string | undefined): string {
    if (direction !== "rtl") return key;
    return key === "ArrowLeft" ? "ArrowRight" : key === "ArrowRight" ? "ArrowLeft" : key;
}
