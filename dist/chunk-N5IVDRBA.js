"use client";
import { Switch } from './chunk-WSEQ255F.js';
import { Picker } from './chunk-DOG6PKCJ.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { fieldBoxClass } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useId, Fragment } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var LABELS = { on: "On", off: "Off", toggle: "Run this automation" };
var CLOSING = /^[,.;:!?…，。、；：！？）)」』】]+/u;
var spoken = (part) => {
  if (typeof part === "string") return part;
  if ("options" in part) return part.options.find((option) => option.value === part.value)?.label ?? part.value;
  return part.value || ("placeholder" in part ? part.placeholder : void 0) || part.label;
};
var VALUE = "[&_button]:border-transparent [&_button]:bg-hover [&_button]:text-base [&_button]:font-medium md:[&_button]:text-sm";
function AutomationSentence({ parts, onChange, title, enabled, onEnabledChange, lastRun, disabled, labels, className }) {
  const L = mergeLabels(LABELS, labels);
  const sentenceId = useId();
  const off = disabled || !onChange;
  const muted = enabled === false;
  const slot = (part) => {
    if ("options" in part) {
      const own = part.options.find((option) => option.value === part.value)?.icon;
      const glyph = part.icon != null && own == null;
      return /* @__PURE__ */ jsxs("span", { className: "relative min-w-0 max-w-full", children: [
        glyph ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "pointer-events-none absolute left-3 top-1/2 z-10 flex -translate-y-1/2 text-muted-foreground [&_svg]:size-3.5", children: part.icon }) : null,
        /* @__PURE__ */ jsx(
          Picker,
          {
            size: "sm",
            panelWidth: "auto",
            "aria-label": part.label,
            disabled: off,
            options: part.options,
            value: part.value,
            onChange: (value) => onChange?.(part.id, value),
            labels: { placeholder: part.label },
            className: cn("inline-block w-fit max-w-full align-middle", VALUE, glyph && "[&_button]:pl-8", muted && "[&_button]:text-muted-foreground")
          }
        )
      ] });
    }
    const time = part.kind === "time";
    const placeholder = time ? void 0 : part.placeholder || part.label;
    const type = "text-base font-medium md:text-sm";
    return /* @__PURE__ */ jsxs("span", { className: cn(fieldBoxClass({ size: "sm", disabled: off }), "inline-flex w-fit min-w-0 max-w-full gap-1.5 border-transparent bg-hover px-3"), children: [
      part.icon != null ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex shrink-0 text-muted-foreground [&_svg]:size-3.5", children: part.icon }) : null,
      /* @__PURE__ */ jsxs("span", { className: "inline-grid min-w-0 max-w-full", children: [
        time ? null : /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn(type, "invisible min-w-[3ch] overflow-hidden whitespace-pre [grid-area:1/1]"), children: part.value || placeholder }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: time ? "time" : "text",
            size: time ? void 0 : 1,
            "aria-label": part.label,
            value: part.value,
            disabled: off,
            placeholder,
            onChange: (event) => onChange?.(part.id, event.target.value),
            className: cn(type, "w-full min-w-0 bg-transparent outline-none [grid-area:1/1] [&::-webkit-calendar-picker-indicator]:hidden", muted && "text-muted-foreground")
          }
        )
      ] })
    ] });
  };
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "automation-sentence", className: cn("w-full min-w-0 max-w-lg rounded-2xl border border-border bg-card", className), children: [
    title != null ? /* @__PURE__ */ jsx("div", { className: "px-4 pt-3 text-xs font-medium text-muted-foreground", children: title }) : null,
    /* @__PURE__ */ jsx("span", { id: sentenceId, hidden: true, children: parts.map(spoken).join("") }),
    /* @__PURE__ */ jsx("div", { role: "group", "aria-labelledby": sentenceId, className: cn("min-w-0 break-words px-4 py-2 text-base leading-10 md:text-sm", muted ? "text-muted-foreground" : "text-foreground"), children: parts.map((part, index) => {
      if (typeof part === "string") {
        const taken = index > 0 && typeof parts[index - 1] !== "string" ? CLOSING.exec(part)?.[0].length ?? 0 : 0;
        return /* @__PURE__ */ jsx(Fragment, { children: part.slice(taken) }, index);
      }
      const next = parts[index + 1];
      const punctuation = typeof next === "string" ? CLOSING.exec(next)?.[0] : void 0;
      return /* @__PURE__ */ jsxs("span", { className: cn("ml-0.5 inline-flex max-w-full items-center whitespace-nowrap align-middle leading-5", punctuation ? void 0 : "mr-0.5"), children: [
        slot(part),
        punctuation ? /* @__PURE__ */ jsx("span", { className: "shrink-0 pl-px", children: punctuation }) : null
      ] }, part.id);
    }) }),
    onEnabledChange || lastRun != null ? /* @__PURE__ */ jsxs("div", { className: "flex min-h-11 flex-wrap items-center justify-between gap-2 border-t border-hairline px-4 py-2", children: [
      onEnabledChange ? /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2 text-xs font-medium text-soft", children: [
        /* @__PURE__ */ jsx(Switch, { checked: enabled ?? false, onCheckedChange: onEnabledChange, disabled, label: L.toggle }),
        enabled ? L.on : L.off
      ] }) : /* @__PURE__ */ jsx("span", {}),
      lastRun != null ? /* @__PURE__ */ jsx("span", { className: "min-w-0 text-xs tabular-nums text-muted-foreground", children: lastRun }) : null
    ] }) : null
  ] });
}

export { AutomationSentence };
//# sourceMappingURL=chunk-N5IVDRBA.js.map
//# sourceMappingURL=chunk-N5IVDRBA.js.map