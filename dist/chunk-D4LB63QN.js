"use client";
import { Badge } from './chunk-4ZX2OXC5.js';
import { TextShimmer } from './chunk-VD3YU5DV.js';
import { Button } from './chunk-HGTLJQ75.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { IconAction, Chevron, FieldError, TextAction } from './chunk-7Q3SMPFW.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useRef, useEffect } from 'react';
import { Plug } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var LABELS = {
  region: "Connection requests",
  connect: (service) => `Connect ${service}`,
  notNow: "Not now",
  connecting: (service) => `Connecting ${service}\u2026`,
  connected: (service) => `${service} connected`,
  failed: (service) => `Couldn\u2019t connect ${service}`,
  retry: "Try again",
  done: "Done",
  fold: "Fold",
  pill: (count) => count === 1 ? "1 suggestion" : `${count} suggestions`,
  show: (title) => `Show: ${title}`
};
function ConnectRequest({ requests, activeId, onActiveChange, onConnect, onDismiss, open, defaultOpen = true, onOpenChange, labels, className }) {
  const L = mergeLabels(LABELS, labels);
  const [innerActive, setInnerActive] = useState();
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const [moved, setMoved] = useState(false);
  const front = requests.find((request) => request.id === (activeId ?? innerActive)) ?? requests[0];
  const isOpen = open ?? innerOpen;
  const root = useRef(null);
  const refocus = useRef(false);
  useEffect(() => {
    const focused = document.activeElement;
    if (!refocus.current || focused !== document.body && !root.current?.contains(focused)) return;
    const first = root.current?.querySelector("[data-focus-first]:not(:disabled)");
    if (!first) return;
    refocus.current = false;
    first.focus({ preventScroll: true });
  }, [front?.id, front?.state, isOpen]);
  if (!front) return null;
  const unsettled = requests.filter((request) => request.state !== "connected").length;
  const waiting = requests.filter((request) => request.id !== front.id);
  const state = front.state ?? "idle";
  const setOpen = (next) => {
    setMoved(true);
    refocus.current = true;
    if (open === void 0) setInnerOpen(next);
    onOpenChange?.(next);
  };
  const bringForward = (id) => {
    setMoved(true);
    refocus.current = true;
    setInnerActive(id);
    onActiveChange?.(id);
  };
  const dismiss = () => {
    setMoved(true);
    refocus.current = true;
    onDismiss?.(front.id);
  };
  const onKeyDown = (event) => {
    if (event.key !== "Escape" || event.defaultPrevented || !isOpen) return;
    event.preventDefault();
    setOpen(false);
  };
  const enter = moved ? "motion-enter" : void 0;
  return /* @__PURE__ */ jsx("div", { ref: root, "data-yunui": "connect-request", role: "region", "aria-label": L.region, onKeyDown, className: cn("w-full min-w-0 max-w-lg", className), children: !isOpen ? unsettled === 0 ? null : /* @__PURE__ */ jsxs(Button, { type: "button", variant: "secondary", size: "sm", "data-focus-first": true, "aria-expanded": false, onClick: () => setOpen(true), className: cn("max-w-full", enter), children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex shrink-0 items-center gap-0.5 [&_img]:size-3.5 [&_svg]:size-3.5", children: requests.some((request) => request.icon != null && request.state !== "connected") ? requests.filter((request) => request.icon != null && request.state !== "connected").slice(0, 3).map((request) => /* @__PURE__ */ jsx("span", { className: "flex size-3.5 items-center justify-center", children: request.icon }, request.id)) : /* @__PURE__ */ jsx(Plug, {}) }),
    /* @__PURE__ */ jsx("span", { className: "truncate", children: L.pill(unsettled) })
  ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
    waiting.slice(0, 2).map((request, depth) => ({ request, depth })).reverse().map(({ request, depth }) => /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        "data-waiting": true,
        "aria-label": L.show(request.title),
        title: request.title,
        onClick: () => bringForward(request.id),
        className: cn(
          "hit-area relative block h-4 -mb-1.5 rounded-t-2xl border border-border bg-muted focus-ring",
          "motion-safe:transition-[translate,rotate,background-color] motion-safe:duration-(--dur-fast) hover:bg-card focus-visible:bg-card motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1",
          depth === 0 ? "mx-3 w-[calc(100%-1.5rem)] motion-safe:hover:-rotate-[0.6deg] motion-safe:focus-visible:-rotate-[0.6deg]" : "mx-6 w-[calc(100%-3rem)] motion-safe:hover:rotate-[0.6deg] motion-safe:focus-visible:rotate-[0.6deg]"
        )
      },
      request.id
    )),
    /* @__PURE__ */ jsx("section", { "aria-label": front.title, "aria-busy": state === "connecting" || void 0, className: cn("relative rounded-2xl border border-border bg-card p-4", enter), children: /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: "flex h-5 w-4 shrink-0 items-center justify-center text-muted-foreground [&_img]:size-4 [&_svg]:size-4", children: front.icon ?? /* @__PURE__ */ jsx(Plug, { "aria-hidden": true }) }),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-start gap-2", children: [
          /* @__PURE__ */ jsx("h3", { className: "m-0 min-w-0 flex-1 break-words text-sm font-semibold text-foreground", children: front.title }),
          /* @__PURE__ */ jsx(IconAction, { label: L.fold, "aria-expanded": true, onClick: () => setOpen(false), className: "-my-0.5", children: /* @__PURE__ */ jsx(Chevron, { open: true, className: "text-current" }) })
        ] }),
        state === "failed" ? /* @__PURE__ */ jsx("div", { role: "alert", className: "mt-1", children: /* @__PURE__ */ jsx(FieldError, { children: front.error ?? L.failed(front.service) }) }) : null,
        front.reason != null ? /* @__PURE__ */ jsx("p", { className: "m-0 mt-1 break-words text-ui text-muted-foreground", children: front.reason }) : null,
        front.evidence != null && state !== "failed" ? /* @__PURE__ */ jsx("div", { "data-evidence": true, title: typeof front.evidence === "string" ? front.evidence : void 0, className: "mt-1 line-clamp-1 break-words text-xs text-muted-foreground", children: front.evidence }) : null,
        /* @__PURE__ */ jsx("div", { className: "mt-3 flex min-h-7 flex-wrap items-center gap-x-0.5 gap-y-1", children: state === "connecting" ? /* @__PURE__ */ jsx("span", { role: "status", className: "text-ui font-medium", children: /* @__PURE__ */ jsx(TextShimmer, { text: L.connecting(front.service) }) }) : state === "connected" ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("span", { role: "status", className: "inline-flex items-center", children: /* @__PURE__ */ jsx(Badge, { variant: "success", children: L.connected(front.service) }) }),
          onDismiss ? /* @__PURE__ */ jsx(TextAction, { size: "md", "data-focus-first": true, onClick: dismiss, className: "-mr-2 ml-auto", children: L.done }) : null
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "primary", "data-focus-first": true, disabled: !onConnect, onClick: () => {
            refocus.current = true;
            onConnect?.(front.id);
          }, className: "max-w-full", children: /* @__PURE__ */ jsx("span", { className: "truncate", children: state === "failed" ? L.retry : L.connect(front.service) }) }),
          onDismiss ? /* @__PURE__ */ jsx(TextAction, { size: "md", onClick: dismiss, className: "px-1.5", children: L.notNow }) : null
        ] }) })
      ] })
    ] }) }, front.id)
  ] }) });
}

export { ConnectRequest };
//# sourceMappingURL=chunk-D4LB63QN.js.map
//# sourceMappingURL=chunk-D4LB63QN.js.map