"use client";
import { Switch } from './chunk-P5YBJD3U.js';
import { Input } from './chunk-IJPFQWOH.js';
import { cn } from './chunk-HB7CGNBN.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function QuotaRow({ name, subtitle, badges, limits = [], blocked, onBlockedChange, blockLabel, blockText, className }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "quota-row", "data-blocked": blocked || void 0, className: cn("flex flex-wrap items-center gap-3 py-2.5", blocked && "opacity-80", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 basis-48", children: [
      /* @__PURE__ */ jsxs("p", { className: "flex items-center gap-2 truncate text-sm font-medium", children: [
        /* @__PURE__ */ jsx("span", { className: "truncate", children: name }),
        badges
      ] }),
      subtitle != null && /* @__PURE__ */ jsx("p", { className: "truncate text-xs text-muted-foreground", children: subtitle })
    ] }),
    limits.map((l) => /* @__PURE__ */ jsx(
      Input,
      {
        type: "number",
        min: l.min ?? 0,
        step: l.step,
        defaultValue: l.value ?? "",
        placeholder: l.placeholder,
        "aria-label": l.ariaLabel,
        className: "h-8 w-20",
        onBlur: (e) => l.onCommit(e.target.value === "" ? null : Number(e.target.value))
      },
      l.id
    )),
    onBlockedChange && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [
      blockText ?? "Pause",
      /* @__PURE__ */ jsx(Switch, { label: blockLabel ?? "Pause", checked: !!blocked, onCheckedChange: onBlockedChange })
    ] })
  ] });
}

export { QuotaRow };
//# sourceMappingURL=chunk-E4ZT3KRG.js.map
//# sourceMappingURL=chunk-E4ZT3KRG.js.map