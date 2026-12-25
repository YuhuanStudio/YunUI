"use client";
import { useCopy } from './chunk-SYYXWRZU.js';
import { useYunUI } from './chunk-EEWQJM6B.js';
import { Check, Copy } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function IDBadge({
  text,
  truncate = true,
  size = "sm"
}) {
  const { state, copy } = useCopy(1500);
  const copied = state === "copied";
  const t = useYunUI().useT("common.badge");
  const sm = size === "sm";
  const handleCopy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await copy(text);
  };
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: handleCopy,
      style: { ["--id-fade"]: "linear-gradient(to left, transparent 1.25rem, #000 2.25rem)" },
      className: `group/badge hit-area relative inline-flex items-center rounded-full bg-hover hover:bg-selected cursor-pointer transition-colors duration-(--dur-fast) focus-ring ${truncate ? "max-w-full min-w-0" : ""}`,
      title: t("clickToCopy", { text }),
      "aria-label": t("clickToCopy", { text }),
      children: [
        /* @__PURE__ */ jsx("span", { className: `font-mono block ${sm ? "px-1.5 py-0 text-2xs leading-5 text-muted-foreground" : "px-2 py-0.5 text-xs text-soft"} ${truncate ? "truncate max-w-full min-w-0" : "whitespace-nowrap"} ${copied ? "[mask-image:var(--id-fade)]" : ""} group-hover/badge:[mask-image:var(--id-fade)] group-focus-visible/badge:[mask-image:var(--id-fade)]`, children: text }),
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: `${copied ? "opacity-100" : "opacity-0"} group-hover/badge:opacity-100 group-focus-visible/badge:opacity-100 absolute right-0 inset-y-0 flex w-6 items-center justify-center transition-opacity duration-(--dur-fast)`, children: copied ? /* @__PURE__ */ jsx(Check, { size: 12 }) : /* @__PURE__ */ jsx(Copy, { size: 12 }) })
      ]
    }
  );
}

export { IDBadge };
//# sourceMappingURL=chunk-7VMVQZQK.js.map
//# sourceMappingURL=chunk-7VMVQZQK.js.map