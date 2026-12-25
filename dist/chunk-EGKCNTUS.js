"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function PageHeader({ title, description, actions, className }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("h1", { className: "heading-lg m-0 break-words", children: title }),
      description && /* @__PURE__ */ jsx("p", { className: "text-body m-0 mt-1", children: description })
    ] }),
    actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-2 sm:shrink-0", children: actions })
  ] });
}

export { PageHeader };
//# sourceMappingURL=chunk-EGKCNTUS.js.map
//# sourceMappingURL=chunk-EGKCNTUS.js.map