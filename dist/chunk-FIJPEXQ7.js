"use client";
import { ResultLine } from './chunk-6VJWBN6Z.js';
import { TextAction } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function MistakeCard({ prompt, given, answer, explanation, meta, onResolve, renderText, labels, className }) {
  const text = (s) => renderText ? renderText(s) : s;
  return /* @__PURE__ */ jsx("div", { "data-yunui": "mistake-card", className: cn("flex items-start gap-3 py-2", className), children: /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
    /* @__PURE__ */ jsx("div", { className: "line-clamp-2 text-ui font-medium leading-6 [&_p]:m-0", children: text(prompt) }),
    /* @__PURE__ */ jsx(ResultLine, { correct: false, label: labels?.given ?? "Your answer", className: "mt-0.5", children: given ? text(given) : /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: labels?.noAnswer ?? "(no answer)" }) }),
    /* @__PURE__ */ jsx(ResultLine, { correct: true, label: labels?.answer ?? "Answer", className: "mt-0.5", children: text(answer) }),
    explanation && /* @__PURE__ */ jsx("div", { className: "mt-0.5 pl-5 text-xs leading-5 text-muted-foreground [&_p]:m-0", children: text(explanation) }),
    meta != null || onResolve ? /* @__PURE__ */ jsxs("div", { className: "mt-1 flex min-h-6 flex-wrap items-center justify-between gap-x-3", children: [
      meta != null ? /* @__PURE__ */ jsx("p", { className: "m-0 min-w-0 text-2xs text-muted-foreground", children: meta }) : null,
      onResolve ? /* @__PURE__ */ jsx(TextAction, { size: "md", onClick: onResolve, className: "-mr-2 ml-auto", children: labels?.resolve ?? "Got it" }) : null
    ] }) : null
  ] }) });
}

export { MistakeCard };
//# sourceMappingURL=chunk-FIJPEXQ7.js.map
//# sourceMappingURL=chunk-FIJPEXQ7.js.map