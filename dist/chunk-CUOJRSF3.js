"use client";
import { cva } from 'class-variance-authority';

// src/ai/fumadocs-button.tsx
var variants = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/80 disabled:bg-secondary disabled:text-secondary-foreground",
  outline: "border border-border hover:bg-accent hover:text-accent-foreground",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  secondary: "border border-border bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground"
};
var sizes = {
  sm: "gap-1 px-2 py-1.5 text-xs",
  icon: "p-1.5 [&_svg]:size-5",
  "icon-sm": "p-1.5 [&_svg]:size-4.5",
  "icon-xs": "p-1 [&_svg]:size-4"
};
var buttonVariants = /* @__PURE__ */ cva(
  "inline-flex items-center justify-center rounded-md p-2 text-sm font-medium transition-colors duration-(--dur-fast) disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
//# sourceMappingURL=chunk-CUOJRSF3.js.map
//# sourceMappingURL=chunk-CUOJRSF3.js.map