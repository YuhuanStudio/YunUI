"use client";
import { Field } from './chunk-WBBFCESE.js';
import { cn } from './chunk-C6SLNSSK.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var Inspector = /* @__PURE__ */ React.forwardRef(function Inspector2({ title, action, className, children, ...props }, ref) {
  const titleId = React.useId();
  return /* @__PURE__ */ jsxs("section", { ref, "aria-labelledby": title != null ? titleId : void 0, "data-yunui": "inspector", className: cn("w-full max-w-64 in-data-[yunui=split-pane]:max-w-none in-data-resizable:max-w-none overflow-hidden rounded-2xl border border-border bg-card text-foreground", className), ...props, children: [
    title != null || action != null ? /* @__PURE__ */ jsxs("header", { className: "flex min-h-8 items-center justify-between gap-2 pl-3 pr-2 pt-2", children: [
      /* @__PURE__ */ jsx("span", { id: titleId, className: "min-w-0 truncate text-ui font-semibold", children: title }),
      action
    ] }) : null,
    /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-4 px-3 pb-3 pt-2", children })
  ] });
});
function InspectorSection({ title, columns = 2, className, children, ...props }) {
  const titleId = React.useId();
  return /* @__PURE__ */ jsxs("div", { role: "group", "aria-labelledby": title != null ? titleId : void 0, className, ...props, children: [
    title != null ? /* @__PURE__ */ jsx("div", { id: titleId, className: "mb-2 text-2xs font-medium text-muted-foreground", children: title }) : null,
    /* @__PURE__ */ jsx("div", { className: cn("grid items-start gap-2", columns === 2 ? "grid-cols-2" : "grid-cols-1"), children })
  ] });
}
function InspectorRow({ className, controlClassName, children, ...props }) {
  const box = cn("w-32 min-w-20 shrink", controlClassName);
  return /* @__PURE__ */ jsx(Field, { ...props, layout: "row", className: cn("col-span-full [&>div]:gap-3 [&>div>div]:basis-auto [&>div>span]:min-w-20 [&>div>span]:shrink-[9999] [&_label]:text-xs [&_label]:font-normal [&_label]:text-muted-foreground [&>div]:py-1", className), children: typeof children === "function" ? (control) => /* @__PURE__ */ jsx("div", { className: box, children: children(control) }) : /* @__PURE__ */ jsx("div", { className: cn("flex justify-end", box), children }) });
}

export { Inspector, InspectorRow, InspectorSection };
//# sourceMappingURL=chunk-G7WMLJ6I.js.map
//# sourceMappingURL=chunk-G7WMLJ6I.js.map