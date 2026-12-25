"use client";
import { NavStateIndicator } from './chunk-A7H7LLGM.js';
import { useSlidingPill } from './chunk-G6T74ARD.js';
import { IconButton } from './chunk-CAAJ7LMM.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useRef, useMemo, useEffect } from 'react';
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
      Icon && /* @__PURE__ */ jsx(Icon, { size: 18, strokeWidth: 1.75, className: "shrink-0" }),
      /* @__PURE__ */ jsx("span", { className: "flex-1 min-w-0 truncate", children: item.label })
    ] });
    const className2 = `nav-item ${active ? "active" : ""}`;
    return onNavigate ? /* @__PURE__ */ jsx(
      "a",
      {
        href: item.href,
        onClick: (e) => {
          e.preventDefault();
          onNavigate(item.href);
          onClose?.();
        },
        className: className2,
        children: content
      },
      item.href
    ) : /* @__PURE__ */ jsx(Link, { href: item.href, onClick: () => onClose?.(), className: className2, children: content }, item.href);
  };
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
          "min-w-64 w-64 bg-(--bg-window) border-r border-(--border-hairline) flex flex-col",
          layout === "fixed" ? "fixed inset-y-0 left-0 z-50 h-dvh transition-transform duration-(--dur-base) ease-(--ease-standard)" : "relative z-0 h-full min-w-0 w-full",
          layout === "fixed" && (isOpen ? "translate-x-0" : collapsed ? "-translate-x-full" : "-translate-x-full lg:translate-x-0"),
          className
        ),
        children: [
          header !== void 0 ? header : /* @__PURE__ */ jsx("div", { className: "py-3 px-3 shrink-0", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center py-2 pl-0 pr-1 gap-2", children: [
            /* @__PURE__ */ jsxs(Link, { href: homeHref, className: "flex-1 min-w-0 flex items-center gap-2.5 rounded-lg pl-3 pr-3 py-1.5 hover:bg-foreground/5 transition-colors duration-(--dur-base)", children: [
              /* @__PURE__ */ jsx(Image, { src: logoSrc, alt: appName, width: 36, height: 36, className: "shrink-0" }),
              /* @__PURE__ */ jsx("span", { className: "font-semibold text-[18px] truncate", children: appName })
            ] }),
            onToggleCollapse && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("div", { className: "h-4 w-px bg-(--border-hairline) shrink-0" }),
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: onToggleCollapse,
                  className: "hidden lg:flex shrink-0 p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
                  "aria-label": closeLabel,
                  children: /* @__PURE__ */ jsx(PanelLeftClose, { size: 18 })
                }
              )
            ] }),
            onClose && /* @__PURE__ */ jsx(IconButton, { icon: /* @__PURE__ */ jsx(X, { size: 20 }), label: closeLabel, onClick: onClose, className: "lg:hidden" })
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
                loading ? /* @__PURE__ */ jsx("div", { className: "space-y-2", children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ jsx("div", { className: "skeleton h-9 rounded-lg" }, i)) }) : sections.map((section, i) => /* @__PURE__ */ jsxs("div", { className: i > 0 ? "mt-4" : "", children: [
                  section.title && /* @__PURE__ */ jsx("div", { className: "nav-section", children: section.title }),
                  section.items.map(renderItem)
                ] }, i))
              ]
            }
          ),
          footerItems && footerItems.length > 0 && !loading && children == null && /* @__PURE__ */ jsxs("div", { ref: footerPill.containerRef, className: "relative shrink-0 px-3 pb-1", children: [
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
//# sourceMappingURL=chunk-S7ASFUW2.js.map
//# sourceMappingURL=chunk-S7ASFUW2.js.map