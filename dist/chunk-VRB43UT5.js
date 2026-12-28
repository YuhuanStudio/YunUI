"use client";
import { cn } from './chunk-QPQLRDFA.js';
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
        // status and actions stay at the end also when the left slot is empty and gone
        children == null && "has-[>:first-child:empty]:justify-end",
        className
      ),
      children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { className: "flex min-w-0 flex-1 items-center gap-3 empty:hidden", children: left }),
        /* @__PURE__ */ jsx("div", { className: "flex min-w-0 items-center gap-2 empty:hidden sm:gap-3", children: status }),
        /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1.5 empty:hidden", children: actions })
      ] })
    }
  );
}

export { ChatHeader };
//# sourceMappingURL=chunk-VRB43UT5.js.map
//# sourceMappingURL=chunk-VRB43UT5.js.map