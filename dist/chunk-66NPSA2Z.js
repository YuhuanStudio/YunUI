"use client";
import { YUNUI_PALETTES } from './chunk-J2FHO24F.js';
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

function PaletteSwatches({ value, onChange, palettes = YUNUI_PALETTES, label, names, size = "md", className }) {
  const refs = React.useRef([]);
  const current = Math.max(0, palettes.findIndex((p) => p === value));
  const move = (to) => {
    const i = (to + palettes.length) % palettes.length;
    onChange(palettes[i]);
    refs.current[i]?.focus();
  };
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
          if (e.key === "ArrowRight" || e.key === "ArrowDown") e.preventDefault(), move(i + 1);
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") e.preventDefault(), move(i - 1);
        },
        className: cn(
          "shrink-0 rounded-full border-2 transition-transform duration-(--dur-fast) ease-(--ease-standard) outline-none hover:scale-110",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          size === "sm" ? "size-5" : "size-6",
          on ? "scale-110 border-foreground" : "border-border"
        ),
        style: { background: `var(--scheme-${p}-600)` }
      },
      p
    );
  }) });
}

export { PaletteSwatches };
//# sourceMappingURL=chunk-66NPSA2Z.js.map
//# sourceMappingURL=chunk-66NPSA2Z.js.map