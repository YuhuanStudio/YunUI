"use client";
import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// src/lib/cn.ts
var twMerge = /* @__PURE__ */ extendTailwindMerge({ extend: { classGroups: { "font-size": [{ text: ["2xs", "ui"] }] } } });
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export { cn };
//# sourceMappingURL=chunk-B6TUHL4I.js.map
//# sourceMappingURL=chunk-B6TUHL4I.js.map