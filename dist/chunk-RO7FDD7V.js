"use client";
import { cva } from 'class-variance-authority';

// src/ai/fumadocs-button.tsx
var variants = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/80 disabled:bg-muted disabled:text-soft",
  outline: "border border-border hover:bg-hover hover:text-foreground",
  ghost: "hover:bg-hover hover:text-foreground",
  secondary: "border border-border bg-muted text-soft hover:bg-hover hover:text-foreground"
};
var sizes = {
  sm: "gap-1 px-3 py-1.5 text-xs",
  icon: "p-1.5 [&_svg]:size-5",
  "icon-sm": "p-1.5 [&_svg]:size-4.5",
  "icon-xs": "p-1 [&_svg]:size-4"
};
var buttonVariants = /* @__PURE__ */ cva(
  "inline-flex items-center justify-center rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-(--dur-fast) disabled:pointer-events-none disabled:opacity-50 focus-ring",
  {
    variants: {
      variant: variants,
      // fumadocs use `color` instead of `variant`
      color: variants,
      size: sizes
    }
  }
);

export { buttonVariants };
//# sourceMappingURL=chunk-RO7FDD7V.js.map
//# sourceMappingURL=chunk-RO7FDD7V.js.map