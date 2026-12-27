"use client";
import { SplitHandle } from './chunk-ULY7VOVU.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useState, useRef } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function WorkspaceLayout({
  list,
  detail,
  detailWidth = 360,
  stackDetail = false,
  scroll = false,
  detailLabel,
  resizable = false,
  width,
  onWidthChange,
  detailMin = 240,
  detailMax = 640,
  resizeLabel = "Resize inspector",
  className
}) {
  const [own, setOwn] = useState();
  const held = resizable ? width ?? own ?? detailWidth : detailWidth;
  const box = useRef(null);
  const write = (size, glide = false) => {
    box.current?.toggleAttribute("data-glide", glide);
    box.current?.style.setProperty("--workspace-detail-width", `${size}px`);
  };
  const commit = (size) => {
    write(size, size !== held);
    setOwn(size);
    onWidthChange?.(size);
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: box,
      "data-yunui": "workspace-layout",
      className: cn("flex min-w-0 flex-col gap-4 xl:min-h-0 xl:flex-row", resizable && "xl:gap-0", scroll && "xl:h-full", className),
      style: { "--workspace-detail-width": `${held}px` },
      children: [
        /* @__PURE__ */ jsx("div", { "data-slot": "list", className: cn("min-w-0 xl:flex-1", scroll && "xl:min-h-0 xl:overflow-y-auto"), children: list }),
        resizable && /* @__PURE__ */ jsx(SplitHandle, { className: "hidden w-4 xl:block", label: resizeLabel, value: held, min: detailMin, max: detailMax, grow: -1, rest: detailWidth, onLive: write, onCommit: commit }),
        /* @__PURE__ */ jsx(
          "aside",
          {
            "data-slot": "detail",
            "data-resizable": resizable ? "" : void 0,
            "aria-label": detailLabel,
            className: cn(
              "min-w-0 xl:block xl:w-(--workspace-detail-width) xl:shrink-0 motion-safe:in-data-glide:transition-[width] motion-safe:in-data-glide:duration-(--dur-base) motion-safe:in-data-glide:ease-(--ease-standard)",
              stackDetail ? "block" : "hidden",
              scroll && "xl:min-h-0 xl:overflow-y-auto"
            ),
            children: detail
          }
        )
      ]
    }
  );
}
function GroupLabel({ title, description, action, as: Title = "h3", className }) {
  return (
    // Always 36px: with or without a caption or a button, the cards under two labels start on one line.
    /* @__PURE__ */ jsxs("div", { "data-yunui": "group-label", className: cn("flex h-9 items-center justify-between gap-3 px-1 pb-2", className), children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-baseline gap-2", children: [
        /* @__PURE__ */ jsx(Title, { className: "text-label m-0 shrink-0", children: title }),
        description != null ? /* @__PURE__ */ jsx("p", { title: typeof description === "string" ? description : void 0, className: "m-0 min-w-0 truncate text-xs text-muted-foreground", children: description }) : null
      ] }),
      action != null ? /* @__PURE__ */ jsx("div", { className: "shrink-0", children: action }) : null
    ] })
  );
}

export { GroupLabel, WorkspaceLayout };
//# sourceMappingURL=chunk-BFBYK4JX.js.map
//# sourceMappingURL=chunk-BFBYK4JX.js.map