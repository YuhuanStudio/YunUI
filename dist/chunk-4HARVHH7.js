"use client";
import { StateMessage } from './chunk-6QDKOE7U.js';
import { cn } from './chunk-QPQLRDFA.js';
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
//# sourceMappingURL=chunk-4HARVHH7.js.map
//# sourceMappingURL=chunk-4HARVHH7.js.map