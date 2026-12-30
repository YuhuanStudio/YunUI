"use client";
import { Chevron } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useState } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function ErrorDetails({ details, labels, className }) {
  const [Body, setBody] = useState();
  if (!details && details !== 0) return null;
  const word = labels?.details ?? "Details";
  return /* @__PURE__ */ jsxs("details", { className: cn("group w-full min-w-0", className), onToggle: () => {
    void import('./parts/primitives/error-details-body.js').then((m) => setBody(() => m.ErrorDetailsBody), () => {
    });
  }, children: [
    /* @__PURE__ */ jsxs("summary", { className: "yunui-details focus-ring-inset", children: [
      word,
      /* @__PURE__ */ jsx(Chevron, { className: "group-open:rotate-180" })
    ] }),
    Body && /* @__PURE__ */ jsx(Body, { details, labels })
  ] });
}

export { ErrorDetails };
//# sourceMappingURL=chunk-6UZTMTAI.js.map
//# sourceMappingURL=chunk-6UZTMTAI.js.map