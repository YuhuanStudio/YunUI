"use client";
import { Badge } from './chunk-4ZX2OXC5.js';
import { fieldBoxClass, TextAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function QuotaRow({ name, subtitle, badges, limits = [], blocked, onBlockedChange, blockLabel, blockText, resumeLabel, resumeText, pausedText, className }) {
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "quota-row", "data-blocked": blocked || void 0, className: cn("flex min-h-11 flex-wrap items-center gap-3 border-b border-hairline py-2 last:border-0", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1 basis-48", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
        /* @__PURE__ */ jsx("span", { title: typeof name === "string" ? name : void 0, className: cn("min-w-0 truncate text-ui font-medium", blocked && "text-muted-foreground"), children: name }),
        blocked && /* @__PURE__ */ jsx(Badge, { variant: "warning", children: pausedText ?? "Paused" }),
        badges
      ] }),
      subtitle != null && /* @__PURE__ */ jsx("p", { className: "m-0 truncate text-2xs text-muted-foreground", children: subtitle })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
      limits.map((l) => (
        // the unit is part of the field: a press on it lands in the number
        /* @__PURE__ */ jsxs("label", { className: cn(fieldBoxClass({ size: "sm" }), "w-auto cursor-text gap-1.5 pr-3"), children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "number",
              min: l.min ?? 0,
              step: l.step,
              defaultValue: l.value ?? "",
              placeholder: l.placeholder,
              "aria-label": l.ariaLabel,
              className: cn("h-full min-w-0 rounded-l-full border-0 bg-transparent pl-3 text-base tabular-nums outline-none placeholder:text-muted-foreground md:text-xs", "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none", l.unit != null ? "w-12" : "w-20"),
              onBlur: (e) => l.onCommit(e.target.value === "" ? null : Number(e.target.value))
            },
            l.value ?? ""
          ),
          l.unit != null && /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap text-muted-foreground", children: l.unit })
        ] }, l.id)
      )),
      onBlockedChange && // one width for both words, so the fields of a list stay in one column
      /* @__PURE__ */ jsx(TextAction, { size: "md", "aria-label": blocked ? resumeLabel : blockLabel, onClick: () => onBlockedChange(!blocked), className: "min-w-16 border border-border text-foreground", children: blocked ? resumeText ?? "Resume" : blockText ?? "Pause" })
    ] })
  ] });
}

export { QuotaRow };
//# sourceMappingURL=chunk-XVZHXQUN.js.map
//# sourceMappingURL=chunk-XVZHXQUN.js.map