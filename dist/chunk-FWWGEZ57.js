"use client";
import { FileMark, FileName, FileRow } from './chunk-J7HI7PPR.js';
import { formatBytes } from './chunk-NZXBMZJ3.js';
import { Button } from './chunk-S4D5EDBC.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { IconAction } from './chunk-OKETOVS5.js';
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { withEnglish } from './chunk-V7WZLNLU.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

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
  variant = "zone",
  buttonProps,
  label: labelProp,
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
  const t = withEnglish(useYunUI().useT("common.fileDropzone"), "common.fileDropzone");
  const L = mergeLabels({
    queued: t("queued"),
    uploading: t("uploading"),
    done: t("done"),
    failed: t("failed"),
    remove: (name) => t("remove", { name }),
    retry: (name) => t("retry", { name }),
    list: t("list"),
    wrongType: t("wrongType"),
    tooLarge: (limit) => t("tooLarge", { limit }),
    tooMany: (max) => t(max === 1 ? "tooManyOne" : "tooMany", { max }),
    dismiss: (name) => t("dismiss", { name })
  }, labels);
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
  const browse = () => !disabled && inputRef.current?.click();
  const drag = {
    onDrop,
    onDragOver,
    // moving over a child is not leaving the zone
    onDragLeave: (e) => !e.currentTarget.contains(e.relatedTarget) && setDragging(false)
  };
  const input = /* @__PURE__ */ jsx(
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
  );
  const zone = variant === "button" ? /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      Button,
      {
        variant: "outline",
        ...buttonProps,
        ...drag,
        type: "button",
        disabled,
        onClick: browse,
        className: cn(dragging && !disabled && "bg-selected", buttonProps?.className, className),
        children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
          icon && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("flex", buttonProps?.size === "xs" ? "[&_svg]:size-3" : buttonProps?.size === "sm" ? "[&_svg]:size-3.5" : "[&_svg]:size-4"), children: icon }),
          labelProp ?? t(multiple ? "chooseMany" : "choose")
        ] })
      }
    ),
    input
  ] }) : /* @__PURE__ */ jsxs(
    "div",
    {
      onClick: browse,
      ...drag,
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
        input,
        children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
          icon && /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "text-muted-foreground [&_svg]:size-5", children: icon }),
          /* @__PURE__ */ jsx("div", { className: "text-ui font-medium text-balance", children: labelProp ?? t("label") }),
          hint && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground text-balance", children: hint })
        ] })
      ]
    }
  );
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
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
  return variant === "button" ? /* @__PURE__ */ jsx("div", { className: "relative inline-flex min-w-0 max-w-full flex-col items-start", children: body }) : body;
}

export { FileDropzone };
//# sourceMappingURL=chunk-FWWGEZ57.js.map
//# sourceMappingURL=chunk-FWWGEZ57.js.map