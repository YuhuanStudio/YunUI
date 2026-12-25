"use client";
import { trackClass } from './chunk-3MQJPDC4.js';
import { cn } from './chunk-B6TUHL4I.js';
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
      className: cn("relative flex w-full touch-none select-none items-center data-[disabled]:opacity-50", sm ? "px-1.5 py-1" : "px-2.5", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx(SliderPrimitive.Track, { className: cn("relative w-full grow overflow-hidden rounded-full", trackClass, sm ? "h-1" : "h-1.5"), children: /* @__PURE__ */ jsx(SliderPrimitive.Range, { className: "absolute h-full bg-foreground yunui-accent-bg" }) }),
        (props.value ?? props.defaultValue ?? [0]).map((_, index, all) => /* @__PURE__ */ jsx(
          SliderPrimitive.Thumb,
          {
            "aria-label": all.length > 1 && label ? `${label} (${index + 1}/${all.length})` : label,
            className: cn(
              "relative block rounded-full bg-background shadow transition-colors data-[disabled]:pointer-events-none yunui-accent-border focus-ring",
              sm ? "size-3 border-[1.5px] border-foreground before:absolute before:-inset-2 before:content-['']" : "h-5 w-5 border-2 border-foreground before:absolute before:-inset-1 before:content-['']"
            )
          },
          index
        ))
      ]
    }
  );
}); c.displayName = SliderPrimitive.Root.displayName; return c; })();


export { Slider };
//# sourceMappingURL=chunk-TPI3S6W7.js.map
//# sourceMappingURL=chunk-TPI3S6W7.js.map