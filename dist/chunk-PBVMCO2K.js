"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function MediaInspector({ src, alt, result, boxes, activeId, onActiveChange, labels, caption, className }) {
  const hasBoxes = !!boxes && boxes.length > 0;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "media-inspector", className: cn("grid gap-3 sm:grid-cols-2", className), children: [
    /* @__PURE__ */ jsxs("section", { className: "min-w-0 rounded-2xl bg-(--bg-elevated) p-3", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 mb-2 text-xs font-medium text-muted-foreground", children: labels.preview }),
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
            className: cn(
              "absolute rounded-sm border border-(--border-strong) bg-transparent p-0 outline-none transition-colors duration-(--dur-fast) focus-visible:outline-2 focus-visible:outline-(--color-accent)",
              activeId === b.id && "bg-[color-mix(in_srgb,var(--color-accent)_25%,transparent)]"
            ),
            style: { left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }
          },
          b.id
        ))
      ] }),
      caption != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-2 text-xs tabular-nums text-muted-foreground", children: caption })
    ] }),
    /* @__PURE__ */ jsxs("section", { className: "min-w-0 rounded-2xl bg-(--bg-elevated) p-3", children: [
      /* @__PURE__ */ jsx("h3", { className: "m-0 mb-2 text-xs font-medium text-muted-foreground", children: labels.result }),
      /* @__PURE__ */ jsx("div", { className: "max-h-80 overflow-y-auto text-[13px] leading-6", children: result }),
      !hasBoxes && labels.noBoxes != null && /* @__PURE__ */ jsx("p", { className: "m-0 mt-2 text-xs text-muted-foreground", children: labels.noBoxes })
    ] })
  ] });
}

export { MediaInspector };
//# sourceMappingURL=chunk-PBVMCO2K.js.map
//# sourceMappingURL=chunk-PBVMCO2K.js.map