"use client";
import { fetched } from './chunk-A2RTK36L.js';
import { Button } from './chunk-S4D5EDBC.js';
import { IconAction } from './chunk-OKETOVS5.js';
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { isValidElement } from 'react';
import { Ellipsis } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var isList = (actions) => Array.isArray(actions) && actions.length > 0 && actions.every((a) => !!a && typeof a === "object" && !isValidElement(a) && "label" in a);
var Menu = /* @__PURE__ */ fetched(
  () => import('./parts/patterns/page-header-menu.js').then((m) => m.PageHeaderMenu),
  ({ label }) => /* @__PURE__ */ jsx(MoreButton, { label })
);
function MoreButton({ label }) {
  return /* @__PURE__ */ jsx(IconAction, { label, size: "lg", className: "pointer-coarse:size-11", children: /* @__PURE__ */ jsx(Ellipsis, { "aria-hidden": true }) });
}
function ActionButton({ action }) {
  const { Link } = useYunUI();
  const { label, icon, href, onSelect, primary, danger, reason } = action;
  const off = action.disabled || !!reason;
  const look = {
    variant: primary ? danger ? "destructive" : "primary" : "ghost",
    className: !primary && danger ? "text-error" : void 0,
    disabled: off,
    disabledReason: reason,
    onClick: onSelect
  };
  const words = /* @__PURE__ */ jsxs(Fragment, { children: [
    icon != null && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex [&>svg]:size-4", children: icon }),
    label
  ] });
  return href && !off ? /* @__PURE__ */ jsx(Button, { ...look, asChild: true, children: /* @__PURE__ */ jsx(Link, { href, children: words }) }) : /* @__PURE__ */ jsx(Button, { type: "button", ...look, children: words });
}
function PageHeader({ title, mark, description, actions, moreLabel = "More", className }) {
  const marked = mark != null && /* @__PURE__ */ jsx("span", { "data-yunui": "page-mark", className: "flex h-[1.8125rem] shrink-0 items-center text-muted-foreground [&>img]:size-7 [&>svg]:size-5", children: mark });
  if (isList(actions)) {
    const rest = actions.filter((a) => !a.primary);
    return /* @__PURE__ */ jsx("div", { className: cn("@container w-full min-w-0", className), children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[auto_minmax(0,1fr)_auto] items-start", children: [
      marked && /* @__PURE__ */ jsx("div", { className: "me-3", children: marked }),
      /* @__PURE__ */ jsx("h1", { className: "heading-lg col-start-2 row-start-1 m-0 min-w-0 break-words", children: title }),
      /* @__PURE__ */ jsxs("div", { "data-yunui": "page-actions", className: "col-start-3 row-start-1 ms-3 flex items-center justify-end gap-2", children: [
        actions.map((action) => /* @__PURE__ */ jsx("span", { className: action.primary ? "contents" : "hidden @xl:contents", children: /* @__PURE__ */ jsx(ActionButton, { action }) }, action.key)),
        rest.length > 0 && /* @__PURE__ */ jsx("span", { className: "flex @xl:hidden", children: /* @__PURE__ */ jsx(Menu, { actions: rest, label: moreLabel }) })
      ] }),
      description && /* @__PURE__ */ jsx("p", { className: "text-body col-start-2 col-end-4 m-0 mt-1 @xl:col-end-3", children: description })
    ] }) });
  }
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 gap-3", children: [
      marked,
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("h1", { className: "heading-lg m-0 break-words", children: title }),
        description && /* @__PURE__ */ jsx("p", { className: "text-body m-0 mt-1", children: description })
      ] })
    ] }),
    actions && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-2 sm:shrink-0", children: actions })
  ] });
}

export { PageHeader };
//# sourceMappingURL=chunk-RTJ6D4OW.js.map
//# sourceMappingURL=chunk-RTJ6D4OW.js.map