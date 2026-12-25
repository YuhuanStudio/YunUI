"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { jsxs, jsx } from 'react/jsx-runtime';

var Slider = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, label, size = "default", ...props }, ref) => {
  const sm = size === "sm";
  return /* @__PURE__ */ jsxs(
    SliderPrimitive.Root,
    {
      ref,
      "data-size": size,
      className: cn("relative flex w-full touch-none select-none items-center", sm ? "px-1.5 py-1" : "px-2.5", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx(SliderPrimitive.Track, { className: cn("relative w-full grow overflow-hidden rounded-full bg-border", sm ? "h-1" : "h-2"), children: /* @__PURE__ */ jsx(SliderPrimitive.Range, { className: "absolute h-full bg-foreground yunui-accent-bg" }) }),
        /* @__PURE__ */ jsx(
          SliderPrimitive.Thumb,
          {
            "aria-label": label,
            className: cn(
              "block rounded-full bg-background shadow transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 yunui-accent-border",
              sm ? "relative size-3 border-[1.5px] border-foreground before:absolute before:-inset-2 before:content-['']" : "h-5 w-5 border-2 border-foreground"
            )
          }
        )
      ]
    }
  );
}); c.displayName = SliderPrimitive.Root.displayName; return c; })();


export { Slider };
//# sourceMappingURL=chunk-ZTX6YFSL.js.map
//# sourceMappingURL=chunk-ZTX6YFSL.js.map