"use client";
import { cn } from './chunk-HB7CGNBN.js';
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
      onDragLeave: () => setDragging(false),
      role: "button",
      tabIndex: disabled ? -1 : 0,
      "aria-disabled": disabled,
      onKeyDown: (e) => {
        if (disabled) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      },
      className: cn(
        "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors",
        disabled ? "cursor-not-allowed opacity-50 border-border" : "cursor-pointer border-border hover:border-accent hover:bg-muted/40",
        dragging && !disabled && "border-accent bg-accent/10",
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
          icon && /* @__PURE__ */ jsx("div", { className: "text-muted-foreground", children: icon }),
          /* @__PURE__ */ jsx("div", { className: "text-sm font-medium text-balance", children: label }),
          hint && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground text-balance", children: hint })
        ] })
      ]
    }
  );
}

export { FileDropzone };
//# sourceMappingURL=chunk-K3SFWMR2.js.map
//# sourceMappingURL=chunk-K3SFWMR2.js.map