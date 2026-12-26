"use client";
import { glide } from './chunk-MNBLPRPU.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { useSlidingPill } from './chunk-22WRFMMH.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useEffect } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

function SectionNav({ items, offset = 112, label = "Sections", className }) {
  const [active, setActive] = useState(items[0]?.id ?? null);
  const pill = useSlidingPill(".nav-item.active", [active, items.length]);
  const ids = items.map((item) => item.id).join("\n");
  useEffect(() => {
    if (!ids) return;
    const observer = new IntersectionObserver(
      (entries) => {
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
  }, [ids, offset]);
  if (items.length === 0) return null;
  return /* @__PURE__ */ jsx("nav", { "aria-label": label, className, children: /* @__PURE__ */ jsxs("ul", { ref: pill.containerRef, className: "relative m-0 flex list-none flex-col gap-0.5 p-0", children: [
    /* @__PURE__ */ jsx("li", { ref: pill.pillRef, "aria-hidden": "true", role: "presentation", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
    items.map((item) => {
      const isActive = item.id === active;
      return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(
        "a",
        {
          href: `#${item.id}`,
          onClick: glide,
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
//# sourceMappingURL=chunk-N3QBUYX4.js.map
//# sourceMappingURL=chunk-N3QBUYX4.js.map