"use client";
import { DropdownMenu, DropdownMenuTrigger } from './chunk-RH5KM43T.js';
import { fetched } from './chunk-A2RTK36L.js';
import { Button } from './chunk-QX4XVR5A.js';
import { mirrorKey } from './chunk-7NZQUPSB.js';
import { useClientWidth } from './chunk-5NWAOVJR.js';
import { TextAction, IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import { useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var MoreMenu = /* @__PURE__ */ fetched(() => import('./parts/patterns/data-table-menus.js').then((m) => m.MoreMenu));
var warm = () => void import('./parts/patterns/data-table-menus.js').catch(() => {
});
var BAR_GAP = 6;
var MORE_WIDTH = 34;
function SelectionBar({ count, clear, actions, text }) {
  const ref = useRef(null);
  const width = useClientWidth(ref);
  const [fit, setFit] = useState(actions.length);
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState(false);
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || !width) return;
    const fixed = Array.from(el.querySelectorAll("[data-fixed]"), (each) => each.offsetWidth + BAR_GAP).reduce((a, b) => a + b, 0);
    const sizes = Array.from(el.querySelectorAll("[data-action]"), (each) => each.offsetWidth + BAR_GAP);
    const all = sizes.reduce((a, b) => a + b, fixed);
    let used = fixed + MORE_WIDTH;
    const some = sizes.findIndex((size) => (used += size) > width);
    setFit(all <= width || some < 0 ? sizes.length : some);
  }, [width, count, actions.map((a) => a.label).join("")]);
  const rest = actions.slice(fit);
  return /* @__PURE__ */ jsxs("div", { ref, className: "yunui-dt-bar relative flex min-w-0 flex-1 items-center gap-1.5 overflow-clip", children: [
    /* @__PURE__ */ jsx("span", { "data-fixed": true, className: "shrink-0 whitespace-nowrap pl-3 text-ui font-medium tabular-nums text-foreground", children: count }),
    /* @__PURE__ */ jsx("span", { "data-fixed": true, className: "shrink-0", children: /* @__PURE__ */ jsx(TextAction, { size: "md", onClick: clear, children: text.clear }) }),
    actions.map((action, i) => /* @__PURE__ */ jsx("span", { "data-action": true, className: cn("shrink-0", i >= fit && "invisible absolute start-0 top-0"), children: /* @__PURE__ */ jsxs(Button, { type: "button", size: "sm", variant: i === 0 ? "secondary" : "ghost", disabled: action.disabled, onClick: action.run, className: cn("gap-1.5 whitespace-nowrap", action.destructive && "text-error"), children: [
      action.icon,
      action.label
    ] }) }, action.id)),
    rest.length > 0 && /* @__PURE__ */ jsxs(DropdownMenu, { open, onOpenChange: (next) => {
      setOpen(next);
      if (next) setAsked(true);
    }, children: [
      /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsx(IconAction, { label: text.more, size: "md", onPointerEnter: warm, onFocusCapture: warm, children: /* @__PURE__ */ jsx(MoreHorizontal, { "aria-hidden": true }) }) }),
      asked && /* @__PURE__ */ jsx(MoreMenu, { actions: rest })
    ] })
  ] });
}
var MIN_WIDTH = 80;
var MAX_WIDTH = 800;
var STEP = 16;
var clamp = (column, width) => Math.min(MAX_WIDTH, Math.max(column.minWidth ?? MIN_WIDTH, Math.round(width)));
function measured({ table, widthOf }) {
  return Object.fromEntries(Array.from(table.querySelectorAll("thead th[data-col]"), (th) => [th.dataset.col, Math.round(th.offsetWidth) || widthOf(th.dataset.col)]));
}
function write({ table, extra, placePins }, all) {
  table.querySelectorAll("col[data-col]").forEach((col) => {
    const width = all[col.dataset.col];
    if (width) col.style.width = `${width}px`;
  });
  const fill = table.querySelector("col[data-fill]");
  if (fill) fill.style.width = "";
  table.setAttribute("data-locked", "true");
  if (table.hasAttribute("data-fit")) table.style.tableLayout = "fixed";
  table.style.minWidth = `${Object.values(all).reduce((sum, w) => sum + w, extra)}px`;
  placePins();
}
function resizeTo(at, column, width, sizes = measured(at)) {
  sizes[column.id] = clamp(column, width);
  write(at, sizes);
  at.commit({ ...at.widths, ...sizes });
}
function startResize(at, column, event) {
  if (event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  const handle = event.currentTarget;
  const sizes = measured(at);
  const from = sizes[column.id];
  const x = event.clientX;
  const way = getComputedStyle(handle).direction === "rtl" ? -1 : 1;
  let moved = false;
  handle.setPointerCapture?.(event.pointerId);
  handle.dataset.resizing = "";
  const move = (to) => {
    moved = moved || Math.abs(to.clientX - x) > 2;
    if (!moved) return;
    sizes[column.id] = clamp(column, from + (to.clientX - x) * way);
    write(at, sizes);
    handle.setAttribute("aria-valuenow", String(sizes[column.id]));
  };
  const end = () => {
    handle.removeEventListener("pointermove", move);
    handle.removeEventListener("pointerup", end);
    handle.removeEventListener("pointercancel", end);
    delete handle.dataset.resizing;
    if (moved) at.commit({ ...at.widths, ...sizes });
  };
  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", end);
  handle.addEventListener("pointercancel", end);
}
function fitColumn(at, column) {
  const sizes = measured(at);
  const cells = Array.from(at.table.querySelectorAll("th[data-col], td[data-col]")).filter((el) => el.dataset.col === column.id);
  const range = document.createRange();
  write(at, { ...sizes, [column.id]: 1 });
  const widest = Math.max(0, ...cells.map((cell) => {
    const style = getComputedStyle(cell);
    const inner = cell.querySelector("[data-natural]");
    range.selectNodeContents(cell);
    const content = Math.max(inner ? Number(inner.dataset.natural) : 0, range.getBoundingClientRect?.().width ?? 0);
    return content + parseFloat(style.paddingLeft || "0") + parseFloat(style.paddingRight || "0");
  }));
  resizeTo(at, column, widest + 2, sizes);
}
function resizeKey(at, column, handle, pressed, shift) {
  const key = mirrorKey(pressed, getComputedStyle(handle).direction);
  if (key === "Enter") return fitColumn(at, column);
  const by = shift ? STEP * 4 : STEP;
  const sizes = measured(at);
  const next = key === "ArrowRight" ? sizes[column.id] + by : key === "ArrowLeft" ? sizes[column.id] - by : key === "Home" ? 0 : MAX_WIDTH;
  resizeTo(at, column, next, sizes);
  handle.setAttribute("aria-valuenow", String(clamp(column, next)));
}

export { SelectionBar, fitColumn, resizeKey, startResize };
//# sourceMappingURL=chunk-PR7WQ2OR.js.map
//# sourceMappingURL=chunk-PR7WQ2OR.js.map