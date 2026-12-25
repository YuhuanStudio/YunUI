"use client";
import { Switch } from './chunk-WSEQ255F.js';
import { Picker } from './chunk-YKQK7MOM.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { fieldBoxClass } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useId, Fragment } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var LABELS = { on: "On", off: "Off", toggle: "Run this automation" };
var width = (text) => Array.from(text).reduce((sum, c) => sum + (c.codePointAt(0) > 11903 ? 2 : 1), 0);
var spoken = (part) => {
  if (typeof part === "string") return part;
  if ("options" in part) return part.options.find((option) => option.value === part.value)?.label ?? part.value;
  return part.value || ("placeholder" in part ? part.placeholder : void 0) || part.label;
};
var VALUE = "[&_button]:border-transparent [&_button]:bg-hover [&_button]:text-base [&_button]:font-medium md:[&_button]:text-sm";
function AutomationSentence({ parts, onChange, title, enabled = false, onEnabledChange, lastRun, disabled, labels, className }) {
  const L = mergeLabels(LABELS, labels);
  const sentenceId = useId();
  const off = disabled || !onChange;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "automation-sentence", className: cn("w-full min-w-0 max-w-lg rounded-2xl border border-border bg-card", className), children: [
    title != null ? /* @__PURE__ */ jsx("div", { className: "px-4 pt-3 text-xs font-medium text-muted-foreground", children: title }) : null,
    /* @__PURE__ */ jsx("span", { id: sentenceId, hidden: true, children: parts.map(spoken).join("") }),
    /* @__PURE__ */ jsx("div", { role: "group", "aria-labelledby": sentenceId, className: "min-w-0 break-words px-4 py-2 text-base leading-10 text-foreground md:text-sm", children: parts.map((part, index) => {
      if (typeof part === "string") return /* @__PURE__ */ jsx(Fragment, { children: part }, index);
      if ("options" in part) {
        return /* @__PURE__ */ jsx(
          Picker,
          {
            size: "sm",
            panelWidth: "auto",
            "aria-label": part.label,
            disabled: off,
            options: part.icon ? part.options.map((option) => ({ ...option, icon: option.icon ?? part.icon })) : part.options,
            value: part.value,
            onChange: (value) => onChange?.(part.id, value),
            className: cn("mx-0.5 inline-block w-fit max-w-full align-middle leading-5", VALUE)
          },
          part.id
        );
      }
      const time = part.kind === "time";
      return /* @__PURE__ */ jsxs("span", { className: cn(fieldBoxClass({ size: "sm", disabled: off }), "mx-0.5 inline-flex w-fit max-w-full gap-1.5 border-transparent bg-hover px-3 align-middle leading-5"), children: [
        part.icon != null ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex shrink-0 text-muted-foreground [&_svg]:size-3.5", children: part.icon }) : null,
        /* @__PURE__ */ jsx(
          "input",
          {
            type: time ? "time" : "text",
            "aria-label": part.label,
            value: part.value,
            disabled: off,
            placeholder: time ? void 0 : part.placeholder,
            onChange: (event) => onChange?.(part.id, event.target.value),
            className: "min-w-0 max-w-full bg-transparent text-base font-medium outline-none md:text-sm [&::-webkit-calendar-picker-indicator]:hidden",
            style: time ? void 0 : { width: `${Math.max(6, width(part.value || part.placeholder || "")) + 1}ch` }
          }
        )
      ] }, part.id);
    }) }),
    onEnabledChange || lastRun != null ? /* @__PURE__ */ jsxs("div", { className: "flex min-h-11 flex-wrap items-center justify-between gap-2 border-t border-hairline px-4 py-2", children: [
      onEnabledChange ? /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2 text-xs font-medium text-soft", children: [
        /* @__PURE__ */ jsx(Switch, { checked: enabled, onCheckedChange: onEnabledChange, disabled, label: L.toggle }),
        enabled ? L.on : L.off
      ] }) : /* @__PURE__ */ jsx("span", {}),
      lastRun != null ? /* @__PURE__ */ jsx("span", { className: "min-w-0 text-xs tabular-nums text-muted-foreground", children: lastRun }) : null
    ] }) : null
  ] });
}

export { AutomationSentence };
//# sourceMappingURL=chunk-HWN6C32C.js.map
//# sourceMappingURL=chunk-HWN6C32C.js.map