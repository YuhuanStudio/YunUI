"use client";
import { useLayerEscape, headerClass, titleClass, subtitleClass, bodyTopClass, underTitleClass, footerClass, scrimClass } from './chunk-SIHQAQMB.js';
import { useOverDialog } from './chunk-4V7QC4WT.js';
import { ScrollFade } from './chunk-XTWS34KR.js';
import { useBodyScrollLock, useFocusTrap } from './chunk-LELREKYN.js';
import { IconAction, dialogClass } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useState, useId, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function Sheet({ open, onClose, children, title, description, footer, closeLabel, mobileOnly = false, className }) {
  const drag = useRef(null);
  const onDragStart = (e) => {
    if (e.pointerType === "mouse" || e.target.closest("button")) return;
    drag.current = { y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (panelRef.current) panelRef.current.style.transition = "none";
  };
  const onDragMove = (e) => {
    const d = drag.current;
    if (!d || !panelRef.current) return;
    d.dy = Math.max(0, e.clientY - d.y);
    panelRef.current.style.transform = `translateY(${d.dy}px)`;
  };
  const onDragEnd = () => {
    const d = drag.current;
    drag.current = null;
    const el = panelRef.current;
    if (!d || !el) return;
    el.style.transition = "";
    el.style.transform = "";
    if (d.dy > 80) onClose();
  };
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef(null);
  const titleId = useId();
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  const [scrolled, setScrolled] = useState(false);
  useLayerEscape(open, onClose, panelRef);
  useBodyScrollLock(open);
  const Over = useOverDialog(open);
  const [present, setPresent] = useState(open);
  const [shown, setShown] = useState(false);
  useFocusTrap(panelRef, open && mounted && present, "container");
  useEffect(() => {
    if (open) {
      setPresent(true);
      setScrolled(false);
      const id2 = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id2);
    }
    setShown(false);
    const id = window.setTimeout(() => setPresent(false), 220);
    return () => window.clearTimeout(id);
  }, [open]);
  if (!mounted) return null;
  const panel = /* @__PURE__ */ jsxs(
    "div",
    {
      ref: panelRef,
      "data-state": shown && open ? "open" : "closed",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": title ? titleId : void 0,
      tabIndex: -1,
      className: cn(
        "fixed inset-x-2 bottom-2 max-h-[85dvh] sm:inset-x-auto sm:inset-y-3 sm:right-3 sm:max-h-none sm:w-[24rem] sm:max-w-[calc(100vw-1.5rem)]",
        dialogClass,
        "flex flex-col overflow-hidden outline-none",
        "transition-[transform,opacity] motion-reduce:transition-none",
        shown && open ? "translate-y-0 opacity-100 duration-(--dur-slow) ease-(--ease-out) sm:translate-x-0" : "translate-y-[110%] opacity-0 duration-(--dur-base) ease-(--ease-in) sm:translate-y-0 sm:translate-x-[110%]",
        mobileOnly && "lg:hidden",
        className
      ),
      style: { zIndex: 50 },
      onClick: (e) => e.stopPropagation(),
      children: [
        /* @__PURE__ */ jsxs(
          "div",
          {
            className: "shrink-0 touch-none",
            onPointerDown: onDragStart,
            onPointerMove: onDragMove,
            onPointerUp: onDragEnd,
            onPointerCancel: onDragEnd,
            children: [
              /* @__PURE__ */ jsx("div", { className: "sm:hidden flex justify-center pt-2", "aria-hidden": "true", "data-sheet-grabber": true, children: /* @__PURE__ */ jsx("span", { className: "h-1 w-9 rounded-full bg-border" }) }),
              /* @__PURE__ */ jsxs("div", { className: headerClass, children: [
                /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
                  title && /* @__PURE__ */ jsx("h2", { id: titleId, className: titleClass, children: title }),
                  description && /* @__PURE__ */ jsx("p", { className: subtitleClass, children: description })
                ] }),
                /* @__PURE__ */ jsx(IconAction, { size: "md", label: closeLabel ?? "Close", onClick: onClose, className: "-mr-1.5", children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          ScrollFade,
          {
            className: cn("min-h-0 flex-1 px-5 pb-5", bodyTopClass(!!description), underTitleClass(scrolled)),
            onScroll: (e) => setScrolled(e.currentTarget.scrollTop > 0),
            children
          }
        ),
        footer && /* @__PURE__ */ jsx("div", { "data-sheet-footer": true, className: footerClass, children: footer })
      ]
    }
  );
  return createPortal(
    /* @__PURE__ */ jsx(Fragment, { children: present && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        "div",
        {
          "data-state": shown && open ? "open" : "closed",
          className: cn(
            // a dialog under it takes the pointer from the rest of the page
            "pointer-events-auto fixed inset-0 transition-opacity motion-reduce:transition-none",
            scrimClass,
            shown && open ? "duration-(--dur-slow) ease-(--ease-out)" : "duration-(--dur-base) ease-(--ease-in)",
            shown && open ? "opacity-100" : "opacity-0",
            mobileOnly && "lg:hidden"
          ),
          style: { zIndex: 50 },
          onClick: onClose,
          "aria-hidden": "true"
        }
      ),
      Over ? /* @__PURE__ */ jsx(Over, { title: title ?? closeLabel ?? "", focus: () => panelRef.current?.focus(), children: panel }) : panel
    ] }) }),
    document.body
  );
}

export { Sheet };
//# sourceMappingURL=chunk-K7XGGOAC.js.map
//# sourceMappingURL=chunk-K7XGGOAC.js.map