"use client";
import { trackClass } from './chunk-WWETWH7W.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { jsx } from 'react/jsx-runtime';

var Progress = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, value, indeterminate = false, label, indicatorClassName = "bg-[var(--fill-ink,var(--text-primary))]", ...props }, ref) => /* @__PURE__ */ jsx(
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
        className: cn("yunui-progress-bar yunui-progress-indeterminate h-full w-2/5 rounded-full", indicatorClassName)
      }
    ) : /* @__PURE__ */ jsx(
      ProgressPrimitive.Indicator,
      {
        className: cn("yunui-progress-bar h-full w-full flex-1 rounded-full transition-[width,transform] duration-(--dur-slow) ease-(--ease-standard)", indicatorClassName),
        style: { transform: `translateX(-${100 - (value || 0)}%)` }
      }
    )
  }
)); yunuiPart.displayName = ProgressPrimitive.Root.displayName; return yunuiPart; })();


export { Progress };
//# sourceMappingURL=chunk-4HPVM5N7.js.map
//# sourceMappingURL=chunk-4HPVM5N7.js.map