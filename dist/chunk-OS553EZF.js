"use client";
import { useSlidingPill } from './chunk-22WRFMMH.js';
import { useTabRow } from './chunk-U557CGGW.js';
import { afterClose } from './chunk-KHOY5JZX.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import { useRef } from 'react';
import { X } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function NavTabs({ tabs, activeKey, onChange, className = "", ariaLabel, onClose, closeLabel }) {
  const { Link } = useYunUI();
  const { containerRef, pillRef } = useSlidingPill(".nav-tab.active", [activeKey, tabs.length]);
  useTabRow(containerRef, ".nav-tab", ".nav-tab.active", [activeKey, tabs.length]);
  const after = useRef(null);
  const asking = useRef(/* @__PURE__ */ new Set());
  const chosen = useRef(activeKey);
  chosen.current = activeKey;
  useIsomorphicLayoutEffect(() => {
    const pending = after.current;
    if (!pending || tabs.some((tab) => tab.key === pending.key)) return;
    after.current = null;
    const lost = !document.activeElement || document.activeElement === document.body;
    if (lost) Array.from(containerRef.current?.querySelectorAll("[data-tab-key]") ?? []).find((el) => el.dataset.tabKey === pending.next)?.focus();
  }, [tabs]);
  const close = (key) => {
    if (asking.current.has(key)) return;
    const at = tabs.findIndex((tab) => tab.key === key);
    const next = (tabs[at + 1] ?? tabs[at - 1])?.key;
    after.current = containerRef.current?.contains(document.activeElement) ? { key, next } : null;
    const href = tabs[at]?.href;
    asking.current.add(key);
    afterClose(
      onClose?.(key, next),
      () => {
        asking.current.delete(key);
        if (chosen.current === key && next !== void 0 && !href) onChange?.(next);
      },
      () => {
        asking.current.delete(key);
        after.current = null;
      }
    );
  };
  return /* @__PURE__ */ jsx("div", { className, children: /* @__PURE__ */ jsxs("nav", { ref: containerRef, className: "yunui-nav-tabs-slide relative flex items-center gap-1 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", "aria-label": ariaLabel, children: [
    /* @__PURE__ */ jsx("span", { ref: pillRef, "aria-hidden": "true", className: `yunui-slider-pill is-nav-underline ${onClose && tabs.some((tab) => tab.key === activeKey && tab.closable !== false) ? "is-closable" : ""}`, "data-ready": "false" }),
    tabs.flatMap((tab) => {
      const active = tab.key === activeKey;
      const closable = !!onClose && tab.closable !== false;
      const cls = `nav-tab h-9 shrink-0 rounded-full ${closable ? "is-closable pe-8" : ""} ${active ? "active" : ""}`;
      const keys = closable ? {
        "data-tab-key": tab.key,
        "aria-keyshortcuts": "Delete",
        onKeyDown: (event) => {
          if (event.key !== "Delete" && event.key !== "Backspace") return;
          event.preventDefault();
          close(tab.key);
        },
        onMouseDown: (event) => {
          if (event.button === 1) event.preventDefault();
        },
        onAuxClick: (event) => {
          if (event.button !== 1) return;
          event.preventDefault();
          close(tab.key);
        }
      } : { "data-tab-key": onClose ? tab.key : void 0 };
      const name = typeof tab.label === "string" ? tab.label : tab.key;
      const item = tab.href ? /* @__PURE__ */ jsx(Link, { href: tab.href, className: cls, "data-no-tap-target": "", "aria-current": active ? "page" : void 0, ...keys, children: tab.label }, tab.key) : /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "data-no-tap-target": "",
          onClick: () => onChange?.(tab.key),
          className: cls,
          "aria-current": active ? "true" : void 0,
          ...keys,
          children: tab.label
        },
        tab.key
      );
      if (!closable) return [item];
      return [
        item,
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            "aria-label": closeLabel?.(name) ?? `Close ${name}`,
            "data-no-tap-target": "",
            onClick: () => close(tab.key),
            className: "relative z-10 -ms-[1.875rem] me-1.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-(--dur-fast) hit-area hover:bg-hover hover:text-foreground focus-ring",
            children: /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: "size-3" })
          },
          `${tab.key}:close`
        )
      ];
    })
  ] }) });
}

export { NavTabs };
//# sourceMappingURL=chunk-OS553EZF.js.map
//# sourceMappingURL=chunk-OS553EZF.js.map