"use client";
import { copyToClipboard } from './chunk-P6LU2FWV.js';
import { useYunUI } from './chunk-GWD5W5F5.js';
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function IDBadge({
  text,
  truncate = true,
  size = "sm"
}) {
  const [copied, setCopied] = useState(false);
  const t = useYunUI().useT("common.badge");
  const sm = size === "sm";
  const handleCopy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!await copyToClipboard(text)) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: handleCopy,
      className: `group/badge relative inline-flex items-center rounded-md bg-muted border border-border hover:bg-muted/70 cursor-pointer transition-colors duration-(--dur-base) overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-ring ${truncate ? "max-w-full min-w-0" : ""}`,
      title: t("clickToCopy", { text }),
      "aria-label": t("clickToCopy", { text }),
      children: [
        /* @__PURE__ */ jsx("span", { className: `font-mono block ${sm ? "px-1.5 py-0 text-[11px] leading-5 text-muted-foreground" : "px-2 py-0.5 text-xs"} ${truncate ? "truncate max-w-full min-w-0" : "whitespace-nowrap"}`, children: text }),
        /* @__PURE__ */ jsx("span", { className: `opacity-0 group-hover/badge:opacity-100 absolute right-0 inset-y-0 flex items-center justify-center rounded-r-md bg-muted/90 backdrop-blur-sm transition-opacity duration-(--dur-base) ${sm ? "w-4" : "w-5"}`, children: copied ? /* @__PURE__ */ jsx(Check, { size: sm ? 9 : 10 }) : /* @__PURE__ */ jsx(Copy, { size: sm ? 9 : 10 }) })
      ]
    }
  );
}

export { IDBadge };
//# sourceMappingURL=chunk-SXWMKFKM.js.map
//# sourceMappingURL=chunk-SXWMKFKM.js.map