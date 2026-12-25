"use client";
import { useYunUI } from './chunk-EEWQJM6B.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useEffect } from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function useOffScreen(running) {
  const ref = useRef(null);
  const [off, setOff] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!running || !node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setOff(!entry.isIntersecting));
    observer.observe(node.parentElement ?? node);
    return () => observer.disconnect();
  }, [running]);
  return [ref, running && off];
}
function NavItem({ label, icon, href, onClick, active = false, expanded, chevron, depth = 0, running = false, runningLabel = "Running", action, className }) {
  const { Link } = useYunUI();
  const [line, offScreen] = useOffScreen(running);
  const cls = cn("nav-item w-full text-left", active && "active", className);
  const style = depth > 0 ? { "--nav-depth": depth } : void 0;
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { ref: line, className: "nav-state-indicator", "data-active": active ? "true" : "false", "data-running": running ? "true" : void 0, "data-offscreen": offScreen ? "" : void 0, "aria-hidden": "true" }),
    icon,
    /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", title: typeof label === "string" ? label : void 0, children: label }),
    running && /* @__PURE__ */ jsx("span", { className: "sr-only", children: runningLabel }),
    chevron && /* @__PURE__ */ jsx("span", { className: "ml-auto flex shrink-0 items-center", children: chevron })
  ] });
  const row = href ? /* @__PURE__ */ jsx(Link, { href, className: cls, style, "aria-current": active ? "page" : void 0, "aria-expanded": expanded, "aria-busy": running || void 0, children: content }) : /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      onClick,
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
//# sourceMappingURL=chunk-C2ACBKSH.js.map
//# sourceMappingURL=chunk-C2ACBKSH.js.map