"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function SettingRow({ title, description, control, stack = true, divider = true, className }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-stack": stack ? "sm" : "never",
      className: cn(
        "flex min-h-11 gap-4 py-3",
        divider && "border-b border-hairline last:border-0",
        stack ? "flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4" : "items-center justify-between",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("div", { className: "break-words text-ui font-medium", children: title }),
          description && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground whitespace-normal wrap-break-word", children: description })
        ] }),
        control != null && /* @__PURE__ */ jsx("div", { className: cn(stack ? "min-w-0 sm:max-w-[60%] sm:shrink-0 [&>*]:max-w-full" : "shrink-0"), children: control })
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
    /* @__PURE__ */ jsx("div", { className: "flex-1 rounded-2xl border border-border bg-muted-soft px-4", children }),
    footer != null && /* @__PURE__ */ jsx("p", { className: "m-0 px-1 text-xs text-muted-foreground", children: footer })
  ] });
}

export { SettingRow, SettingsGroup };
//# sourceMappingURL=chunk-JCFDZCYP.js.map
//# sourceMappingURL=chunk-JCFDZCYP.js.map