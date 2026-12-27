"use client";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent } from '../../chunk-VW23OUU7.js';
import '../../chunk-LGXVZSVS.js';
import '../../chunk-KIVJMQSJ.js';
import '../../chunk-SCMYOVII.js';
import '../../chunk-YDO5NCZ7.js';
import '../../chunk-NKHVPDMY.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect, prefersReducedMotion } from '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { jsxs, jsx } from 'react/jsx-runtime';

var HOLD_MS = 500;
var HOLD_SLOP = 8;
function watchHold(down, stop, fire) {
  const { clientX: x, clientY: y, pointerId } = down;
  const moved = (e) => {
    if (e.pointerId === pointerId && Math.hypot(e.clientX - x, e.clientY - y) > HOLD_SLOP) stop();
  };
  const up = (e) => {
    if (e.pointerId === pointerId) stop();
  };
  const off = () => {
    window.clearTimeout(timer);
    window.removeEventListener("pointermove", moved);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    window.removeEventListener("scroll", stop, true);
  };
  window.addEventListener("pointermove", moved);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("scroll", stop, true);
  const timer = window.setTimeout(() => {
    stop();
    if (!fire()) return;
    const lifted = (e) => e.preventDefault();
    const swallow = (click) => {
      click.preventDefault();
      click.stopPropagation();
    };
    window.addEventListener("touchend", lifted, { capture: true, once: true, passive: false });
    window.addEventListener("click", swallow, { capture: true, once: true });
    window.addEventListener("pointerup", () => window.setTimeout(() => {
      window.removeEventListener("click", swallow, true);
      window.removeEventListener("touchend", lifted, true);
    }, 50), { capture: true, once: true });
  }, HOLD_MS);
  return off;
}
function ContextMenuPanel({ at, open, change, released, className, label, children }) {
  const trigger = React.useRef(null);
  const content = React.useRef(null);
  useIsomorphicLayoutEffect(() => {
    const panel = content.current;
    if (open && panel) {
      const wrapper = panel.parentElement;
      wrapper.style.transition = prefersReducedMotion() ? "" : "transform var(--dur-fast) var(--ease-standard)";
      panel.focus({ preventScroll: true });
      const timer = setTimeout(() => {
        wrapper.style.transition = "";
      }, 200);
      return () => clearTimeout(timer);
    }
    if (!at.keyed) return change(true);
    trigger.current?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
  }, [at]);
  const root = at.target.getRootNode();
  const shadow = typeof ShadowRoot !== "undefined" && root instanceof ShadowRoot ? root : null;
  return createPortal(
    /* @__PURE__ */ jsxs(DropdownMenu, { open, onOpenChange: change, modal: false, children: [
      /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsx("button", { ref: trigger, type: "button", tabIndex: -1, "aria-label": label, "data-yunui": "context-point", style: { position: "fixed", left: at.x, top: at.y, width: 0, height: 0, padding: 0, border: 0, opacity: 0, pointerEvents: "none" } }) }),
      /* @__PURE__ */ jsx(
        DropdownMenuContent,
        {
          ref: content,
          updatePositionStrategy: "always",
          onInteractOutside: (event) => {
            const { originalEvent } = event.detail;
            if (at.area.contains(event.target) && (originalEvent.type === "focusin" || originalEvent.button === 2)) event.preventDefault();
          },
          portal: !shadow,
          align: "start",
          sideOffset: 2,
          className: cn("min-w-44", className),
          onPointerUpCapture: (event) => {
            if (released.current) return;
            released.current = true;
            event.stopPropagation();
          },
          onPointerDownCapture: () => {
            released.current = true;
          },
          onContextMenu: (event) => event.preventDefault(),
          onCloseAutoFocus: (event) => {
            event.preventDefault();
            const now = at.target.getRootNode().activeElement;
            if (at.from?.isConnected && (!now || now === document.body || event.target.contains(now))) at.from.focus({ preventScroll: true });
          },
          children
        }
      )
    ] }),
    shadow ?? document.body
  );
}

export { ContextMenuPanel, watchHold };
//# sourceMappingURL=context-menu-panel.js.map
//# sourceMappingURL=context-menu-panel.js.map