"use client";
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { useSlidingPill } from './chunk-CXJJZG64.js';
import { IconAction } from './chunk-XYEYUS2E.js';
import { useYunUI } from './chunk-EEWQJM6B.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useEffect, useMemo } from 'react';
import { PanelLeftClose, X } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

function matchStrength(item, currentPath, homeHref) {
  let best = -1;
  for (const prefix of [item.href, ...item.match ?? []]) {
    if (currentPath === prefix) best = Math.max(best, prefix.length);
    else if (prefix !== homeHref && currentPath.startsWith(prefix.replace(/\/$/, "") + "/")) {
      best = Math.max(best, prefix.length);
    }
  }
  return best;
}
function Sidebar({
  appName,
  logoSrc = "/favicon.ico",
  homeHref = "/",
  sections,
  currentPath = "",
  isOpen = false,
  onClose,
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  footer,
  footerItems,
  closeLabel = "Close",
  loading = false,
  scrollStorageKey = "yunui-sidebar-scroll",
  layout = "fixed",
  header,
  children,
  className,
  role = "navigation",
  ariaLabel = "Main navigation"
}) {
  const { Link, Image } = useYunUI();
  const navRef = useRef(null);
  const navPill = useSlidingPill(".nav-item.active", [currentPath, loading]);
  const footerPill = useSlidingPill(".nav-item.active", [currentPath, loading]);
  const Outer = role === "navigation" ? "nav" : "aside";
  const Inner = role === "navigation" ? "div" : "nav";
  const renderItem = (item) => {
    const active = strongestMatch >= 0 && matchStrength(item, currentPath, homeHref) === strongestMatch;
    const Icon = item.icon;
    const content = /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(NavStateIndicator, { active }),
      Icon && /* @__PURE__ */ jsx(Icon, { size: 14, "aria-hidden": true, className: "shrink-0" }),
      /* @__PURE__ */ jsx("span", { className: "flex-1 min-w-0 truncate", title: item.label, children: item.label })
    ] });
    const itemClass = cn("nav-item", active && "active");
    const current = active ? "page" : void 0;
    return onNavigate ? /* @__PURE__ */ jsx(
      "a",
      {
        href: item.href,
        "aria-current": current,
        onClick: (e) => {
          e.preventDefault();
          onNavigate(item.href);
          onClose?.();
        },
        className: itemClass,
        children: content
      },
      item.href
    ) : /* @__PURE__ */ jsx(Link, { href: item.href, "aria-current": current, onClick: () => onClose?.(), className: itemClass, children: content }, item.href);
  };
  useEffect(() => {
    if (!isOpen || !onClose || layout !== "fixed") return;
    const onKey = (e) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, onClose, layout]);
  const strongestMatch = useMemo(
    () => sections.reduce(
      (best, section) => section.items.reduce((inner, item) => Math.max(inner, matchStrength(item, currentPath, homeHref)), best),
      (footerItems ?? []).reduce((best, item) => Math.max(best, matchStrength(item, currentPath, homeHref)), -1)
    ),
    [sections, footerItems, currentPath, homeHref]
  );
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const saved = sessionStorage.getItem(scrollStorageKey);
    if (saved) nav.scrollTop = parseInt(saved, 10);
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        sessionStorage.setItem(scrollStorageKey, String(nav.scrollTop));
      });
    };
    nav.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      nav.removeEventListener("scroll", onScroll);
    };
  }, [scrollStorageKey]);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    layout === "fixed" && isOpen && /* @__PURE__ */ jsx(
      "div",
      {
        className: "fixed inset-0 bg-black/20 z-40 lg:hidden",
        onClick: onClose,
        "aria-hidden": "true"
      }
    ),
    /* @__PURE__ */ jsxs(
      Outer,
      {
        role: role === "navigation" ? void 0 : role,
        "aria-label": ariaLabel,
        className: cn(
          "min-w-64 w-64 bg-(--bg-window) border-r border-hairline flex flex-col",
          layout === "fixed" ? "fixed inset-y-0 left-0 z-50 h-dvh transition-[translate,visibility] duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none" : "relative z-0 h-full min-w-0 w-full",
          layout === "fixed" && (isOpen ? "translate-x-0" : collapsed ? "-translate-x-full invisible" : "-translate-x-full max-lg:invisible lg:translate-x-0"),
          className
        ),
        children: [
          header !== void 0 ? header : /* @__PURE__ */ jsx("div", { className: "shrink-0 p-3", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
            /* @__PURE__ */ jsxs(Link, { href: homeHref, className: "flex min-h-11 flex-1 min-w-0 items-center gap-2 rounded-xl pl-(--row-x) pr-(--row-x) hover:bg-hover transition-colors duration-(--dur-base) focus-ring-inset", children: [
              /* @__PURE__ */ jsx(Image, { src: logoSrc, alt: "", width: 28, height: 28, className: "shrink-0" }),
              /* @__PURE__ */ jsx("span", { className: "truncate text-base font-semibold", title: appName, children: appName })
            ] }),
            onToggleCollapse && /* @__PURE__ */ jsx(IconAction, { label: closeLabel, size: "lg", onClick: onToggleCollapse, className: "max-lg:hidden", children: /* @__PURE__ */ jsx(PanelLeftClose, {}) }),
            onClose && /* @__PURE__ */ jsx(IconAction, { label: closeLabel, size: "lg", onClick: onClose, className: "lg:hidden", children: /* @__PURE__ */ jsx(X, {}) })
          ] }) }),
          children != null ? /* @__PURE__ */ jsx("div", { className: "flex min-h-0 flex-1 flex-col", children }) : /* @__PURE__ */ jsxs(
            Inner,
            {
              ref: (node) => {
                navRef.current = node;
                navPill.containerRef.current = node;
              },
              className: "relative flex-1 overflow-y-auto py-3 px-3",
              children: [
                /* @__PURE__ */ jsx("span", { ref: navPill.pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
                loading ? /* @__PURE__ */ jsx("div", { className: "space-y-2", children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ jsx("div", { className: "skeleton h-9 rounded-xl" }, i)) }) : sections.map((section, i) => /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-0.5", i > 0 && "mt-2"), children: [
                  section.title && /* @__PURE__ */ jsx("div", { className: "nav-section pl-(--row-x)! pt-2! pb-1!", children: section.title }),
                  section.items.map(renderItem)
                ] }, i))
              ]
            }
          ),
          footerItems && footerItems.length > 0 && !loading && children == null && /* @__PURE__ */ jsxs("div", { ref: footerPill.containerRef, className: "relative flex shrink-0 flex-col gap-0.5 px-3 pb-1", children: [
            /* @__PURE__ */ jsx("span", { ref: footerPill.pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
            footerItems.map(renderItem)
          ] }),
          footer && /* @__PURE__ */ jsx("div", { className: "p-3 shrink-0", children: footer })
        ]
      }
    )
  ] });
}

export { Sidebar };
//# sourceMappingURL=chunk-TIYLSP6I.js.map
//# sourceMappingURL=chunk-TIYLSP6I.js.map