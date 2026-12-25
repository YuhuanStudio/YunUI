"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { useMemo, useState } from 'react';
import { Check, Copy, ChevronRight } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  copy: "Copy",
  copied: "Copied",
  expandAll: "Expand all",
  collapseAll: "Collapse all"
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
function Node({ name, value, depth, open }) {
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
  const summary = `${entries.length} ${entries.length === 1 ? "item" : "items"}`;
  return /* @__PURE__ */ jsxs("div", { className: "pl-4", children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "aria-expanded": isOpen,
        onClick: () => setOpen(!isOpen),
        className: "-ml-4 inline-flex items-center gap-0.5 rounded-sm text-left hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
      entries.map(([key, child]) => /* @__PURE__ */ jsx(Node, { name: Array.isArray(value) ? void 0 : key, value: child, depth: depth + 1, open }, key)),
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
  const text = parsed.ok ? JSON.stringify(parsed.data, null, 2) : parsed.text;
  const doCopy = async () => {
    try {
      if (onCopy) await onCopy(text);
      else await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  };
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "json-view", className: cn("min-w-0 rounded-xl bg-(--bg-elevated) px-3 py-2", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-1 flex items-center justify-end gap-1 text-xs text-muted-foreground", children: [
      parsed.ok ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
          setDepth(99);
          setVersion((v) => v + 1);
        }, className: "rounded-md px-1.5 py-0.5 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: copy.expandAll }),
        /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
          setDepth(0);
          setVersion((v) => v + 1);
        }, className: "rounded-md px-1.5 py-0.5 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: copy.collapseAll })
      ] }) : null,
      /* @__PURE__ */ jsxs("button", { type: "button", onClick: doCopy, className: "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: [
        copied ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-3" }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true, className: "size-3" }),
        copied ? copy.copied : copy.copy
      ] })
    ] }),
    parsed.ok ? /* @__PURE__ */ jsx("div", { className: "-ml-4 overflow-x-auto font-mono text-[12px] leading-5", children: /* @__PURE__ */ jsx(Node, { value: parsed.data, depth: 0, open: depth }) }, version) : /* @__PURE__ */ jsxs(Fragment, { children: [
      invalid ? /* @__PURE__ */ jsx("p", { className: "mb-1 text-xs text-warning", children: invalid }) : null,
      /* @__PURE__ */ jsx("pre", { className: "m-0 overflow-x-auto whitespace-pre-wrap font-mono text-[12px] leading-5", children: parsed.text })
    ] })
  ] });
}

export { JsonView };
//# sourceMappingURL=chunk-DALXSN4K.js.map
//# sourceMappingURL=chunk-DALXSN4K.js.map