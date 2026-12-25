"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState } from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function FileDropzone({
  onFiles,
  accept,
  multiple = false,
  disabled = false,
  icon,
  label = "Drop a file here, or click to browse",
  hint,
  children,
  className
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const emit = (list) => {
    if (!list || list.length === 0) return;
    onFiles(Array.from(list));
  };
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
  return /* @__PURE__ */ jsxs(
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
}

export { FileDropzone };
//# sourceMappingURL=chunk-YNPKJ3QB.js.map
//# sourceMappingURL=chunk-YNPKJ3QB.js.map