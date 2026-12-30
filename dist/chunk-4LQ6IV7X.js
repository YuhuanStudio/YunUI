"use client";
import { Button } from './chunk-S4D5EDBC.js';
import { TextAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useEffect, useState } from 'react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var DOT = { neutral: "bg-(--text-tertiary)", warning: "bg-(--warning)", error: "bg-(--error)" };
var CLEAR = 12;
function scrollerOf(node) {
  for (let each = node.parentElement; each && each !== document.body && each !== document.documentElement; each = each.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(each).overflowY)) return each;
  }
  return null;
}
function ActionBar({ open: asked, selection, children, actions, tone, announcement, ariaLabel, className }) {
  const open = asked ?? (selection ? selection.count > 0 : true);
  const counted = selection && (selection.labels?.selected?.(selection.count) ?? `${selection.count} selected`);
  const bar = useRef(null);
  const cameFrom = useRef(null);
  const holds = useRef(false);
  const last = useRef({ children, actions, tone, selection });
  if (open) last.current = { children, actions, tone, selection };
  const shown = open ? { children, actions, tone, selection } : last.current;
  const chosen = shown.selection;
  useEffect(() => {
    if (!open) return;
    const node = bar.current;
    if (!node) return;
    const scroller = scrollerOf(node);
    let frame = 0;
    const clear = () => {
      frame = requestAnimationFrame(() => {
        const field = document.activeElement;
        if (!(field instanceof HTMLElement) || node.contains(field) || !(scroller ?? document.body).contains(field)) return;
        const over = field.getBoundingClientRect();
        const under = node.getBoundingClientRect();
        const top = (under.top + under.bottom - node.offsetHeight) / 2;
        const by = over.bottom + CLEAR - top;
        if (by > 0 && over.top < under.bottom && over.top - by >= 0) (scroller ?? window).scrollBy({ top: by });
      });
    };
    clear();
    document.addEventListener("focusin", clear);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("focusin", clear);
    };
  }, [open]);
  useEffect(() => {
    if (open || !holds.current) return;
    holds.current = false;
    if (cameFrom.current?.isConnected) cameFrom.current.focus({ preventScroll: true });
  }, [open]);
  const onFocus = (event) => {
    if (!holds.current && event.relatedTarget instanceof HTMLElement) cameFrom.current = event.relatedTarget;
    holds.current = true;
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: bar,
        "data-yunui": "action-bar",
        "data-open": open,
        role: "group",
        "aria-label": ariaLabel ?? "Actions",
        inert: !open,
        onFocus,
        onBlur: (event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) holds.current = false;
        },
        className: cn(
          "sticky bottom-3 z-30 mt-4 flex flex-wrap items-center justify-end gap-x-2 gap-y-2 rounded-2xl border border-border bg-popover py-1.5 pl-3 pr-1.5 text-foreground shadow-raised",
          "mb-[env(safe-area-inset-bottom)] transition-[opacity,scale,visibility] duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none",
          !open && "invisible scale-95 opacity-0",
          className
        ),
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-h-7 flex-1 items-center gap-2 text-ui", children: [
            shown.tone && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("size-1.5 shrink-0 rounded-full", DOT[shown.tone]) }),
            chosen && /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-1", children: [
              /* @__PURE__ */ jsx("span", { className: "mr-1 whitespace-nowrap font-medium tabular-nums", children: chosen.labels?.selected?.(chosen.count) ?? `${chosen.count} selected` }),
              chosen.onSelectAll && !(chosen.total !== void 0 && chosen.count >= chosen.total) && /* @__PURE__ */ jsx(TextAction, { size: "md", onClick: chosen.onSelectAll, children: chosen.labels?.selectAll ?? "Select all" }),
              /* @__PURE__ */ jsx(TextAction, { size: "md", onClick: chosen.onClear, children: chosen.labels?.clear ?? "Clear" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: shown.children })
          ] }),
          shown.actions && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1.5 max-sm:gap-1 max-sm:[&_button]:px-2.5", children: shown.actions })
        ]
      }
    ),
    /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: announcement ?? (open ? counted : "") })
  ] });
}
function UnsavedBar({ open, count, changes, onSave, onDiscard, saving = false, error, saveDisabled, guard = false, actions, labels, className }) {
  const many = count ?? changes?.length;
  const dirty = open ?? (many ?? 0) > 0;
  const failed = !saving && !!error;
  const headline = many === void 0 ? labels?.unsavedChanges ?? "Unsaved changes" : (labels?.unsaved ?? ((n) => `${n} unsaved ${n === 1 ? "change" : "changes"}`))(many);
  const names = changes?.join(", ");
  useEffect(() => {
    if (!guard || !dirty) return;
    const warn = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [guard, dirty]);
  const [saved, setSaved] = useState(false);
  const was = useRef({ dirty, saving });
  useEffect(() => {
    const before = was.current;
    was.current = { dirty, saving };
    if (before.dirty && !dirty) setSaved(before.saving);
    else if (dirty) setSaved(false);
  }, [dirty, saving]);
  const said = !dirty ? saved ? labels?.saved ?? "Saved" : "" : saving ? labels?.saving ?? "Saving\u2026" : failed && typeof error === "string" ? error : headline;
  return /* @__PURE__ */ jsx(
    ActionBar,
    {
      open: dirty,
      tone: failed ? "error" : "warning",
      announcement: said,
      ariaLabel: labels?.bar ?? labels?.unsavedChanges ?? "Unsaved changes",
      className,
      actions: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: onDiscard, disabled: saving, children: labels?.discard ?? "Discard" }),
        actions,
        /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", onClick: onSave, loading: saving, disabled: saveDisabled, children: saving ? labels?.saving ?? "Saving\u2026" : failed ? labels?.retry ?? "Try again" : labels?.save ?? "Save" })
      ] }),
      children: failed ? /* @__PURE__ */ jsx("span", { className: "block min-w-44 break-words", children: error }) : /* @__PURE__ */ jsxs("span", { title: names, className: "flex min-w-0 items-center gap-2", children: [
        /* @__PURE__ */ jsx("span", { className: "shrink-0 whitespace-nowrap font-medium tabular-nums max-sm:text-xs", children: headline }),
        names && /* @__PURE__ */ jsxs("span", { className: "flex h-5 w-0 flex-1 flex-wrap overflow-hidden text-muted-foreground", children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "h-5" }),
          /* @__PURE__ */ jsx("span", { className: "whitespace-nowrap leading-5", children: names })
        ] })
      ] })
    }
  );
}

export { ActionBar, UnsavedBar };
//# sourceMappingURL=chunk-4LQ6IV7X.js.map
//# sourceMappingURL=chunk-4LQ6IV7X.js.map