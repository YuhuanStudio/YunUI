"use client";
import { trackClass } from './chunk-VU4PJALJ.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { jsx } from 'react/jsx-runtime';

var Progress = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, value, indeterminate = false, label, ...props }, ref) => /* @__PURE__ */ jsx(
  ProgressPrimitive.Root,
  {
    ref,
    "aria-label": label,
    "aria-busy": indeterminate ? true : void 0,
    value: indeterminate ? null : value,
    className: cn("yunui-progress relative h-1 w-full overflow-hidden rounded-full", trackClass, className),
    ...props,
    children: indeterminate ? /* @__PURE__ */ jsx(
      ProgressPrimitive.Indicator,
      {
        className: "yunui-progress-indeterminate h-full w-2/5 rounded-full bg-foreground yunui-accent-bg"
      }
    ) : /* @__PURE__ */ jsx(
      ProgressPrimitive.Indicator,
      {
        className: "h-full w-full flex-1 rounded-full bg-foreground transition-[width,transform] duration-(--dur-slow) ease-(--ease-standard) yunui-accent-bg",
        style: { transform: `translateX(-${100 - (value || 0)}%)` }
      }
    )
  }
)); c.displayName = ProgressPrimitive.Root.displayName; return c; })();


export { Progress };
//# sourceMappingURL=chunk-IDG45R2G.js.map
//# sourceMappingURL=chunk-IDG45R2G.js.map