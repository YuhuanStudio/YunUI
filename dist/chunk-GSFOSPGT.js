"use client";
import { iconActionClass, IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { isValidElement } from 'react';
import { Download } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

var isMediaActions = (value) => Array.isArray(value) && value.every((one) => !!one && typeof one === "object" && !isValidElement(one) && "label" in one && "icon" in one);
function MediaActions({ actions, size, tone, className }) {
  return actions.map((action) => action.href !== void 0 ? /* @__PURE__ */ jsx("a", { href: action.href, "aria-label": action.label, title: action.label, className: iconActionClass(size, tone, cn("hit-area pointer-coarse:after:h-11!", className)), children: /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "contents", children: action.icon }) }, action.key) : /* @__PURE__ */ jsx(IconAction, { label: action.label, size, tone, onClick: action.onSelect, className, children: /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "contents", children: action.icon }) }, action.key));
}
var mediaTime = (s) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
};
function MediaDownload({ href, name, label, className }) {
  return /* @__PURE__ */ jsx("a", { href, download: name, "aria-label": label, title: label, className, children: /* @__PURE__ */ jsx(Download, { size: 14, "aria-hidden": true }) });
}

export { MediaActions, MediaDownload, isMediaActions, mediaTime };
//# sourceMappingURL=chunk-GSFOSPGT.js.map
//# sourceMappingURL=chunk-GSFOSPGT.js.map