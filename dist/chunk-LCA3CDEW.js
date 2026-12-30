"use client";
import { IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function MessageVersions({ index, count, onChange, disabled = false, labels, className }) {
  if (count < 2) return null;
  const at = Math.min(Math.max(index, 0), count - 1);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "group",
      "aria-label": labels?.group ?? "Message versions",
      "data-yunui": "message-versions",
      className: cn("inline-flex items-center gap-0.5 text-xs text-muted-foreground", className),
      children: [
        /* @__PURE__ */ jsx(IconAction, { label: labels?.previous ?? "Previous version", disabled: disabled || at === 0, onClick: () => onChange(at - 1), children: /* @__PURE__ */ jsx(ChevronLeft, { "aria-hidden": true }) }),
        /* @__PURE__ */ jsxs("span", { className: "min-w-8 text-center tabular-nums", "aria-live": "polite", children: [
          at + 1,
          " / ",
          count
        ] }),
        /* @__PURE__ */ jsx(IconAction, { label: labels?.next ?? "Next version", disabled: disabled || at === count - 1, onClick: () => onChange(at + 1), children: /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true }) })
      ]
    }
  );
}

export { MessageVersions };
//# sourceMappingURL=chunk-LCA3CDEW.js.map
//# sourceMappingURL=chunk-LCA3CDEW.js.map