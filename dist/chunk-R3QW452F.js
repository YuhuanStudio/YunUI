"use client";
import { StateMessage } from './chunk-XBUFKA7T.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Sparkles } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function FeatureLockedState({ icon, title, description, action, noteTitle, noteText, className }) {
  return /* @__PURE__ */ jsx("div", { className: cn("flex min-h-[60vh] items-center justify-center", className), children: /* @__PURE__ */ jsx(StateMessage, { as: "h2", className: "text-balance", icon: icon ?? /* @__PURE__ */ jsx(Sparkles, {}), title, description, action, children: (noteTitle || noteText) && // under the button
  /* @__PURE__ */ jsxs("div", { className: "order-last w-full text-xs text-muted-foreground", children: [
    noteTitle && /* @__PURE__ */ jsx("p", { className: "m-0 font-medium text-soft", children: noteTitle }),
    noteText && /* @__PURE__ */ jsx("p", { className: "m-0", children: noteText })
  ] }) }) });
}

export { FeatureLockedState };
//# sourceMappingURL=chunk-R3QW452F.js.map
//# sourceMappingURL=chunk-R3QW452F.js.map