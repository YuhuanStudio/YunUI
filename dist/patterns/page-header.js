"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { cn } from '../lib/cn.js';

function PageHeader({ title, description, actions, className }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("h1", { className: "heading-xl", children: title }),
      description && /* @__PURE__ */ jsx("p", { className: "text-body mt-1", children: description })
    ] }),
    actions && /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2 shrink-0", children: actions })
  ] });
}

export { PageHeader };
//# sourceMappingURL=page-header.js.map
//# sourceMappingURL=page-header.js.map