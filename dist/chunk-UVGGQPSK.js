"use client";
import { Toolbar } from './chunk-LNPGVIIH.js';
import { ToolbarPriority } from './chunk-HWAUZM5V.js';
import { SkipLink } from './chunk-6GBPJMSA.js';
import { watchSizes } from './chunk-2MWQTAVG.js';
import { IconButton } from './chunk-DJ4VUHXV.js';
import { useOpenState } from './chunk-CHNFP23O.js';
import { useScrollableTabStop } from './chunk-LELREKYN.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { Menu, PanelLeftOpen } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var EDITABLE = "input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit]), textarea, [contenteditable=true], [contenteditable='']";
function useKeyboardUp() {
  const [up, setUp] = React.useState(false);
  React.useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    let width = view.width;
    let tallest = view.height * view.scale;
    const look = () => {
      if (Math.abs(view.width - width) > 1 && view.scale === 1) {
        width = view.width;
        tallest = 0;
      }
      const height = view.height * view.scale;
      tallest = Math.max(tallest, height);
      setUp(tallest - height > 150 && !!document.activeElement?.matches(EDITABLE));
    };
    view.addEventListener("resize", look);
    document.addEventListener("focusin", look);
    document.addEventListener("focusout", look);
    return () => {
      view.removeEventListener("resize", look);
      document.removeEventListener("focusin", look);
      document.removeEventListener("focusout", look);
    };
  }, []);
  return up;
}
var parts = (node) => React.isValidElement(node) && node.type === React.Fragment ? node.props.children : node;
var capsule = "pointer-events-auto rounded-full border border-border bg-popover shadow-raised";
function AppShell({
  sidebar,
  topStart,
  topEnd,
  statusBar,
  notices,
  children,
  mainAs: Main = "main",
  contentMaxWidth = "72rem",
  contentPadding,
  drawerOpen: askedDrawer,
  onDrawerOpenChange,
  collapsed: askedCollapsed,
  defaultCollapsed,
  onCollapsedChange,
  collapseMode = "offcanvas",
  menuBadge,
  menuBadgeLabel,
  menuLabel = "Open menu",
  expandLabel = "Show sidebar",
  toolsLabel = "Tools",
  moreLabel,
  skipLabel,
  mainId = "main-content",
  className
}) {
  const [drawer, setDrawer] = useOpenState(askedDrawer, false, onDrawerOpenChange);
  const [collapsed, setCollapsed, toggle] = useOpenState(askedCollapsed, defaultCollapsed, onCollapsedChange);
  const keyboard = useKeyboardUp();
  const root = React.useRef(null);
  const page = React.useRef(null);
  const pageStop = useScrollableTabStop(page, "y");
  const foot = React.useRef(null);
  const hasSidebar = !!sidebar;
  const away = hasSidebar && collapsed && collapseMode === "offcanvas";
  const rail = hasSidebar && collapsed && collapseMode === "rail";
  const wideBar = topStart != null || topEnd != null || away;
  const bar = wideBar || hasSidebar;
  React.useLayoutEffect(() => {
    const node = foot.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    return watchSizes([node], () => root.current?.style.setProperty("--app-bottom", `${node.offsetHeight}px`));
  }, []);
  const beside = !hasSidebar || away ? "" : rail ? "lg:start-[4.125rem]" : "lg:start-64";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: root,
      "data-yunui": "app-shell",
      "data-keyboard": keyboard || void 0,
      style: { "--yunui-dt-bar-top": "var(--app-top)" },
      className: cn(
        "relative h-dvh w-full overflow-hidden bg-background text-foreground",
        statusBar != null ? "[--app-bottom:calc(env(safe-area-inset-bottom)+2.75rem)]" : "[--app-bottom:env(safe-area-inset-bottom)]",
        bar ? "[--app-top:calc(max(0.75rem,env(safe-area-inset-top))+3rem)] pointer-coarse:[--app-top:calc(max(0.75rem,env(safe-area-inset-top))+3.5rem)]" : "[--app-top:env(safe-area-inset-top)]",
        !wideBar && "lg:[--app-top:env(safe-area-inset-top)]!",
        className
      ),
      children: [
        /* @__PURE__ */ jsx(SkipLink, { href: `#${mainId}`, children: skipLabel }),
        typeof sidebar === "function" ? sidebar({
          isOpen: drawer,
          onClose: () => setDrawer(false),
          collapsed,
          collapseMode,
          onToggleCollapse: toggle,
          className: "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] ps-[env(safe-area-inset-left)]"
        }) : sidebar,
        bar && /* @__PURE__ */ jsxs(
          "header",
          {
            className: cn(
              "pointer-events-none absolute end-0 start-0 top-0 z-30 flex items-center gap-2 pe-[max(0.75rem,env(safe-area-inset-right))] ps-[max(0.75rem,env(safe-area-inset-left))] pt-[max(0.75rem,env(safe-area-inset-top))]",
              beside,
              !wideBar && "lg:hidden"
            ),
            children: [
              hasSidebar && /* @__PURE__ */ jsx("span", { className: cn(capsule, "inline-flex shrink-0 lg:hidden"), children: /* @__PURE__ */ jsx(IconButton, { icon: /* @__PURE__ */ jsx(Menu, {}), label: menuLabel, badge: menuBadge, badgeLabel: menuBadgeLabel, onClick: () => setDrawer(true), className: "pointer-coarse:size-11" }) }),
              away && /* @__PURE__ */ jsx("span", { className: cn(capsule, "inline-flex shrink-0 max-lg:hidden"), children: /* @__PURE__ */ jsx(IconButton, { icon: /* @__PURE__ */ jsx(PanelLeftOpen, {}), label: expandLabel, onClick: () => setCollapsed(false), className: "pointer-coarse:size-11" }) }),
              /* @__PURE__ */ jsx("div", { className: cn("flex min-w-0 flex-[1_1_0] items-center gap-2", topStart != null && "min-w-40"), children: React.Children.toArray(parts(topStart)).map((child, at) => /* @__PURE__ */ jsx(
                "div",
                {
                  className: cn(capsule, "flex h-9 min-w-0 items-center gap-1 overflow-hidden whitespace-nowrap px-3 text-ui empty:hidden pointer-coarse:h-11 [&:has(>button,>a)]:shrink-0 [&:has(>button,>a)]:px-2.5"),
                  children: typeof child === "string" ? /* @__PURE__ */ jsx("span", { className: "truncate font-medium", children: child }) : child
                },
                React.isValidElement(child) && child.key != null ? child.key : at
              )) }),
              topEnd != null && /* @__PURE__ */ jsx(ToolbarPriority.Provider, { value: 0, children: /* @__PURE__ */ jsx(Toolbar, { surface: "capsules", label: toolsLabel, moreLabel, className: "min-w-0", children: parts(topEnd) }) })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          Main,
          {
            ref: page,
            id: mainId,
            tabIndex: pageStop ?? -1,
            className: cn("yunui-app-scroll h-full overflow-y-auto overflow-x-hidden overscroll-contain focus-ring-inset", hasSidebar && !away && (rail ? "lg:ps-[4.125rem]" : "lg:ps-64")),
            children: /* @__PURE__ */ jsx("div", { className: "flex min-h-full flex-col pt-(--app-top) pb-(--app-bottom)", children: /* @__PURE__ */ jsx(
              "div",
              {
                "data-yunui": "app-content",
                style: { maxWidth: contentMaxWidth, ...contentPadding !== void 0 && { paddingInline: contentPadding, paddingBottom: contentPadding } },
                className: "mx-auto w-full min-w-0 flex-1 px-4 pb-4 lg:px-6 lg:pb-6",
                children
              }
            ) })
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: foot,
            className: cn(
              "pointer-events-none absolute bottom-0 end-0 start-0 z-30 flex flex-col items-center gap-2 pe-[env(safe-area-inset-right)] ps-[env(safe-area-inset-left)] pb-[env(safe-area-inset-bottom)]",
              beside
            ),
            children: [
              notices != null && /* @__PURE__ */ jsx("div", { className: "pointer-events-auto w-full px-3 pb-1 empty:hidden", children: notices }),
              statusBar != null && /* @__PURE__ */ jsx("footer", { className: cn("pointer-events-auto flex max-w-full justify-center", keyboard && "hidden"), children: statusBar })
            ]
          }
        )
      ]
    }
  );
}

export { AppShell };
//# sourceMappingURL=chunk-UVGGQPSK.js.map
//# sourceMappingURL=chunk-UVGGQPSK.js.map