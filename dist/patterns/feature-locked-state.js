"use client";
import { jsx, jsxs } from 'react/jsx-runtime';
import { Sparkles, AlertCircle } from 'lucide-react';
import { cn } from '../lib/cn.js';

function FeatureLockedState({ icon, title, description, noteTitle, noteText, className }) {
  return /* @__PURE__ */ jsx("div", { className: cn("flex items-center justify-center min-h-[60vh]", className), children: /* @__PURE__ */ jsxs("div", { className: "text-center max-w-md mx-auto p-8", children: [
    /* @__PURE__ */ jsx("div", { className: "w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4", children: icon ?? /* @__PURE__ */ jsx(Sparkles, { className: "w-8 h-8 text-muted-foreground" }) }),
    /* @__PURE__ */ jsx("h2", { className: "text-2xl font-semibold mb-2", children: title }),
    description && /* @__PURE__ */ jsx("p", { className: "text-muted-foreground mb-6", children: description }),
    (noteTitle || noteText) && /* @__PURE__ */ jsx("div", { className: "card p-4 bg-muted/30 border border-dashed border-border", children: /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3 text-sm text-muted-foreground", children: [
      /* @__PURE__ */ jsx(AlertCircle, { className: "w-5 h-5 shrink-0 mt-0.5" }),
      /* @__PURE__ */ jsxs("div", { className: "text-left", children: [
        noteTitle && /* @__PURE__ */ jsx("p", { className: "font-medium mb-1", children: noteTitle }),
        noteText && /* @__PURE__ */ jsx("p", { children: noteText })
      ] })
    ] }) })
  ] }) });
}

export { FeatureLockedState };
//# sourceMappingURL=feature-locked-state.js.map
//# sourceMappingURL=feature-locked-state.js.map