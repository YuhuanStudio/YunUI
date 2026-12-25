"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

var WIDE_CONTROL = "max-sm:has-[>[data-setting-control]_:is(input:not([type=checkbox]):not([type=radio]),textarea,select,[role=combobox],[aria-haspopup=listbox],[role=radiogroup],[role=tablist],[role=slider])]:flex-col max-sm:has-[>[data-setting-control]_:is(input:not([type=checkbox]):not([type=radio]),textarea,select,[role=combobox],[aria-haspopup=listbox],[role=radiogroup],[role=tablist],[role=slider])]:items-stretch max-sm:has-[>[data-setting-control]_:is(input:not([type=checkbox]):not([type=radio]),textarea,select,[role=combobox],[aria-haspopup=listbox],[role=radiogroup],[role=tablist],[role=slider])]:gap-2";
function SettingRow({ title, description, control, stack, divider = true, className }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-stack": stack === void 0 ? "auto" : stack ? "sm" : "never",
      className: cn(
        "flex min-h-11 gap-4 py-3",
        divider && "border-b border-hairline last:border-0",
        stack ? "flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4" : "items-center justify-between",
        stack === void 0 && WIDE_CONTROL,
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("div", { className: "break-words text-ui font-medium", children: title }),
          description && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground whitespace-normal wrap-break-word", children: description })
        ] }),
        control != null && /* @__PURE__ */ jsx("div", { "data-setting-control": "", className: cn(stack === false ? "shrink-0" : "min-w-0 sm:max-w-[60%] sm:shrink-0 [&>*]:max-w-full", stack === void 0 && "shrink-0"), children: control })
      ]
    }
  );
}
function SettingsGroup({ title, footer, action, children, className }) {
  return /* @__PURE__ */ jsxs("section", { className: cn("flex flex-col gap-2", className), children: [
    (title != null || action != null) && /* @__PURE__ */ jsxs("div", { className: "flex min-h-6 items-end justify-between gap-3 px-1", children: [
      title != null && /* @__PURE__ */ jsx("h3", { className: "m-0 text-xs font-medium text-muted-foreground", children: title }),
      action
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex-1 rounded-2xl border border-border bg-card px-4", children }),
    footer != null && /* @__PURE__ */ jsx("p", { className: "m-0 px-1 text-xs text-muted-foreground", children: footer })
  ] });
}

export { SettingRow, SettingsGroup };
//# sourceMappingURL=chunk-C6UBDLFH.js.map
//# sourceMappingURL=chunk-C6UBDLFH.js.map