"use client";
import { TextAction } from './chunk-RHJZMEB3.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useMemo, useState } from 'react';
import { Check, Copy, ChevronRight } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  copy: "Copy",
  copied: "Copied",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  items: (n) => `${n} ${n === 1 ? "item" : "items"}`
};
function parse(value) {
  if (typeof value !== "string") return { ok: true, data: value };
  try {
    return { ok: true, data: JSON.parse(value) };
  } catch {
    return { ok: false, text: value };
  }
}
var isBranch = (v) => typeof v === "object" && v !== null;
function Scalar({ value }) {
  if (typeof value === "string") return /* @__PURE__ */ jsx("span", { className: "text-success break-words", children: JSON.stringify(value) });
  if (typeof value === "number") return /* @__PURE__ */ jsx("span", { className: "text-info", children: String(value) });
  if (typeof value === "boolean") return /* @__PURE__ */ jsx("span", { className: "text-warning", children: String(value) });
  return /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "null" });
}
function Node({ name, value, depth, open, items }) {
  const [isOpen, setOpen] = useState(depth < open);
  const label = name !== void 0 ? /* @__PURE__ */ jsxs("span", { className: "text-foreground", children: [
    JSON.stringify(name),
    /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: ": " })
  ] }) : null;
  if (!isBranch(value)) {
    return /* @__PURE__ */ jsxs("div", { className: "pl-4", children: [
      label,
      /* @__PURE__ */ jsx(Scalar, { value })
    ] });
  }
  const entries = Array.isArray(value) ? value.map((v, i) => [String(i), v]) : Object.entries(value);
  const [openMark, closeMark] = Array.isArray(value) ? ["[", "]"] : ["{", "}"];
  const summary = items(entries.length);
  return /* @__PURE__ */ jsxs("div", { className: "pl-4", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "aria-expanded": isOpen,
        onClick: () => setOpen(!isOpen),
        className: "-ml-4 inline-flex min-h-6 items-center gap-1 rounded-md pr-1 text-left hover:bg-hover focus-ring-inset",
        children: [
          /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true, className: cn("size-3 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-90") }),
          label,
          /* @__PURE__ */ jsxs("span", { className: "text-muted-foreground", children: [
            openMark,
            isOpen ? "" : ` ${summary} ${closeMark}`
          ] })
        ]
      }
    ),
    isOpen ? /* @__PURE__ */ jsxs(Fragment, { children: [
      entries.map(([key, child]) => /* @__PURE__ */ jsx(Node, { name: Array.isArray(value) ? void 0 : key, value: child, depth: depth + 1, open, items }, key)),
      /* @__PURE__ */ jsx("div", { className: "text-muted-foreground", children: closeMark })
    ] }) : null
  ] });
}
function JsonView({ value, defaultDepth = 2, labels, invalid, onCopy, className }) {
  const copy = { ...DEFAULT_LABELS, ...labels };
  const parsed = useMemo(() => parse(value), [value]);
  const [copied, setCopied] = useState(false);
  const [version, setVersion] = useState(0);
  const [depth, setDepth] = useState(defaultDepth);
  const text = parsed.ok ? JSON.stringify(parsed.data, null, 2) ?? "" : parsed.text;
  const doCopy = async () => {
    try {
      if (onCopy) await onCopy(text);
      else await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  };
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "json-view", className: cn("min-w-0 rounded-2xl border border-border bg-card px-3 py-2", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-1 flex flex-wrap items-center justify-end gap-1", children: [
      parsed.ok ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(TextAction, { onClick: () => {
          setDepth(99);
          setVersion((v) => v + 1);
        }, children: copy.expandAll }),
        /* @__PURE__ */ jsx(TextAction, { onClick: () => {
          setDepth(0);
          setVersion((v) => v + 1);
        }, children: copy.collapseAll })
      ] }) : null,
      /* @__PURE__ */ jsxs(TextAction, { onClick: doCopy, children: [
        copied ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true }),
        copied ? copy.copied : copy.copy
      ] })
    ] }),
    parsed.ok ? /* @__PURE__ */ jsx("div", { className: "overflow-x-auto font-mono text-xs leading-6", children: /* @__PURE__ */ jsx(Node, { value: parsed.data, depth: 0, open: depth, items: copy.items }) }, version) : /* @__PURE__ */ jsxs(Fragment, { children: [
      invalid ? /* @__PURE__ */ jsx("p", { className: "mb-1 text-xs text-warning", children: invalid }) : null,
      /* @__PURE__ */ jsx("pre", { className: "m-0 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-5", children: parsed.text })
    ] })
  ] });
}

export { JsonView };
//# sourceMappingURL=chunk-7N6O74YD.js.map
//# sourceMappingURL=chunk-7N6O74YD.js.map