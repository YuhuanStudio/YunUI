"use client";
import { Tabs, TabsList, TabsTrigger } from './chunk-CAAJ7LMM.js';
import { cn } from './chunk-HB7CGNBN.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function SegmentedTray({
  options,
  value,
  onChange,
  className,
  "aria-label": ariaLabel,
  fillOnPhone = false
}) {
  return /* @__PURE__ */ jsx(Tabs, { value, onValueChange: (v) => onChange(v), className: cn(fillOnPhone && "max-sm:w-full", className), children: /* @__PURE__ */ jsx(
    TabsList,
    {
      indicator: true,
      "aria-label": ariaLabel,
      "data-yunui": "segmented-tray",
      className: cn("h-8 flex-wrap gap-0.5 rounded-lg bg-(--tray-track,var(--bg-elevated)) p-0.5 max-sm:h-10", fillOnPhone && "max-sm:w-full"),
      children: options.map(({ value: v, label, icon: Icon }) => /* @__PURE__ */ jsxs(
        TabsTrigger,
        {
          value: v,
          "aria-controls": void 0,
          className: cn(
            "h-7 gap-1.5 rounded-md px-2.5 py-0 text-xs max-sm:h-9",
            fillOnPhone && "max-sm:flex-1",
            "data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none",
            "data-[state=inactive]:text-muted-foreground"
          ),
          children: [
            Icon && /* @__PURE__ */ jsx(Icon, { size: 13 }),
            label
          ]
        },
        v
      ))
    }
  ) });
}

export { SegmentedTray };
//# sourceMappingURL=chunk-S22WUQ3L.js.map
//# sourceMappingURL=chunk-S22WUQ3L.js.map