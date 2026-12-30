"use client";
import { nameWhenCut } from './chunk-R4YZM4QU.js';
import { RailContext } from './chunk-Q56XPUAI.js';
import { NavFlyout, NavFold } from './chunk-4WXCR4IC.js';
import { NavStateIndicator } from './chunk-4JFTWETT.js';
import { useSlidingPill } from './chunk-GNFVI3UV.js';
import { IconAction, Chevron } from './chunk-OKETOVS5.js';
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useState, useEffect, useMemo } from 'react';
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
var flat = (items) => items.flatMap((item) => [item, ...item.items ? flat(item.items) : []]);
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
  openItems,
  onOpenItemsChange,
  foldStorageKey = "yunui-sidebar-open",
  hiddenLabel = (count) => `${count} more hidden`,
  layout = "fixed",
  header,
  children,
  content: own,
  contentPlacement = "below",
  className,
  role = "navigation",
  ariaLabel = "Main navigation"
}) {
  const { Link, Image } = useYunUI();
  const railable = collapseMode === "rail";
  const rail = railable && collapsed;
  const navRef = useRef(null);
  const [beside, setBeside] = useState(true);
  useEffect(() => {
    if (layout !== "fixed") return setBeside(true);
    const query = window.matchMedia?.("(min-width: 64rem)");
    if (!query) return;
    const read = () => setBeside(query.matches);
    read();
    query.addEventListener?.("change", read);
    return () => query.removeEventListener?.("change", read);
  }, [layout]);
  const narrowed = rail && beside;
  const [turned, setTurned] = useState({});
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(foldStorageKey) ?? "null");
      if (saved && typeof saved === "object") setTurned(saved);
    } catch {
    }
  }, [foldStorageKey]);
  const held = useRef(/* @__PURE__ */ new Set());
  const navPill = useSlidingPill(".nav-item.active", [currentPath, loading, rail]);
  const footerPill = useSlidingPill(".nav-item.active", [currentPath, loading, rail]);
  const Outer = role === "navigation" ? "nav" : "aside";
  const Inner = role === "navigation" ? "div" : "nav";
  const closeDrawer = () => {
    if (layout !== "fixed" || !standsBeside()) onClose?.();
  };
  const holdsCurrent = (item) => strongestMatch >= 0 && flat(item.items ?? []).some((one) => matchStrength(one, currentPath, homeHref) === strongestMatch);
  const isOpenFolder = (item) => {
    if (openItems) return openItems.includes(item.href);
    if (holdsCurrent(item)) held.current.add(item.href);
    return turned[item.href] ?? (item.defaultOpen || held.current.has(item.href));
  };
  const turn = (item, open) => {
    const folders = flat([...sections.flatMap((section) => section.items), ...footerItems ?? []]).filter((one) => one.items);
    onOpenItemsChange?.(folders.filter((one) => one === item ? open : isOpenFolder(one)).map((one) => one.href));
    if (openItems) return;
    const next = { ...turned, [item.href]: open };
    setTurned(next);
    try {
      localStorage.setItem(foldStorageKey, JSON.stringify(next));
    } catch {
    }
  };
  const stays = (child) => child.items ? holdsCurrent(child) : strongestMatch >= 0 && matchStrength(child, currentPath, homeHref) === strongestMatch;
  const renderFolder = (item, depth) => {
    const open = isOpenFolder(item);
    const inside = holdsCurrent(item);
    const kept = item.items.filter(stays).length;
    const more = !open && !narrowed && kept > 0 ? item.items.length - kept : 0;
    const Icon = item.icon;
    const row = /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        title: narrowed ? item.label : void 0,
        "aria-expanded": narrowed ? void 0 : open,
        onClick: () => {
          if (!narrowed) turn(item, !open);
        },
        className: cn("nav-item w-full text-left", !inside && matchStrength(item, currentPath, homeHref) === strongestMatch && strongestMatch >= 0 && "active"),
        style: depth ? { "--nav-depth": depth } : void 0,
        children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "nav-state-indicator", "data-holds": inside || void 0 }),
          Icon && /* @__PURE__ */ jsx(Icon, { size: 14, "aria-hidden": true, className: "shrink-0" }),
          !Icon && railable && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "yunui-rail-only w-3.5 shrink-0 justify-center", children: Array.from(item.label)[0] }),
          /* @__PURE__ */ jsx("span", { className: "yunui-nav-label flex-1 min-w-0 truncate", onPointerEnter: nameWhenCut, children: item.label }),
          /* @__PURE__ */ jsxs("span", { className: "ml-auto flex shrink-0 items-center gap-1.5", children: [
            more > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "yunui-swap-in text-xs font-normal tabular-nums text-muted-foreground", children: [
                "+",
                more
              ] }),
              /* @__PURE__ */ jsx("span", { className: "sr-only", children: hiddenLabel(more) })
            ] }),
            /* @__PURE__ */ jsx(Chevron, { open })
          ] })
        ]
      }
    );
    return /* @__PURE__ */ jsxs("div", { "data-slot": "sidebar-folder", children: [
      narrowed ? /* @__PURE__ */ jsx(NavFlyout, { title: item.label, trigger: row, children: item.items.map((child) => renderItem(child, 0, true)) }) : row,
      /* @__PURE__ */ jsx("div", { className: "yunui-fold-list", children: item.items.map((child) => /* @__PURE__ */ jsx(NavFold, { folded: !open && !stays(child), children: renderItem(child, depth + 1) }, child.href)) })
    ] }, item.href);
  };
  const renderItem = (item, depth = 0, beside2 = false) => {
    if (item.items) return renderFolder(item, depth);
    const active = strongestMatch >= 0 && matchStrength(item, currentPath, homeHref) === strongestMatch;
    const Icon = item.icon;
    const content = /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(NavStateIndicator, { active }),
      Icon && /* @__PURE__ */ jsx(Icon, { size: 14, "aria-hidden": true, className: "shrink-0" }),
      !Icon && railable && !beside2 && depth === 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "yunui-rail-only w-3.5 shrink-0 justify-center", children: Array.from(item.label)[0] }),
      /* @__PURE__ */ jsx("span", { className: "yunui-nav-label flex-1 min-w-0 truncate", onPointerEnter: nameWhenCut, children: item.label })
    ] });
    const itemClass = cn("nav-item", active && "active");
    const current = active ? "page" : void 0;
    const tip = rail && !beside2 ? item.label : void 0;
    const style = depth ? { "--nav-depth": depth } : void 0;
    return onNavigate ? /* @__PURE__ */ jsx(
      "a",
      {
        href: item.href,
        title: tip,
        style,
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
    ) : /* @__PURE__ */ jsx(Link, { href: item.href, title: tip, style, "aria-current": current, onClick: closeDrawer, className: itemClass, children: content }, item.href);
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
      (best, section) => flat(section.items).reduce((inner, item) => Math.max(inner, matchStrength(item, currentPath, homeHref)), best),
      flat(footerItems ?? []).reduce((best, item) => Math.max(best, matchStrength(item, currentPath, homeHref)), -1)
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
              className: "relative flex-1 overflow-x-hidden [overflow-y:var(--yunui-scroll,auto)] py-3 pl-3 pr-[calc(0.75rem-var(--yunui-scrollbar,0px))] [scrollbar-gutter:stable]",
              children: [
                /* @__PURE__ */ jsx("span", { ref: navPill.pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
                loading ? /* @__PURE__ */ jsx("div", { className: "space-y-2", children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ jsx("div", { className: "skeleton h-9 rounded-xl" }, i)) }) : (own != null && contentPlacement === "replace" && !narrowed ? [] : sections).map((section, i) => /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-0.5", i > 0 && "mt-2"), children: [
                  section.action != null ? /* @__PURE__ */ jsxs("div", { className: "nav-section pl-(--row-x)! pr-1! pt-2! pb-1!", children: [
                    /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: section.title }),
                    /* @__PURE__ */ jsx("span", { className: "yunui-rail-full nav-section-end -my-1 flex shrink-0 items-center", children: section.action })
                  ] }) : section.title && /* @__PURE__ */ jsx("div", { className: "nav-section pl-(--row-x)! pt-2! pb-1!", children: section.title }),
                  i > 0 && section.action == null && !section.title && /* @__PURE__ */ jsx("div", { "aria-hidden": "true", className: "row-rule" }),
                  section.items.map((item) => renderItem(item))
                ] }, i)),
                own != null && !loading && /* @__PURE__ */ jsx("div", { "data-yunui": "sidebar-content", className: cn("yunui-rail-full relative", contentPlacement === "below" && "mt-2"), children: own })
              ]
            }
          ),
          footerItems && footerItems.length > 0 && !loading && children == null && /* @__PURE__ */ jsxs("div", { ref: footerPill.containerRef, className: "relative flex shrink-0 flex-col gap-0.5 px-3 pb-1", children: [
            /* @__PURE__ */ jsx("span", { ref: footerPill.pillRef, "aria-hidden": "true", className: "yunui-slider-pill is-nav-bg", "data-ready": "false" }),
            footerItems.map((item) => renderItem(item))
          ] }),
          footer && /* @__PURE__ */ jsx("div", { className: cn("p-3 shrink-0", railable && "yunui-rail-full"), children: footer }),
          railable && railFooter != null && /* @__PURE__ */ jsx("div", { className: "yunui-rail-only shrink-0 flex-col items-center py-3", children: railFooter })
        ]
      }
    )
  ] });
}

export { Sidebar };
//# sourceMappingURL=chunk-56PLS4FR.js.map
//# sourceMappingURL=chunk-56PLS4FR.js.map