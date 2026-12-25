"use client";
import { jsx, jsxs } from 'react/jsx-runtime';
import { useRef, useState, useLayoutEffect } from 'react';
import { cn } from '../lib/cn.js';
import { balancedBreaks } from '../lib/balanced-breaks.js';

const GAP = 4;
function SegmentedSelect({
  options,
  value,
  onChange,
  className,
  disabled = false,
  wrap = false,
  fill = false
}) {
  const balance = wrap || fill;
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const [lines, setLines] = useState(null);
  const signature = options.map((opt) => `${String(opt.value)}\0${opt.label}`).join("");
  useLayoutEffect(() => {
    if (!balance) return;
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;
    const compute = () => {
      const available = container.getBoundingClientRect().width;
      const widths = Array.from(measure.children, (child) => child.getBoundingClientRect().width);
      if (!(available > 0) || widths.some((w) => !(w > 0))) {
        setLines(null);
        return;
      }
      const next = balancedBreaks(widths, available, GAP, true);
      setLines((prev) => prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next);
    };
    compute();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", compute);
      return () => window.removeEventListener("resize", compute);
    }
    const observer = new ResizeObserver(compute);
    observer.observe(container);
    return () => observer.disconnect();
  }, [balance, signature]);
  const renderOption = (opt, shared) => {
    const Icon = opt.icon;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: () => !disabled && onChange(opt.value),
        disabled,
        "aria-pressed": value === opt.value,
        title: opt.desc,
        className: cn(
          "inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium border border-border rounded-lg whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) ease cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
          value === opt.value ? (
            // Same language as .btn-primary: a full-strength foreground outline. The
            // previous accent-subtle fill matched the unselected muted fill in every
            // theme (identical in light), so the current choice was invisible.
            "text-foreground border-foreground bg-foreground/[0.06] shadow-xs hover:bg-foreground/10"
          ) : "text-muted-foreground border-(--border-default) bg-muted/50 hover:text-foreground hover:border-(--border-strong) hover:bg-muted",
          disabled && "opacity-50 cursor-not-allowed pointer-events-none",
          shared && "min-w-0"
        ),
        children: [
          Icon && /* @__PURE__ */ jsx(Icon, { size: 14 }),
          opt.label
        ]
      },
      String(opt.value)
    );
  };
  if (!balance) {
    return /* @__PURE__ */ jsx("div", { className: cn("flex gap-1 flex-wrap", className), children: options.map((opt) => renderOption(opt)) });
  }
  const ghost = /* @__PURE__ */ jsx(
    "div",
    {
      ref: measureRef,
      "aria-hidden": "true",
      "data-yunui": "segmented-measure",
      className: "pointer-events-none invisible absolute left-0 top-0 flex h-0 overflow-hidden",
      children: options.map((opt) => {
        const Icon = opt.icon;
        return /* @__PURE__ */ jsxs(
          "span",
          {
            className: "inline-flex shrink-0 items-center justify-center gap-2 border px-3 py-1.5 text-xs font-medium whitespace-nowrap",
            children: [
              Icon && /* @__PURE__ */ jsx(Icon, { size: 14 }),
              opt.label
            ]
          },
          String(opt.value)
        );
      })
    }
  );
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: containerRef,
      "data-yunui": "segmented-select",
      "data-layout": fill ? "fill" : "wrap",
      className: cn("relative flex flex-col gap-1.5", className),
      children: [
        ghost,
        (lines ?? [options.map((_, i) => i)]).map((line) => /* @__PURE__ */ jsx(
          "div",
          {
            "data-line": "",
            className: cn(lines === null ? "flex flex-wrap gap-1" : fill ? "grid gap-1" : "flex gap-1"),
            style: lines !== null && fill ? { gridTemplateColumns: `repeat(${line.length}, minmax(0, 1fr))` } : void 0,
            children: line.map((i) => renderOption(options[i], fill))
          },
          line.join("-")
        ))
      ]
    }
  );
}
function SegmentedMultiSelect({
  options,
  value,
  onChange,
  label,
  className,
  disabled = false
}) {
  return /* @__PURE__ */ jsx("div", { role: "group", "aria-label": label, className: cn("flex gap-1 flex-wrap", className), children: options.map((opt) => {
    const on = value.includes(opt.value);
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: () => !disabled && onChange(on ? value.filter((v) => v !== opt.value) : [...value, opt.value]),
        disabled,
        "aria-pressed": on,
        title: opt.desc,
        className: cn(
          "inline-flex min-w-9 items-center justify-center gap-2 px-2.5 py-1.5 text-xs font-medium border rounded-lg whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
          on ? "text-foreground border-foreground bg-foreground/[0.06] shadow-xs hover:bg-foreground/10" : "text-muted-foreground border-(--border-default) bg-muted/50 hover:text-foreground hover:border-(--border-strong) hover:bg-muted",
          disabled && "opacity-50 cursor-not-allowed pointer-events-none"
        ),
        children: [
          opt.icon && /* @__PURE__ */ jsx(opt.icon, { size: 14 }),
          opt.label
        ]
      },
      String(opt.value)
    );
  }) });
}

export { SegmentedMultiSelect, SegmentedSelect };
//# sourceMappingURL=segmented-select.js.map
//# sourceMappingURL=segmented-select.js.map