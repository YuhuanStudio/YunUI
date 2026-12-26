"use client";
import { FileMark, FileName, FileRow } from './chunk-EMTRLVQU.js';
import { formatBytes } from './chunk-XQTW5N4I.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { IconAction } from './chunk-7Q3SMPFW.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var LABELS = {
  queued: "Waiting",
  uploading: "Uploading",
  done: "Uploaded",
  failed: "Upload failed",
  remove: (name) => `Remove ${name}`,
  retry: (name) => `Retry ${name}`,
  list: "Files",
  wrongType: "This kind of file is not accepted",
  tooLarge: (limit) => `Larger than ${limit}`,
  tooMany: (max) => `No more than ${max} ${max === 1 ? "file" : "files"}`,
  dismiss: (name) => `Dismiss ${name}`
};
function accepted(file, accept) {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.split(",").some((part) => {
    const rule = part.trim().toLowerCase();
    if (!rule) return false;
    if (rule.startsWith(".")) return name.endsWith(rule);
    return rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule;
  });
}
function FileDropzone({
  onFiles,
  accept,
  multiple = false,
  disabled = false,
  icon,
  label = "Drop a file here, or click to browse",
  hint,
  children,
  className,
  maxSize,
  maxFiles,
  onReject,
  paste = false,
  items,
  onRemove,
  onRetry,
  locale,
  labels
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const L = mergeLabels(LABELS, labels);
  const [refused, setRefused] = useState([]);
  const [lang, setLang] = useState(locale);
  useEffect(() => setLang(locale ?? (document.documentElement.lang || void 0)), [locale]);
  const emit = (list) => {
    if (!list || list.length === 0) return;
    const taken = [];
    const turned = [];
    const room = maxFiles === void 0 ? Infinity : maxFiles - (items?.length ?? 0);
    for (const file of Array.from(list)) {
      const code = accept && !accepted(file, accept) ? "type" : maxSize !== void 0 && file.size > maxSize ? "size" : taken.length >= room ? "count" : void 0;
      if (!code) taken.push(file);
      else turned.push({ file, code, reason: code === "type" ? L.wrongType : code === "size" ? L.tooLarge(formatBytes(maxSize, lang)) : L.tooMany(maxFiles) });
    }
    setRefused(turned);
    if (turned.length) onReject?.(turned);
    if (taken.length) onFiles(taken);
  };
  const latest = useRef(emit);
  latest.current = emit;
  useEffect(() => {
    if (!paste || disabled) return;
    const onPaste = (event) => {
      const files = event.clipboardData?.files;
      const at = event.target;
      if (event.defaultPrevented || !files?.length || at?.closest?.("input,textarea,[contenteditable]:not([contenteditable=false])")) return;
      event.preventDefault();
      latest.current(files);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [paste, disabled]);
  const hands = useRef({ onRemove, onRetry, L });
  hands.current = { onRemove, onRetry, L };
  const [stable] = useState(() => ({
    remove: (id) => hands.current.onRemove?.(id),
    retry: (id) => hands.current.onRetry?.(id),
    remove_: (name) => hands.current.L.remove(name),
    retry_: (name) => hands.current.L.retry(name)
  }));
  const words = `${L.queued}|${L.uploading}|${L.done}|${L.failed}`;
  const [rowLabels, setRowLabels] = useState(() => ({ words, value: { ...L, remove: stable.remove_, retry: stable.retry_ } }));
  if (rowLabels.words !== words) setRowLabels({ words, value: { ...L, remove: stable.remove_, retry: stable.retry_ } });
  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    emit(e.dataTransfer.files);
  };
  const onDragOver = (e) => {
    e.preventDefault();
    if (!disabled) setDragging(true);
  };
  const failures = items?.filter((item) => item.status === "error").length ?? 0;
  const zone = /* @__PURE__ */ jsxs(
    "div",
    {
      onClick: () => !disabled && inputRef.current?.click(),
      onDrop,
      onDragOver,
      onDragLeave: (e) => !e.currentTarget.contains(e.relatedTarget) && setDragging(false),
      role: "button",
      tabIndex: disabled ? -1 : 0,
      "aria-disabled": disabled || void 0,
      onKeyDown: (e) => {
        if (disabled || e.target !== e.currentTarget) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      },
      className: cn(
        "flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-edge px-4 py-5 text-center transition-colors focus-ring",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-foreground hover:bg-hover",
        dragging && !disabled && "border-foreground bg-selected",
        className
      ),
      children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            ref: inputRef,
            type: "file",
            accept,
            multiple,
            disabled,
            className: "hidden",
            onChange: (e) => {
              emit(e.target.files);
              e.target.value = "";
            }
          }
        ),
        children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
          icon && /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "text-muted-foreground [&_svg]:size-5", children: icon }),
          /* @__PURE__ */ jsx("div", { className: "text-ui font-medium text-balance", children: label }),
          hint && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground text-balance", children: hint })
        ] })
      ]
    }
  );
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    zone,
    refused.length > 0 && /* @__PURE__ */ jsx("ul", { className: "m-0 mt-2 flex list-none flex-col gap-1 p-0", children: refused.map(({ file, reason }, at) => /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-2 py-1 pl-1 pr-0.5", children: [
      /* @__PURE__ */ jsx(FileMark, {}),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsx(FileName, { name: file.name }),
        /* @__PURE__ */ jsxs("div", { className: "flex min-h-4 items-center gap-1.5 text-2xs", children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 shrink-0 rounded-full bg-(--error)" }),
          /* @__PURE__ */ jsx("span", { children: reason })
        ] })
      ] }),
      /* @__PURE__ */ jsx(IconAction, { label: L.dismiss(file.name), onClick: () => setRefused((all) => all.filter((_, i) => i !== at)), children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
    ] }, `${at}-${file.name}`)) }),
    items !== void 0 && items.length > 0 && /* @__PURE__ */ jsx("ul", { "aria-label": L.list, className: "m-0 mt-2 flex list-none flex-col gap-1 p-0", children: items.map((item) => /* @__PURE__ */ jsx(FileRow, { item, locale: lang, labels: rowLabels.value, onRemove: onRemove && stable.remove, onRetry: onRetry && stable.retry }, item.id)) }),
    /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: [...refused.map((r) => `${r.file.name}: ${r.reason}`), failures ? `${L.failed} (${failures})` : ""].filter(Boolean).join(". ") })
  ] });
}

export { FileDropzone };
//# sourceMappingURL=chunk-WGK37GBS.js.map
//# sourceMappingURL=chunk-WGK37GBS.js.map