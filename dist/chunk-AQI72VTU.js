"use client";
import { IDBadge } from './chunk-CP7C4HZP.js';
import { cn } from './chunk-QPQLRDFA.js';
import { Box } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ICON_BOX = {
  row: "size-7 rounded-lg",
  card: "size-10 rounded-xl",
  header: "size-[52px] rounded-2xl"
};
var FALLBACK_GLYPH = { row: 14, card: 18, header: 24 };
var FALLBACK_SIZE = { row: "[&>svg]:size-3.5 [&>img]:size-3.5", card: "[&>svg]:size-4.5 [&>img]:size-4.5", header: "[&>svg]:size-6 [&>img]:size-6" };
var INLINE_HEIGHT = { row: "h-7", card: "h-10", header: "h-[52px]" };
var NAME_CLASS = {
  row: "text-sm font-medium leading-5",
  card: "text-sm font-semibold leading-5",
  header: "heading-lg"
};
function ModelEntity({
  name,
  id,
  icon,
  fallbackIcon,
  eyebrow,
  badges,
  meta,
  size = "row",
  layout = "stacked",
  as = "div",
  truncate,
  className
}) {
  const inline = layout === "inline";
  const clip = inline || (truncate === "id" ? false : truncate ?? size !== "header");
  const clipId = clip || truncate === "id";
  const Name = as;
  const hasIcon = icon !== void 0 && icon !== null && icon !== false;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "model-entity", "data-size": size, "data-layout": layout, className: cn("flex min-w-0 items-center gap-3", inline && cn(INLINE_HEIGHT[size], "gap-2 whitespace-nowrap"), className), children: [
    /* @__PURE__ */ jsx(
      "span",
      {
        "data-yunui": "model-entity-icon",
        "data-fallback": hasIcon ? void 0 : "",
        className: cn(
          "inline-flex shrink-0 items-center justify-center overflow-hidden",
          ICON_BOX[size],
          !hasIcon && cn("bg-tile text-soft", FALLBACK_SIZE[size])
        ),
        children: hasIcon ? icon : fallbackIcon ?? /* @__PURE__ */ jsx(Box, { size: FALLBACK_GLYPH[size], "aria-hidden": "true" })
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: cn("flex min-w-0 flex-1", inline ? "-mx-1 items-center gap-1.5 overflow-hidden px-1" : "flex-col gap-0.5"), children: [
      !inline && size === "header" && eyebrow != null && eyebrow !== false && /* @__PURE__ */ jsx("div", { className: "text-xs leading-4 text-muted-foreground truncate", children: eyebrow }),
      /* @__PURE__ */ jsxs("div", { className: inline ? "contents" : "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ jsx(Name, { title: clip && typeof name === "string" ? name : void 0, className: cn("m-0", inline && typeof name === "string" && name.length > 8 ? "min-w-[8ch]" : "min-w-0", NAME_CLASS[size], clip ? "truncate" : "break-words"), children: name }),
        badges != null && badges !== false && /* @__PURE__ */ jsx("span", { className: "inline-flex shrink-0 items-center gap-1", children: badges })
      ] }),
      id && /* @__PURE__ */ jsx("div", { className: cn(
        "flex min-w-0",
        // a short id is one piece in the badge, so it is told here to end in "…"
        inline && "min-w-[6ch] shrink-[1000] [&>button]:min-w-0 [&>button]:shrink [&>button>span]:min-w-0 [&>button>span>span:first-child]:truncate"
      ), children: /* @__PURE__ */ jsx(IDBadge, { text: id, truncate: clipId, size: size === "header" ? "default" : "sm" }) })
    ] }),
    meta != null && meta !== false && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: meta })
  ] });
}
var model_entity_default = ModelEntity;

export { ModelEntity, model_entity_default };
//# sourceMappingURL=chunk-AQI72VTU.js.map
//# sourceMappingURL=chunk-AQI72VTU.js.map