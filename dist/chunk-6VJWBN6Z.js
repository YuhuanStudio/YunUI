"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { Check, X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function ResultLine({ correct, label, className, children }) {
  const Mark = correct ? Check : X;
  return /* @__PURE__ */ jsxs("div", { "data-result": correct ? "correct" : "wrong", className: cn("flex items-start gap-1.5 text-xs leading-5", className), children: [
    /* @__PURE__ */ jsx(Mark, { "aria-hidden": true, className: cn("mt-[3px] size-3.5 shrink-0", correct ? "text-success" : "text-error") }),
    label && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-muted-foreground", children: label }),
    /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1 text-foreground [&_p]:m-0", children })
  ] });
}

export { ResultLine };
//# sourceMappingURL=chunk-6VJWBN6Z.js.map
//# sourceMappingURL=chunk-6VJWBN6Z.js.map