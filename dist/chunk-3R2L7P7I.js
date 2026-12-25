"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { Sparkles, AlertCircle } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function FeatureLockedState({ icon, title, description, noteTitle, noteText, className }) {
  return /* @__PURE__ */ jsx("div", { className: cn("flex items-center justify-center min-h-[60vh]", className), children: /* @__PURE__ */ jsxs("div", { className: "text-center max-w-md mx-auto p-8", children: [
    /* @__PURE__ */ jsx("div", { className: "size-11 rounded-xl bg-tile flex items-center justify-center mx-auto mb-4", children: icon ?? /* @__PURE__ */ jsx(Sparkles, { className: "size-5 text-muted-foreground" }) }),
    /* @__PURE__ */ jsx("h2", { className: "text-lg font-semibold mb-1", children: title }),
    description && /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mb-5", children: description }),
    (noteTitle || noteText) && /* @__PURE__ */ jsx("div", { className: "card p-4 bg-muted-soft border border-dashed border-border", children: /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2.5 text-ui text-muted-foreground", children: [
      /* @__PURE__ */ jsx(AlertCircle, { className: "size-4 shrink-0 mt-0.5" }),
      /* @__PURE__ */ jsxs("div", { className: "text-left", children: [
        noteTitle && /* @__PURE__ */ jsx("p", { className: "font-medium mb-1", children: noteTitle }),
        noteText && /* @__PURE__ */ jsx("p", { children: noteText })
      ] })
    ] }) })
  ] }) });
}

export { FeatureLockedState };
//# sourceMappingURL=chunk-3R2L7P7I.js.map
//# sourceMappingURL=chunk-3R2L7P7I.js.map