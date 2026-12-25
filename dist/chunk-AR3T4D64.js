"use client";
import { ScrollFade } from './chunk-6EGRD5W5.js';
import { useModalBehavior, useFocusTrap } from './chunk-PCTRXDER.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useRef, useState, useId, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { jsx, Fragment, jsxs } from 'react/jsx-runtime';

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
  useModalBehavior(open, onClose);
  useFocusTrap(panelRef, open && mounted, "container");
  const [present, setPresent] = useState(open);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) {
      setPresent(true);
      const id2 = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id2);
    }
    setShown(false);
    const id = window.setTimeout(() => setPresent(false), 220);
    return () => window.clearTimeout(id);
  }, [open]);
  if (!mounted) return null;
  return createPortal(
    /* @__PURE__ */ jsx(Fragment, { children: present && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        "div",
        {
          "data-state": shown && open ? "open" : "closed",
          className: cn(
            "fixed inset-0 bg-black/30 transition-opacity motion-reduce:transition-none",
            shown && open ? "duration-(--dur-slow) ease-(--ease-out)" : "duration-(--dur-base) ease-(--ease-in)",
            shown && open ? "opacity-100" : "opacity-0",
            mobileOnly && "lg:hidden"
          ),
          style: { zIndex: 40 },
          onClick: onClose,
          "aria-hidden": "true"
        }
      ),
      /* @__PURE__ */ jsxs(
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
            "bg-background shadow-2xl flex flex-col overflow-hidden rounded-2xl border border-border outline-none",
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
                  /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3 px-5 pt-3 pb-3 border-b border-border/60", children: [
                    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
                      title && /* @__PURE__ */ jsx("h2", { id: titleId, className: "text-sm font-semibold tracking-tight leading-5", children: title }),
                      description && /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs text-muted-foreground leading-4", children: description })
                    ] }),
                    /* @__PURE__ */ jsx(
                      "button",
                      {
                        onClick: onClose,
                        className: "-mr-1.5 -mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground active:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors duration-(--dur-fast) ease-out",
                        "aria-label": closeLabel ?? "Close",
                        children: /* @__PURE__ */ jsx(X, { size: 16 })
                      }
                    )
                  ] })
                ]
              }
            ),
            /* @__PURE__ */ jsx(ScrollFade, { className: "min-h-0 flex-1 px-5 py-4", children }),
            footer && /* @__PURE__ */ jsx("div", { "data-sheet-footer": true, className: "shrink-0 flex items-center justify-end gap-2 border-t border-border/60 bg-background px-5 py-3", children: footer })
          ]
        }
      )
    ] }) }),
    document.body
  );
}

export { Sheet };
//# sourceMappingURL=chunk-AR3T4D64.js.map
//# sourceMappingURL=chunk-AR3T4D64.js.map