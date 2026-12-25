"use client";
import { StateMessage } from './chunk-XBUFKA7T.js';
import { cn } from './chunk-B6TUHL4I.js';
import { AlertCircle, Sparkles } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function FeatureLockedState({ icon, title, description, noteTitle, noteText, className }) {
  return /* @__PURE__ */ jsx("div", { className: cn("flex min-h-[60vh] items-center justify-center", className), children: /* @__PURE__ */ jsx(StateMessage, { as: "h2", icon: icon ?? /* @__PURE__ */ jsx(Sparkles, {}), title, description, children: (noteTitle || noteText) && /* @__PURE__ */ jsxs("div", { className: "mt-1 flex w-full items-start gap-2 rounded-2xl border border-dashed border-border bg-muted-soft p-3 text-left text-xs text-muted-foreground", children: [
    /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": true, className: "mt-0.5 size-3.5 shrink-0" }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      noteTitle && /* @__PURE__ */ jsx("p", { className: "m-0 font-medium text-soft", children: noteTitle }),
      noteText && /* @__PURE__ */ jsx("p", { className: "m-0", children: noteText })
    ] })
  ] }) }) });
}

export { FeatureLockedState };
//# sourceMappingURL=chunk-HOGRQR6G.js.map
//# sourceMappingURL=chunk-HOGRQR6G.js.map