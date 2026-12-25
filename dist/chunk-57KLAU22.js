"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function EmptyState({ icon, title, description, action, size = "default", className }) {
  if (size === "compact")
    return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col items-start gap-2", className), children: [
      icon && /* @__PURE__ */ jsx("div", { className: "flex size-9 items-center justify-center rounded-xl bg-tile text-(--text-tertiary) [&_svg]:size-[18px]", children: icon }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-medium leading-snug", children: title }),
        description && /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs leading-relaxed text-(--text-tertiary)", children: description })
      ] }),
      action
    ] });
  if (size === "inline") {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        "data-yunui": "empty-state",
        "data-size": "inline",
        className: cn("mx-auto flex max-w-[260px] flex-col items-center gap-3 py-6 text-center", className),
        children: [
          icon && /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: "text-(--text-muted) [&_svg]:size-[26px] [&_svg]:stroke-[1.25]", children: icon }),
          /* @__PURE__ */ jsx("p", { className: "m-0 text-[0.8125rem] leading-snug text-(--text-tertiary)", children: title }),
          description && /* @__PURE__ */ jsx("p", { className: "m-0 -mt-1.5 text-[11px] leading-snug text-(--text-tertiary)", children: description }),
          action
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col items-center justify-center py-12 text-center", className), children: [
    icon && /* @__PURE__ */ jsx("div", { className: "text-4xl mb-4", children: icon }),
    /* @__PURE__ */ jsx("h3", { className: "yunui-card-title text-lg font-medium mb-1", children: title }),
    description && /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mb-4 max-w-sm", children: description }),
    action
  ] });
}

export { EmptyState };
//# sourceMappingURL=chunk-57KLAU22.js.map
//# sourceMappingURL=chunk-57KLAU22.js.map