"use client";
import { glide } from './chunk-724LP756.js';
import { NavStateIndicator } from './chunk-4JFTWETT.js';
import { useSlidingPill } from './chunk-GNFVI3UV.js';
import { focusTarget } from './chunk-QARZFBXF.js';
import { cn } from './chunk-QPQLRDFA.js';
import { prefersReducedMotion } from './chunk-LDSQY7D7.js';
import { useState, useEffect } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

function SectionNav({ items, offset = 112, label = "Sections", hrefFor, onNavigate, className }) {
  const [active, setActive] = useState(items[0]?.id ?? null);
  const pill = useSlidingPill(".nav-item.active", [active, items.length]);
  const ids = items.map((item) => item.id).join("\n");
  const nested = items.some((item) => item.level);
  const press = (id, event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    onNavigate?.(id, event);
    if (event.defaultPrevented) return;
    if (!hrefFor) return glide(event);
    event.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    focusTarget(target);
    target.scrollIntoView?.({ block: "start", behavior: prefersReducedMotion() ? "instant" : "smooth" });
  };
  useEffect(() => {
    if (!ids) return;
    const inBand = /* @__PURE__ */ new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        if (nested) {
          for (const e of entries) e.isIntersecting ? inBand.add(e.target) : inBand.delete(e.target);
          const top = [...inBand].filter((el) => ![...inBand].some((other) => other !== el && el.contains(other))).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
          if (top) setActive(top.id);
          return;
        }
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      {
        // Shrink the viewport to a band just under the header: without it a
        // section counts as visible while it is still behind the navbar.
        rootMargin: `-${offset}px 0px -55% 0px`,
        threshold: 0
      }
    );
    for (const id of ids.split("\n")) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids, offset, nested]);
  if (items.length === 0) return null;
  return /* @__PURE__ */ jsx("nav", { "aria-label": label, className, children: /* @__PURE__ */ jsxs("ul", { ref: pill.containerRef, className: "relative m-0 flex list-none flex-col gap-0.5 p-0", children: [
    /* @__PURE__ */ jsx("li", { ref: pill.pillRef, "aria-hidden": "true", role: "presentation", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
    items.map((item) => {
      const isActive = item.id === active;
      return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
        "a",
        {
          href: hrefFor ? hrefFor(item.id) : `#${item.id}`,
          onClick: (event) => press(item.id, event),
          style: item.level ? { "--nav-depth": item.level } : void 0,
          "aria-current": isActive ? "true" : void 0,
          className: cn(
            "nav-item justify-between gap-2",
            isActive && "active"
          ),
          children: [
            /* @__PURE__ */ jsx(NavStateIndicator, { active: isActive }),
            /* @__PURE__ */ jsx("span", { className: "truncate", title: item.label, children: item.label }),
            item.count !== void 0 && /* @__PURE__ */ jsx(
              "span",
              {
                className: cn(
                  "shrink-0 text-2xs tabular-nums",
                  isActive ? "text-foreground" : "text-muted-foreground"
                ),
                children: item.count
              }
            )
          ]
        }
      ) }, item.id);
    })
  ] }) });
}

export { SectionNav };
//# sourceMappingURL=chunk-MVVQMJ4A.js.map
//# sourceMappingURL=chunk-MVVQMJ4A.js.map