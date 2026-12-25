"use client";
import { useSlidingPill } from './chunk-G6T74ARD.js';
import { useYunUI } from './chunk-PQGWA4C6.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function NavTabs({ tabs, activeKey, onChange, className = "", ariaLabel }) {
  const { Link } = useYunUI();
  const { containerRef, pillRef } = useSlidingPill(".nav-tab.active", [activeKey, tabs.length]);
  return /* @__PURE__ */ jsx("div", { className, children: /* @__PURE__ */ jsxs("nav", { ref: containerRef, className: "yunui-nav-tabs-slide relative flex items-center gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain", "aria-label": ariaLabel, children: [
    /* @__PURE__ */ jsx("span", { ref: pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-underline", "data-ready": "false" }),
    tabs.map((tab) => {
      const active = tab.key === activeKey;
      const cls = `nav-tab h-9 shrink-0 rounded-full ${active ? "active" : ""}`;
      return tab.href ? /* @__PURE__ */ jsx(Link, { href: tab.href, className: cls, "data-no-tap-target": "", "aria-current": active ? "page" : void 0, children: tab.label }, tab.key) : /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "data-no-tap-target": "",
          onClick: () => onChange?.(tab.key),
          className: cls,
          "aria-current": active ? "true" : void 0,
          children: tab.label
        },
        tab.key
      );
    })
  ] }) });
}

export { NavTabs };
//# sourceMappingURL=chunk-6FPSYHLX.js.map
//# sourceMappingURL=chunk-6FPSYHLX.js.map