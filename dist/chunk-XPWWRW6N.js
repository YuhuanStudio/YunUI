"use client";
import { balancedBreaks } from './chunk-M2YBZP5N.js';
import { TabsPill, tabsTriggerClass, tabsListClass } from './chunk-QS22HQBX.js';
import { useSlidingPill } from './chunk-GNFVI3UV.js';
import { mirrorKey, rovingIndex } from './chunk-7NZQUPSB.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useState, useLayoutEffect } from 'react';
import { useDirection } from '@radix-ui/react-direction';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var GAP = 2;
var track = "rounded-2xl bg-(--tray-track,var(--bg-elevated)) p-0.5";
var segment = "inline-flex h-6 items-center justify-center gap-1.5 rounded-full px-2.5 py-0 text-xs font-medium whitespace-nowrap";
var motion = "transition-[color,background-color] duration-(--dur-fast) ease-(--ease-standard)";
function Segmented(props) {
  const { options, disabled = false, className } = props;
  if (props.multiple) {
    return /* @__PURE__ */ jsx("div", { role: "group", "aria-label": props["aria-label"], className: cn("flex flex-wrap gap-1", className), children: options.map((opt) => {
      const on = props.value.includes(opt.value);
      return /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          disabled,
          "aria-pressed": on,
          title: opt.desc,
          onClick: () => props.onChange(on ? props.value.filter((v) => v !== opt.value) : [...props.value, opt.value]),
          className: cn(segment, motion, "focus-ring h-7 min-w-9 disabled:pointer-events-none disabled:opacity-50", on ? "bg-primary text-primary-foreground [--color-muted-foreground:var(--color-primary-foreground)] [--text-tertiary:var(--color-primary-foreground)]" : "bg-hover text-soft hover:bg-selected hover:text-foreground"),
          children: [
            opt.icon && /* @__PURE__ */ jsx(opt.icon, { size: 13, "aria-hidden": true }),
            opt.label
          ]
        },
        String(opt.value)
      );
    }) });
  }
  if (props.wrap || props.fill) return /* @__PURE__ */ jsx(BalancedSegments, { ...props });
  return /* @__PURE__ */ jsx(Tray, { ...props });
}
function Tray({ options, value, onChange, disabled = false, fillOnPhone, className, "aria-label": label }) {
  const at = options.findIndex((o) => o.value === value);
  const direction = useDirection();
  const { containerRef, pillRef } = useSlidingPill('[data-state="active"]', [at, options.map((o) => o.label).join("")]);
  const choose = (index) => {
    if (index !== at) onChange(options[index].value);
  };
  return /* @__PURE__ */ jsx("div", { dir: direction, "data-orientation": "horizontal", className: cn("w-fit max-w-full", fillOnPhone && "max-sm:w-full", className), children: /* @__PURE__ */ jsxs(
    "div",
    {
      ref: containerRef,
      role: "tablist",
      "aria-orientation": "horizontal",
      className: tabsListClass(true, cn(track, "h-auto max-w-full flex-wrap justify-start gap-0.5 overflow-visible", fillOnPhone && "max-sm:w-full")),
      "aria-label": label,
      "data-yunui": "segmented",
      "data-orientation": "horizontal",
      children: [
        /* @__PURE__ */ jsx(TabsPill, { ref: pillRef }),
        options.map(({ value: key, label: text, icon: Icon, desc }, index) => {
          const on = index === at;
          return /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              role: "tab",
              "aria-selected": on,
              "data-state": on ? "active" : "inactive",
              "data-disabled": disabled ? "" : void 0,
              disabled,
              className: tabsTriggerClass(
                cn(
                  segment,
                  "max-sm:h-8",
                  fillOnPhone && "max-sm:flex-1",
                  "data-[state=active]:bg-transparent data-[state=active]:text-[color:var(--brand-ink,var(--text-primary))] data-[state=active]:shadow-none data-[state=inactive]:text-soft"
                )
              ),
              title: desc,
              "data-orientation": "horizontal",
              tabIndex: index === Math.max(at, 0) ? 0 : -1,
              onMouseDown: (event) => {
                if (event.button === 0 && !event.ctrlKey) choose(index);
                else event.preventDefault();
              },
              onFocus: () => choose(index),
              onKeyDown: (event) => {
                if (event.key === " " || event.key === "Enter") return choose(index);
                if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                let move = event.key === "PageUp" ? "Home" : event.key === "PageDown" ? "End" : event.key;
                move = mirrorKey(move, direction);
                const to = rovingIndex(move, index, options.length, "horizontal");
                if (to === null) return;
                event.preventDefault();
                event.currentTarget.parentElement?.querySelectorAll('[role="tab"]')[to]?.focus();
              },
              children: [
                Icon && /* @__PURE__ */ jsx(Icon, { size: 13, "aria-hidden": true }),
                text
              ]
            },
            String(key)
          );
        })
      ]
    }
  ) });
}
function BalancedSegments({ options, value, onChange, disabled, fill, className, "aria-label": label }) {
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const [lines, setLines] = useState(null);
  const signature = options.map((opt) => `${String(opt.value)}\0${opt.label}`).join("");
  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;
    const compute = () => {
      const available = container.getBoundingClientRect().width - 4;
      const widths = Array.from(measure.children, (child) => child.getBoundingClientRect().width);
      if (!(available > 0) || widths.some((w) => !(w > 0))) return setLines(null);
      const widest = Math.max(...widths);
      const next = balancedBreaks(fill ? widths.map(() => widest) : widths, available, GAP, true);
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
  }, [signature, fill]);
  const body = (opt) => /* @__PURE__ */ jsxs(Fragment, { children: [
    opt.icon && /* @__PURE__ */ jsx(opt.icon, { size: 13, "aria-hidden": true }),
    opt.label
  ] });
  return /* @__PURE__ */ jsxs("div", { ref: containerRef, role: "group", "aria-label": label, "data-yunui": "segmented-select", "data-layout": fill ? "fill" : "wrap", className: cn("relative w-full", className), children: [
    /* @__PURE__ */ jsx("div", { ref: measureRef, "aria-hidden": "true", "data-yunui": "segmented-measure", className: "pointer-events-none invisible absolute left-0 top-0 flex h-0 overflow-hidden", children: options.map((opt) => /* @__PURE__ */ jsx("span", { className: cn(segment, "shrink-0"), children: body(opt) }, String(opt.value))) }),
    /* @__PURE__ */ jsx("div", { className: cn(track, "flex flex-col gap-0.5", !fill && "w-fit max-w-full"), children: (lines ?? [options.map((_, i) => i)]).map((line) => /* @__PURE__ */ jsx(
      "div",
      {
        "data-line": "",
        className: cn(lines === null ? "flex flex-wrap gap-0.5" : fill ? "grid gap-0.5" : "flex gap-0.5"),
        style: lines !== null && fill ? { gridTemplateColumns: `repeat(${line.length}, minmax(0, 1fr))` } : void 0,
        children: line.map((i) => {
          const opt = options[i];
          const on = value === opt.value;
          return /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              disabled,
              "aria-pressed": on,
              title: opt.desc,
              onClick: () => onChange(opt.value),
              className: cn(segment, motion, "focus-ring-inset", fill && "h-auto min-h-6 whitespace-normal py-0.5 text-center leading-tight", "min-w-0 disabled:pointer-events-none disabled:opacity-50", on ? "bg-(--tray-selected,var(--bg-card)) text-[color:var(--brand-ink,var(--text-primary))] ring-1 ring-(--tray-selected-ring,var(--border-subtle))" : "text-soft hover:text-foreground"),
              children: body(opt)
            },
            String(opt.value)
          );
        })
      },
      line.join("-")
    )) })
  ] });
}

export { Segmented };
//# sourceMappingURL=chunk-XPWWRW6N.js.map
//# sourceMappingURL=chunk-XPWWRW6N.js.map