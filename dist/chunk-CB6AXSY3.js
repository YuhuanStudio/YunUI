"use client";
import { Switch } from './chunk-WSEQ255F.js';
import { Input } from './chunk-DYOAYF5J.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function QuotaRow({ name, subtitle, badges, limits = [], blocked, onBlockedChange, blockLabel, blockText, className }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "quota-row", "data-blocked": blocked || void 0, className: cn("flex min-h-11 flex-wrap items-center gap-3 border-b border-hairline py-2 last:border-0", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 basis-48", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
        /* @__PURE__ */ jsx("span", { title: typeof name === "string" ? name : void 0, className: cn("min-w-0 truncate text-ui font-medium", blocked && "text-muted-foreground"), children: name }),
        badges
      ] }),
      subtitle != null && /* @__PURE__ */ jsx("p", { className: "m-0 truncate text-2xs text-muted-foreground", children: subtitle })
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
        className: "h-7 w-20 rounded-lg px-2.5 tabular-nums md:text-xs",
        onBlur: (e) => l.onCommit(e.target.value === "" ? null : Number(e.target.value))
      },
      `${l.id}:${l.value ?? ""}`
    )),
    onBlockedChange && /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2 text-xs text-muted-foreground", children: [
      blockText ?? "Pause",
      /* @__PURE__ */ jsx(Switch, { label: blockLabel ?? "Pause", checked: !!blocked, onCheckedChange: onBlockedChange })
    ] })
  ] });
}

export { QuotaRow };
//# sourceMappingURL=chunk-CB6AXSY3.js.map
//# sourceMappingURL=chunk-CB6AXSY3.js.map