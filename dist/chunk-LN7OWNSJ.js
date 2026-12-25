"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function MediaInspector({ src, alt, result, boxes, activeId, onActiveChange, labels, caption, className }) {
  const hasBoxes = !!boxes && boxes.length > 0;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "media-inspector", className: cn("grid divide-y divide-hairline overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-2 sm:divide-x sm:divide-y-0", className), children: [
    /* @__PURE__ */ jsxs("section", { className: "min-w-0 p-4", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 mb-2 text-sm font-semibold", children: labels.preview }),
      /* @__PURE__ */ jsxs("div", { className: "relative mx-auto w-fit max-w-full overflow-hidden rounded-lg", children: [
        /* @__PURE__ */ jsx("img", { src, alt, className: "block max-h-80 max-w-full object-contain" }),
        hasBoxes && boxes.map((b) => /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "aria-label": b.label ?? b.id,
            "data-active": activeId === b.id ? "" : void 0,
            onMouseEnter: () => onActiveChange?.(b.id),
            onMouseLeave: () => onActiveChange?.(null),
            onFocus: () => onActiveChange?.(b.id),
            onBlur: () => onActiveChange?.(null),
            onClick: () => onActiveChange?.(b.id),
            className: cn(
              "absolute rounded-sm border border-edge bg-transparent p-0 transition-colors duration-(--dur-fast) focus-ring",
              activeId === b.id && "border-(--color-accent) bg-[color-mix(in_srgb,var(--color-accent)_20%,transparent)]"
            ),
            style: { left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }
          },
          b.id
        ))
      ] }),
      caption != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-2 text-2xs tabular-nums text-muted-foreground", children: caption })
    ] }),
    /* @__PURE__ */ jsxs("section", { className: "min-w-0 p-4", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 mb-2 text-sm font-semibold", children: labels.result }),
      /* @__PURE__ */ jsx("div", { className: "max-h-80 overflow-y-auto break-words text-ui leading-6", children: result }),
      !hasBoxes && labels.noBoxes != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-2 text-2xs text-muted-foreground", children: labels.noBoxes })
    ] })
  ] });
}

export { MediaInspector };
//# sourceMappingURL=chunk-LN7OWNSJ.js.map
//# sourceMappingURL=chunk-LN7OWNSJ.js.map