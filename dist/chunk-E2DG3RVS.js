"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function ChatHeader({
  left,
  status,
  actions,
  className,
  children
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-yunui": "chat-header",
      className: cn(
        "flex min-h-[54px] relative z-1 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 bg-background after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-linear-to-b after:from-background after:to-transparent px-3 py-2.5 text-sm sm:h-[62px] sm:flex-nowrap sm:px-6 sm:py-0",
        className
      ),
      children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { className: "flex min-w-0 flex-1 items-center gap-3", children: left }),
        /* @__PURE__ */ jsx("div", { className: "flex min-w-0 items-center gap-2 sm:gap-3", children: status }),
        /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1.5", children: actions })
      ] })
    }
  );
}

export { ChatHeader };
//# sourceMappingURL=chunk-E2DG3RVS.js.map
//# sourceMappingURL=chunk-E2DG3RVS.js.map