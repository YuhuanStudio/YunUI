"use client";
// src/lib/balanced-breaks.ts
function balancedBreaks(widths, maxWidth, spacing, balanced) {
  const pack = (perLine) => {
    const lines = [];
    let current = [];
    let width = 0;
    for (let index = 0; index < widths.length; index += 1) {
      const advance = current.length === 0 ? widths[index] : widths[index] + spacing;
      const full = perLine !== null && current.length >= perLine;
      if (current.length > 0 && (full || width + advance > maxWidth)) {
        lines.push(current);
        current = [index];
        width = widths[index];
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
  const even = pack(Math.ceil(widths.length / greedy.length));
  return even.length <= greedy.length ? even : greedy;
}

export { balancedBreaks };
//# sourceMappingURL=chunk-M2YBZP5N.js.map
//# sourceMappingURL=chunk-M2YBZP5N.js.map