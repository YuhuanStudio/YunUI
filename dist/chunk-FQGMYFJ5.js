"use client";
import { RailContext } from './chunk-Q56XPUAI.js';
import { nameWhenCut } from './chunk-R4YZM4QU.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { useSlidingPill } from './chunk-22WRFMMH.js';
import { IconAction } from './chunk-MNURJOQA.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useEffect, useMemo } from 'react';
import { PanelLeftClose, X, PanelLeftOpen } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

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
var standsBeside = () => window.matchMedia?.("(min-width: 64rem)").matches === true;
function Sidebar({
  appName,
  logoSrc = "/favicon.ico",
  homeHref = "/",
  sections,
  currentPath = "",
  isOpen = false,
  onClose,
  collapsed = false,
  collapseMode = "offcanvas",
  railHeader,
  railFooter,
  expandLabel = "Expand",
  border = true,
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
  const railable = collapseMode === "rail";
  const rail = railable && collapsed;
  const navRef = useRef(null);
  const navPill = useSlidingPill(".nav-item.active", [currentPath, loading, rail]);
  const footerPill = useSlidingPill(".nav-item.active", [currentPath, loading, rail]);
  const Outer = role === "navigation" ? "nav" : "aside";
  const Inner = role === "navigation" ? "div" : "nav";
  const closeDrawer = () => {
    if (layout !== "fixed" || !standsBeside()) onClose?.();
  };
  const renderItem = (item) => {
    const active = strongestMatch >= 0 && matchStrength(item, currentPath, homeHref) === strongestMatch;
    const Icon = item.icon;
    const content = /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(NavStateIndicator, { active }),
      Icon && /* @__PURE__ */ jsx(Icon, { size: 14, "aria-hidden": true, className: "shrink-0" }),
      !Icon && railable && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "yunui-rail-only w-3.5 shrink-0 justify-center", children: Array.from(item.label)[0] }),
      /* @__PURE__ */ jsx("span", { className: "yunui-nav-label flex-1 min-w-0 truncate", onPointerEnter: nameWhenCut, children: item.label })
    ] });
    const itemClass = cn("nav-item", active && "active");
    const current = active ? "page" : void 0;
    const tip = rail ? item.label : void 0;
    return onNavigate ? /* @__PURE__ */ jsx(
      "a",
      {
        href: item.href,
        title: tip,
        "aria-current": current,
        onClick: (e) => {
          e.preventDefault();
          onNavigate(item.href);
          closeDrawer();
        },
        className: itemClass,
        children: content
      },
      item.href
    ) : /* @__PURE__ */ jsx(Link, { href: item.href, title: tip, "aria-current": current, onClick: closeDrawer, className: itemClass, children: content }, item.href);
  };
  useEffect(() => {
    if (!isOpen || !onClose || layout !== "fixed") return;
    const onKey = (e) => {
      if (e.key !== "Escape" || e.defaultPrevented || standsBeside()) return;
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
  return /* @__PURE__ */ jsxs(RailContext.Provider, { value: rail, children: [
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
          "bg-(--bg-window) flex flex-col",
          border && "border-r border-hairline",
          railable && "yunui-sidebar-rail",
          !rail ? "min-w-64 w-64" : layout === "fixed" ? "min-w-64 w-64 lg:min-w-0 lg:w-[4.125rem]" : "w-[4.125rem] shrink-0",
          layout === "fixed" ? cn("fixed inset-y-0 left-0 z-50 h-dvh duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none", railable ? "transition-[translate,visibility,width,min-width]" : "transition-[translate,visibility]") : cn("relative z-0 h-full", !rail && "min-w-0 w-full", railable && "transition-[width] duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none"),
          layout === "fixed" && (isOpen ? "translate-x-0" : collapsed && !railable ? "-translate-x-full invisible" : "-translate-x-full max-lg:invisible lg:translate-x-0"),
          className
        ),
        children: [
          header !== void 0 ? railable ? /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("div", { className: "yunui-rail-full", children: header }),
            railHeader != null && /* @__PURE__ */ jsx("div", { className: "yunui-rail-only shrink-0 flex-col items-center py-3", children: railHeader })
          ] }) : header : /* @__PURE__ */ jsx("div", { className: "shrink-0 p-3", children: /* @__PURE__ */ jsxs("div", { className: "relative flex items-center gap-1", children: [
            /* @__PURE__ */ jsxs(Link, { href: homeHref, "aria-label": rail ? appName : void 0, className: "yunui-sidebar-brand flex min-h-11 flex-1 min-w-0 items-center gap-2 rounded-xl pl-(--row-x) pr-(--row-x) hover:bg-hover transition-colors duration-(--dur-base) focus-ring-inset", children: [
              /* @__PURE__ */ jsx(Image, { src: logoSrc, alt: "", width: 28, height: 28, className: "yunui-sidebar-logo shrink-0" }),
              /* @__PURE__ */ jsx("span", { className: "yunui-nav-label truncate text-base font-semibold", onPointerEnter: nameWhenCut, children: appName })
            ] }),
            onToggleCollapse && /* @__PURE__ */ jsx(IconAction, { label: closeLabel, size: "lg", onClick: onToggleCollapse, className: "yunui-rail-full max-lg:hidden", children: /* @__PURE__ */ jsx(PanelLeftClose, {}) }),
            onClose && /* @__PURE__ */ jsx(IconAction, { label: closeLabel, size: "lg", onClick: onClose, className: "lg:hidden", children: /* @__PURE__ */ jsx(X, {}) }),
            rail && onToggleCollapse && /* @__PURE__ */ jsx(IconAction, { label: expandLabel, size: "lg", onClick: onToggleCollapse, className: "yunui-rail-only absolute left-0.5 top-1 bg-(--bg-window) opacity-0 hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100", children: /* @__PURE__ */ jsx(PanelLeftOpen, {}) })
          ] }) }),
          children != null ? /* @__PURE__ */ jsx("div", { className: "flex min-h-0 flex-1 flex-col", children }) : /* @__PURE__ */ jsxs(
            Inner,
            {
              ref: (node) => {
                navRef.current = node;
                navPill.containerRef.current = node;
              },
              className: "relative flex-1 [overflow-y:var(--yunui-scroll,auto)] py-3 pl-3 pr-[calc(0.75rem-var(--yunui-scrollbar,0px))] [scrollbar-gutter:stable]",
              children: [
                /* @__PURE__ */ jsx("span", { ref: navPill.pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
                loading ? /* @__PURE__ */ jsx("div", { className: "space-y-2", children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ jsx("div", { className: "skeleton h-9 rounded-xl" }, i)) }) : sections.map((section, i) => /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-0.5", i > 0 && "mt-2"), children: [
                  section.action != null ? /* @__PURE__ */ jsxs("div", { className: "nav-section flex items-center gap-2 pl-(--row-x)! pr-1! pt-2! pb-1!", children: [
                    /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 truncate", children: section.title }),
                    /* @__PURE__ */ jsx("span", { className: "yunui-rail-full -my-1 flex shrink-0 items-center", children: section.action })
                  ] }) : section.title && /* @__PURE__ */ jsx("div", { className: "nav-section pl-(--row-x)! pt-2! pb-1!", children: section.title }),
                  section.items.map(renderItem)
                ] }, i))
              ]
            }
          ),
          footerItems && footerItems.length > 0 && !loading && children == null && /* @__PURE__ */ jsxs("div", { ref: footerPill.containerRef, className: "relative flex shrink-0 flex-col gap-0.5 px-3 pb-1", children: [
            /* @__PURE__ */ jsx("span", { ref: footerPill.pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
            footerItems.map(renderItem)
          ] }),
          footer && /* @__PURE__ */ jsx("div", { className: cn("p-3 shrink-0", railable && "yunui-rail-full"), children: footer }),
          railable && railFooter != null && /* @__PURE__ */ jsx("div", { className: "yunui-rail-only shrink-0 flex-col items-center py-3", children: railFooter })
        ]
      }
    )
  ] });
}

export { Sidebar };
//# sourceMappingURL=chunk-FQGMYFJ5.js.map
//# sourceMappingURL=chunk-FQGMYFJ5.js.map