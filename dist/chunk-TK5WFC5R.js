"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { Check } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function Steps({ steps, current = 0, className, ...props }) {
  return /* @__PURE__ */ jsx("ol", { className: cn("flex flex-col", className), ...props, children: steps.map((step, i) => {
    const state = i < current ? "done" : i === current ? "active" : "upcoming";
    const isLast = i === steps.length - 1;
    return /* @__PURE__ */ jsxs("li", { className: "flex gap-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center", children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": "true",
            className: cn(
              "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-medium",
              state === "done" && "border-transparent bg-primary text-primary-foreground",
              state === "active" && "border-primary text-[color:var(--brand-ink,var(--text-primary))]",
              state === "upcoming" && "border-border text-muted-foreground"
            ),
            children: state === "done" ? /* @__PURE__ */ jsx(Check, { className: "size-3.5" }) : i + 1
          }
        ),
        !isLast && /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": "true",
            className: cn("w-px flex-1 my-1", i < current ? "bg-primary" : "bg-border")
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("div", { className: cn("min-w-0 break-words pb-6", isLast && "pb-0"), children: [
        /* @__PURE__ */ jsx(
          "p",
          {
            "aria-current": state === "active" ? "step" : void 0,
            className: cn(
              "text-sm font-medium leading-6",
              state === "upcoming" ? "text-muted-foreground" : "text-foreground"
            ),
            children: step.title
          }
        ),
        step.description && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: step.description })
      ] })
    ] }, i);
  }) });
}

export { Steps };
//# sourceMappingURL=chunk-TK5WFC5R.js.map
//# sourceMappingURL=chunk-TK5WFC5R.js.map