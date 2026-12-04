/**
 * Where lines break in a wrapping row, as a pure function of the item widths.
 * After YunDesign's `YunWrap.breaks` (YunAudio).
 *
 * Greedy packing is right for a row of pills that happens to be long. It is wrong for a tab bar:
 * six tabs across a column that fits five leave one alone on a second line, which reads as a
 * mistake. Balanced, the same six go three and three and it reads as deliberate. Balancing never
 * uses more lines than greedy packing would: the point is the shape of the wrap, not more wrapping.
 *
 * @param widths natural width of each item
 * @param maxWidth space available to one line
 * @param spacing distance between neighbouring items
 * @param balanced spread the items evenly over as many lines as greedy packing used
 * @returns the item indices assigned to each line
 */
export function balancedBreaks(widths: readonly number[], maxWidth: number, spacing: number, balanced: boolean): number[][] {
    const pack = (perLine: number | null): number[][] => {
        const lines: number[][] = [];
        let current: number[] = [];
        let width = 0;
        for (let index = 0; index < widths.length; index += 1) {
            const advance = current.length === 0 ? widths[index]! : widths[index]! + spacing;
            const full = perLine !== null && current.length >= perLine;
            if (current.length > 0 && (full || width + advance > maxWidth)) {
                lines.push(current);
                current = [index];
                width = widths[index]!;
                continue;
            }
            current.push(index);
            width += advance;
        }
        if (current.length > 0) lines.push(current);
        return lines;
    };

    const greedy = pack(null);
    if (!balanced || greedy.length <= 1) return greedy;
    // Rounding up: rounding down would need one more line than greedy used.
    const even = pack(Math.ceil(widths.length / greedy.length));
    return even.length <= greedy.length ? even : greedy;
}
