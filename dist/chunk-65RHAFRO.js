"use client";
import { ResultLine } from './chunk-6VJWBN6Z.js';
import { IconAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Check } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function MistakeCard({ prompt, given, answer, explanation, meta, onResolve, renderText, labels, className }) {
  const text = (s) => renderText ? renderText(s) : s;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "mistake-card", className: cn("flex items-start gap-3 py-2", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("div", { className: "line-clamp-2 text-ui font-medium leading-6 [&_p]:m-0", children: text(prompt) }),
      /* @__PURE__ */ jsx(ResultLine, { correct: false, label: labels?.given ?? "Your answer", className: "mt-0.5", children: given ? text(given) : /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: labels?.noAnswer ?? "(no answer)" }) }),
      /* @__PURE__ */ jsx(ResultLine, { correct: true, label: labels?.answer ?? "Answer", className: "mt-0.5", children: text(answer) }),
      explanation && /* @__PURE__ */ jsx("div", { className: "mt-0.5 pl-5 text-xs leading-5 text-muted-foreground [&_p]:m-0", children: text(explanation) }),
      meta != null && /* @__PURE__ */ jsx("p", { className: "mt-1 text-2xs text-muted-foreground", children: meta })
    ] }),
    onResolve && /* @__PURE__ */ jsx(IconAction, { size: "md", label: labels?.resolve ?? "I know this now", onClick: onResolve, children: /* @__PURE__ */ jsx(Check, { "aria-hidden": true }) })
  ] });
}

export { MistakeCard };
//# sourceMappingURL=chunk-65RHAFRO.js.map
//# sourceMappingURL=chunk-65RHAFRO.js.map