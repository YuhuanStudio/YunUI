"use client";
import { MiddleCut } from './chunk-RUXZGGKD.js';
import { useCopy } from './chunk-SYYXWRZU.js';
import { useYunUI } from './chunk-R6A664MJ.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Check, Copy } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var LONG = 24;
function IDBadge({
  text,
  truncate = true,
  size = "sm"
}) {
  const { state, copy } = useCopy(1500);
  const copied = state === "copied";
  const t = useYunUI().useT("common.badge");
  const cut = truncate && text.length > LONG;
  const handleCopy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await copy(text);
  };
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      "data-yunui": "id-badge",
      "data-state": state,
      onClick: handleCopy,
      className: cn(
        "group/id hit-area relative inline-flex h-5 cursor-pointer items-center gap-1 rounded-full font-mono text-soft transition-colors duration-(--dur-fast) hover:text-foreground focus-ring pointer-coarse:after:h-11!",
        size === "sm" ? "text-2xs" : "text-xs",
        cut ? "max-w-full min-w-0" : "shrink-0"
      ),
      title: t("clickToCopy", { text }),
      "aria-label": t("clickToCopy", { text }),
      children: [
        /* @__PURE__ */ jsxs("span", { className: cn("relative block", cut ? "min-w-0" : "min-w-[7ch] whitespace-nowrap"), children: [
          /* @__PURE__ */ jsx("span", { className: cn("block", copied && "invisible"), children: cut ? /* @__PURE__ */ jsx(MiddleCut, { text, title: t("clickToCopy", { text }) }) : text }),
          /* @__PURE__ */ jsx("span", { role: "status", className: "absolute inset-y-0 left-0 whitespace-nowrap font-sans font-medium text-foreground", children: copied ? t("copied") : "" })
        ] }),
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("flex w-3 shrink-0 justify-center transition-opacity duration-(--dur-fast) group-hover/id:opacity-100 group-focus-visible/id:opacity-100", copied ? "text-success opacity-100" : "opacity-0"), children: copied ? /* @__PURE__ */ jsx(Check, { size: 12 }) : /* @__PURE__ */ jsx(Copy, { size: 12 }) })
      ]
    }
  );
}

export { IDBadge };
//# sourceMappingURL=chunk-EZQRCD62.js.map
//# sourceMappingURL=chunk-EZQRCD62.js.map