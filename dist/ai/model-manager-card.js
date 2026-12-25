"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { cn } from '../lib/cn.js';

function ModelManagerCard({
  icon,
  name,
  nameBadges,
  ids,
  selectSlot,
  actions,
  fields,
  capabilities,
  selected,
  variant = "card",
  className
}) {
  if (variant === "row") {
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "model-manager-row", "data-selected": selected || void 0, className: cn("flex items-center gap-3 py-2 max-sm:flex-wrap", className), children: [
      icon && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: icon }),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5", children: [
          /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-sm", children: name }),
          capabilities && /* @__PURE__ */ jsx("span", { className: "flex shrink-0 items-center gap-1", children: capabilities.value }),
          nameBadges
        ] }),
        ids && /* @__PURE__ */ jsx("div", { className: "mt-0.5 flex min-w-0 flex-wrap items-center gap-1 text-xs text-muted-foreground", children: ids })
      ] }),
      (selectSlot || actions) && /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center gap-1.5 max-sm:basis-full max-sm:justify-end", children: [
        actions && /* @__PURE__ */ jsx("div", { className: "flex items-center gap-0.5 text-muted-foreground", children: actions }),
        selectSlot
      ] })
    ] });
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "card p-5 transition-shadow hover:shadow-md",
        selected && "ring-2 ring-primary/40 bg-muted/30",
        className
      ),
      children: [
        selectSlot && /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2 -mt-2 mb-3 min-h-7", children: [
          /* @__PURE__ */ jsx("div", { className: "flex items-center", children: selectSlot }),
          actions && /* @__PURE__ */ jsx("div", { className: "flex items-center gap-0.5 -mr-1.5 text-muted-foreground", children: actions })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
          icon && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: icon }),
          /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-2", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-x-2 gap-y-1 flex-wrap min-w-0", children: [
                /* @__PURE__ */ jsx("span", { className: "font-semibold leading-tight min-w-0 break-words", children: name }),
                nameBadges
              ] }),
              !selectSlot && actions && /* @__PURE__ */ jsx("div", { className: "shrink-0 -mr-1.5 -mt-1 flex items-center gap-0.5 text-muted-foreground", children: actions })
            ] }),
            ids && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-1 mt-1.5", children: ids })
          ] })
        ] }),
        fields && fields.length > 0 && /* @__PURE__ */ jsx("dl", { className: "grid grid-cols-2 gap-x-4 gap-y-3 mt-4 text-sm", children: fields.map((f, i) => /* @__PURE__ */ jsxs("div", { className: cn("min-w-0", f.full && "col-span-2"), children: [
          /* @__PURE__ */ jsx("dt", { className: "text-[10px] font-medium uppercase tracking-wide text-muted-foreground", children: f.label }),
          /* @__PURE__ */ jsx("dd", { className: "mt-1", children: f.value })
        ] }, i)) }),
        capabilities && /* @__PURE__ */ jsxs("div", { className: "mt-4", children: [
          capabilities.label && /* @__PURE__ */ jsx("div", { className: "text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-1.5", children: capabilities.label }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5", children: capabilities.value })
        ] })
      ]
    }
  );
}
var model_manager_card_default = ModelManagerCard;

export { ModelManagerCard, model_manager_card_default as default };
//# sourceMappingURL=model-manager-card.js.map
//# sourceMappingURL=model-manager-card.js.map