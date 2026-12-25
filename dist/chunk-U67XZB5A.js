"use client";
import { useYunUI } from './chunk-6ZJVHERB.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function NavItem({ label, icon, href, onClick, active = false, expanded, chevron, depth = 0, className }) {
  const { Link } = useYunUI();
  const cls = cn("nav-item w-full text-left", active && "active", className);
  const style = depth > 0 ? { "--nav-depth": depth } : void 0;
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "nav-state-indicator", "data-active": active ? "true" : "false", "aria-hidden": "true" }),
    icon,
    /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", title: typeof label === "string" ? label : void 0, children: label }),
    chevron && /* @__PURE__ */ jsx("span", { className: "ml-auto flex shrink-0 items-center", children: chevron })
  ] });
  if (href) {
    return /* @__PURE__ */ jsx(Link, { href, className: cls, style, "aria-current": active ? "page" : void 0, "aria-expanded": expanded, children: content });
  }
  return /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      onClick,
      className: cls,
      style,
      "aria-current": active ? "true" : void 0,
      "aria-expanded": expanded,
      children: content
    }
  );
}

export { NavItem };
//# sourceMappingURL=chunk-U67XZB5A.js.map
//# sourceMappingURL=chunk-U67XZB5A.js.map