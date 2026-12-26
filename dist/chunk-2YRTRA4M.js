"use client";
import { RailContext } from './chunk-Q56XPUAI.js';
import { nameWhenCut } from './chunk-R4YZM4QU.js';
import { useOffScreen } from './chunk-Y2ZBFPJO.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useContext, useRef } from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function NavItem({ label, icon, href, onClick, active = false, expanded, chevron, depth = 0, running = false, runningLabel = "Running", action, className }) {
  const { Link } = useYunUI();
  const tip = useContext(RailContext) && typeof label === "string" ? label : void 0;
  const line = useRef(null);
  const offScreen = useOffScreen(line, running, true);
  const cls = cn("nav-item w-full text-left", active && "active", className);
  const style = depth > 0 ? { "--nav-depth": depth } : void 0;
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { ref: line, className: "nav-state-indicator", "data-active": active ? "true" : "false", "data-running": running ? "true" : void 0, "data-offscreen": offScreen ? "" : void 0, "aria-hidden": "true" }),
    icon,
    /* @__PURE__ */ jsx("span", { className: "yunui-nav-label min-w-0 flex-1 truncate", onPointerEnter: nameWhenCut, children: label }),
    running && /* @__PURE__ */ jsx("span", { className: "sr-only", children: runningLabel }),
    chevron && /* @__PURE__ */ jsx("span", { className: "ml-auto flex shrink-0 items-center", children: chevron })
  ] });
  const row = href ? /* @__PURE__ */ jsx(Link, { href, title: tip, className: cls, style, "aria-current": active ? "page" : void 0, "aria-expanded": expanded, "aria-busy": running || void 0, children: content }) : /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      onClick,
      title: tip,
      className: cls,
      style,
      "aria-current": active ? "true" : void 0,
      "aria-expanded": expanded,
      "aria-busy": running || void 0,
      children: content
    }
  );
  if (action == null) return row;
  return /* @__PURE__ */ jsxs("div", { className: "nav-item-row", children: [
    row,
    /* @__PURE__ */ jsx("div", { className: "nav-item-action", children: action })
  ] });
}

export { NavItem };
//# sourceMappingURL=chunk-2YRTRA4M.js.map
//# sourceMappingURL=chunk-2YRTRA4M.js.map