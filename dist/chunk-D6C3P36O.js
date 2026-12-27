"use client";
import { cn } from './chunk-QPQLRDFA.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function SettingRow({ title, description, control, stack, divider = true, className }) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-stack": stack === void 0 ? "auto" : stack ? "sm" : "never",
      className: cn(
        "yunui-setting-row flex min-h-11 w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3",
        // design-ok: rows of settings would run together; the card's padding keeps the line off its edges
        divider && "border-b border-hairline last:border-0",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsx("div", { className: "break-words text-ui font-medium", children: title }),
          description && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground whitespace-normal wrap-break-word", children: description })
        ] }),
        control != null && /* @__PURE__ */ jsx("div", { "data-setting-control": "", className: cn("shrink-0 yunui-fit-width", stack !== false && "max-w-full"), children: control })
      ]
    }
  );
}
function SettingsGroup({ title, footer, action, children, className }) {
  return /* @__PURE__ */ jsxs("section", { className: cn("flex flex-col gap-2", className), children: [
    (title != null || action != null) && /* @__PURE__ */ jsxs("div", { className: "flex min-h-6 items-center justify-between gap-3 px-1", children: [
      title != null ? /* @__PURE__ */ jsx("h3", { className: "m-0 text-xs font-medium text-muted-foreground", children: title }) : /* @__PURE__ */ jsx("span", {}),
      action
    ] }),
    /* @__PURE__ */ jsx("div", { className: "flex-1 rounded-2xl border border-border bg-card px-4", children }),
    footer != null && /* @__PURE__ */ jsx("p", { className: "m-0 px-1 text-xs text-muted-foreground", children: footer })
  ] });
}

export { SettingRow, SettingsGroup };
//# sourceMappingURL=chunk-D6C3P36O.js.map
//# sourceMappingURL=chunk-D6C3P36O.js.map