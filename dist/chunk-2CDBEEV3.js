"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function SettingRow({ title, description, control, stack = true, divider = true, className }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-stack": stack ? "sm" : "never",
      className: cn(
        "flex gap-4",
        divider ? "py-3 border-b border-border last:border-0" : "py-3.5",
        stack ? "flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4" : "items-center justify-between",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("div", { className: "text-sm font-medium", children: title }),
          description && /* @__PURE__ */ jsx("div", { className: "text-xs text-(--text-tertiary) mt-0.5 leading-relaxed whitespace-normal wrap-break-word", children: description })
        ] }),
        control != null && /* @__PURE__ */ jsx("div", { className: cn(stack ? "min-w-0 sm:max-w-[60%] sm:shrink-0 [&>*]:max-w-full" : "shrink-0"), children: control })
      ]
    }
  );
}
function SettingsGroup({ title, footer, action, children, className }) {
  return /* @__PURE__ */ jsxs("section", { className: cn("flex flex-col gap-2", className), children: [
    (title != null || action != null) && /* @__PURE__ */ jsxs("div", { className: "flex min-h-6 items-end justify-between gap-3 px-1", children: [
      title != null && /* @__PURE__ */ jsx("h3", { className: "text-xs font-medium text-muted-foreground", children: title }),
      action
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex-1 rounded-2xl border border-border bg-muted/30 px-4", children }),
    footer != null && /* @__PURE__ */ jsx("p", { className: "px-1 text-xs leading-relaxed text-(--text-tertiary)", children: footer })
  ] });
}

export { SettingRow, SettingsGroup };
//# sourceMappingURL=chunk-2CDBEEV3.js.map
//# sourceMappingURL=chunk-2CDBEEV3.js.map