"use client";
import { SplitHandle } from './chunk-ULY7VOVU.js';
import { Chevron, disclosureClass } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var NARROWEST = 260;
var WIDEST = 480;
function GenerationWorkspace({
  controls,
  stage,
  history,
  historyTitle,
  historyActions,
  primaryAction,
  controlsOpen,
  defaultControlsOpen = true,
  onControlsOpenChange,
  resizable = false,
  controlsWidth,
  defaultControlsWidth = 320,
  onControlsWidthChange,
  labels,
  className,
  ...props
}) {
  const [ownOpen, setOwnOpen] = React.useState(defaultControlsOpen);
  const open = controlsOpen ?? ownOpen;
  const [ownWidth, setOwnWidth] = React.useState(defaultControlsWidth);
  const width = controlsWidth ?? ownWidth;
  const grid = React.useRef(null);
  const id = React.useId();
  const keep = (next) => {
    setOwnWidth(next);
    onControlsWidthChange?.(next);
  };
  return /* @__PURE__ */ jsx("div", { ...props, "data-yunui": "generation-workspace", className: cn("@container w-full min-w-0", className), children: /* @__PURE__ */ jsxs(
    "div",
    {
      ref: grid,
      className: "flex min-w-0 flex-col gap-4 @3xl:grid @3xl:grid-cols-[var(--gw-controls)_minmax(0,1fr)] @3xl:grid-rows-[auto_1fr] @3xl:gap-x-6",
      style: { "--gw-controls": `${width}px` },
      children: [
        /* @__PURE__ */ jsxs("div", { className: "contents @3xl:relative @3xl:col-start-1 @3xl:row-span-2 @3xl:row-start-1 @3xl:flex @3xl:min-w-0 @3xl:flex-col @3xl:gap-3 @3xl:self-start", children: [
          /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", "aria-expanded": open, "aria-controls": id, onClick: () => {
              setOwnOpen(!open);
              onControlsOpenChange?.(!open);
            }, className: cn(disclosureClass, "font-medium @3xl:hidden pointer-coarse:min-h-11"), children: [
              /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: labels?.controls ?? "Settings" }),
              /* @__PURE__ */ jsx(Chevron, { open })
            ] }),
            /* @__PURE__ */ jsx("div", { id, "data-yunui": "generation-controls", className: cn("min-w-0 space-y-4 pt-2 @3xl:block @3xl:pt-0", !open && "hidden"), children: controls })
          ] }),
          primaryAction != null && /* @__PURE__ */ jsx("div", { "data-yunui": "generation-action", className: "sticky bottom-0 z-10 order-last flex flex-col gap-2 bg-(--bg-window) pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] @3xl:order-none @3xl:pb-3", children: primaryAction }),
          resizable && // the handle places itself: a box around it stands in the gap between the columns
          /* @__PURE__ */ jsx("div", { className: "absolute inset-y-0 -end-[18px] hidden w-3 @3xl:flex", children: /* @__PURE__ */ jsx(
            SplitHandle,
            {
              label: labels?.resize ?? "Resize settings",
              value: width,
              min: NARROWEST,
              max: WIDEST,
              rest: defaultControlsWidth,
              controls: id,
              onLive: (size) => grid.current?.style.setProperty("--gw-controls", `${size}px`),
              onCommit: keep,
              className: "w-full"
            }
          ) })
        ] }),
        /* @__PURE__ */ jsx("div", { "data-yunui": "generation-stage", className: "order-first min-w-0 @3xl:order-none @3xl:col-start-2 @3xl:row-start-1", children: stage }),
        (history != null || historyTitle != null) && /* @__PURE__ */ jsxs("div", { "data-yunui": "generation-history", className: "min-w-0 @3xl:col-start-2 @3xl:row-start-2", children: [
          (historyTitle != null || historyActions != null) && /* @__PURE__ */ jsxs("div", { className: "mb-2 flex min-h-7 flex-wrap items-center justify-between gap-2", children: [
            /* @__PURE__ */ jsx("div", { className: "min-w-0 text-ui font-medium text-foreground", children: historyTitle }),
            historyActions != null && /* @__PURE__ */ jsx("div", { className: "flex items-center gap-1", children: historyActions })
          ] }),
          history
        ] })
      ]
    }
  ) });
}

export { GenerationWorkspace };
//# sourceMappingURL=chunk-MJ5L4ELI.js.map
//# sourceMappingURL=chunk-MJ5L4ELI.js.map