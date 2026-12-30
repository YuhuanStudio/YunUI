"use client";
import { iconActionClass, IconAction } from './chunk-OKETOVS5.js';
import { isValidElement } from 'react';
import { jsx } from 'react/jsx-runtime';

var isMediaActions = (value) => Array.isArray(value) && value.every((one) => !!one && typeof one === "object" && !isValidElement(one) && "label" in one && "icon" in one);
function MediaActions({ actions, size, tone }) {
  return actions.map((action) => action.href !== void 0 ? /* @__PURE__ */ jsx("a", { href: action.href, "aria-label": action.label, title: action.label, className: iconActionClass(size, tone, "hit-area pointer-coarse:after:h-11!"), children: /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "contents", children: action.icon }) }, action.key) : /* @__PURE__ */ jsx(IconAction, { label: action.label, size, tone, onClick: action.onSelect, children: /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "contents", children: action.icon }) }, action.key));
}

export { MediaActions, isMediaActions };
//# sourceMappingURL=chunk-5BIOJQHA.js.map
//# sourceMappingURL=chunk-5BIOJQHA.js.map