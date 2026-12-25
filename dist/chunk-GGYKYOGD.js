"use client";
import { YUNUI_PALETTES } from './chunk-4EYSDSBM.js';
import { rovingIndex } from './chunk-BEGIP3PN.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

function PaletteSwatches({ value, onChange, palettes = YUNUI_PALETTES, label, names, size = "md", className }) {
  const refs = React.useRef([]);
  const current = Math.max(0, palettes.findIndex((p) => p === value));
  return /* @__PURE__ */ jsx("div", { role: "radiogroup", "aria-label": label, className: cn("flex flex-wrap gap-2", className), children: palettes.map((p, i) => {
    const on = p === value;
    return /* @__PURE__ */ jsx(
      "button",
      {
        ref: (el) => {
          refs.current[i] = el;
        },
        type: "button",
        role: "radio",
        "aria-checked": on,
        "aria-label": names?.[p] ?? p,
        title: names?.[p] ?? p,
        tabIndex: i === current ? 0 : -1,
        onClick: () => onChange(p),
        onKeyDown: (e) => {
          const to = rovingIndex(e.key, i, palettes.length, "both");
          if (to === null) return;
          e.preventDefault();
          onChange(palettes[to]);
          refs.current[to]?.focus();
        },
        className: cn(
          "shrink-0 rounded-full border-2 transition-transform duration-(--dur-fast) ease-(--ease-standard) hover:scale-110",
          "focus-ring",
          size === "sm" ? "hit-area size-5" : "size-6",
          on ? "scale-110 border-foreground" : "border-border"
        ),
        style: { background: `var(--scheme-${p}-600)` }
      },
      p
    );
  }) });
}

export { PaletteSwatches };
//# sourceMappingURL=chunk-GGYKYOGD.js.map
//# sourceMappingURL=chunk-GGYKYOGD.js.map