"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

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
      "data-yunui": "model-manager-card",
      "data-selected": selected || void 0,
      className: cn("rounded-2xl border border-border bg-card p-4", selected && "border-edge bg-muted-soft", className),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-start gap-3", children: [
          selectSlot && /* @__PURE__ */ jsx("div", { className: "flex h-9 shrink-0 items-center", children: selectSlot }),
          icon && /* @__PURE__ */ jsx("div", { className: "shrink-0", children: icon }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-36 flex-1", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1", children: [
              /* @__PURE__ */ jsx("span", { className: "min-w-0 break-words text-sm font-semibold leading-5", children: name }),
              nameBadges
            ] }),
            ids && /* @__PURE__ */ jsx("div", { className: "mt-1 flex flex-wrap items-center gap-1", children: ids })
          ] }),
          actions && /* @__PURE__ */ jsx("div", { className: "-mr-1.5 -mt-1 ml-auto flex shrink-0 items-center gap-0.5 text-muted-foreground", children: actions })
        ] }),
        fields && fields.length > 0 && /* @__PURE__ */ jsx("dl", { className: "m-0 mt-4 flex flex-col gap-1.5 text-ui", children: fields.map((f, i) => /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-baseline justify-between gap-x-4", children: [
          /* @__PURE__ */ jsx("dt", { className: "text-muted-foreground", children: f.label }),
          /* @__PURE__ */ jsx("dd", { className: "m-0 ml-auto min-w-0 break-words text-right tabular-nums", children: f.value })
        ] }, i)) }),
        capabilities && /* @__PURE__ */ jsxs("div", { className: "mt-3", children: [
          capabilities.label && /* @__PURE__ */ jsx("div", { className: "mb-1.5 text-xs text-muted-foreground", children: capabilities.label }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1.5", children: capabilities.value })
        ] })
      ]
    }
  );
}
var model_manager_card_default = ModelManagerCard;

export { ModelManagerCard, model_manager_card_default };
//# sourceMappingURL=chunk-SN7C35WE.js.map
//# sourceMappingURL=chunk-SN7C35WE.js.map