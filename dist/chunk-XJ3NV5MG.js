"use client";
import { mergeLabels } from './chunk-HZGBQD37.js';
import { useClientWidth } from './chunk-5NWAOVJR.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var EACH = 104;
var WORDS = {
  done: "Completed",
  failed: "Failed",
  optional: "Optional",
  position: (step, total) => `${step} of ${total}`,
  failure: (step, error) => /* @__PURE__ */ jsxs(Fragment, { children: [
    step,
    ": ",
    error
  ] })
};
function Steps({ steps, current = 0, orientation = "vertical", onStepChange, linear = true, labels, className, ...props }) {
  const words = mergeLabels(WORDS, labels);
  const across = orientation === "horizontal";
  const list = React.useRef(null);
  const width = useClientWidth(list, across);
  const tight = across && width > 0 && width < steps.length * EACH;
  const stateOf = (step, i) => step.error != null ? "failed" : i === current ? "active" : i < current || step.done ? "done" : "upcoming";
  const at = Math.min(steps.length - 1, Math.max(0, current));
  const shown = steps[at];
  const elsewhere = shown?.error == null ? steps.find((step) => step.error != null) : void 0;
  const items = /* @__PURE__ */ jsx("ol", { ref: list, "data-orientation": orientation, className: cn("m-0 list-none p-0", across ? "grid w-full grid-flow-col auto-cols-fr gap-1.5" : "flex flex-col gap-1", !across && className), ...props, children: steps.map((step, i) => {
    const state = stateOf(step, i);
    const pressable = !!onStepChange && i !== current && (!linear || i < current || step.done || step.error != null);
    const fill = state === "upcoming" ? 0 : state === "active" ? Math.min(1, Math.max(0, step.progress ?? 0.5)) : 1;
    const note = step.error ?? step.description ?? (step.optional ? words.optional : null);
    const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "yunui-step-line", "data-state": state, "data-broken": step.optional && state === "upcoming" ? "" : void 0, style: { "--step-fill": fill }, children: /* @__PURE__ */ jsx("span", { className: "yunui-step-line-fill" }) }),
      /* @__PURE__ */ jsxs("span", { className: cn("block min-w-0", tight && "sr-only"), children: [
        /* @__PURE__ */ jsx("span", { "aria-current": i === current ? "step" : void 0, className: cn("block text-ui font-medium leading-5", across ? "truncate" : "break-words", state === "upcoming" ? "text-muted-foreground" : state === "done" ? "text-soft" : "text-foreground"), children: step.title }),
        (note != null || across) && /* @__PURE__ */ jsx("span", { title: across && typeof note === "string" ? note : void 0, className: cn("block min-h-4 text-xs leading-4", across && "truncate", state === "failed" ? "text-error" : "text-muted-foreground"), children: note }),
        state === "done" && /* @__PURE__ */ jsx("span", { className: "sr-only", children: words.done }),
        state === "failed" && /* @__PURE__ */ jsx("span", { className: "sr-only", children: words.failed }),
        step.optional && (step.description != null || step.error != null) && /* @__PURE__ */ jsx("span", { className: "sr-only", children: words.optional })
      ] })
    ] });
    const box = cn("flex w-full min-w-0 rounded-xl text-left", across ? "flex-col gap-2 py-1.5" : "gap-3 py-1 pl-2 pr-3", across && !tight && "px-1.5");
    return /* @__PURE__ */ jsx("li", { className: "flex min-w-0", children: pressable ? /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onStepChange(i), className: cn(box, "transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset"), children: inner }) : /* @__PURE__ */ jsx("div", { className: box, children: inner }) }, i);
  }) });
  if (!across) return items;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "steps", className: cn("w-full min-w-0", className), children: [
    items,
    tight && shown && // the names are read from the list above; this is for the eye
    /* @__PURE__ */ jsxs("p", { "aria-hidden": "true", "data-slot": "steps-now", className: "yunui-swap-in m-0 mt-1 flex min-h-9 min-w-0 items-baseline gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: words.position(at + 1, steps.length) }),
      /* @__PURE__ */ jsxs("span", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("span", { className: "block truncate text-ui font-medium text-foreground", children: shown.title }),
        /* @__PURE__ */ jsx("span", { className: cn("block min-h-4 truncate text-xs", shown.error != null || elsewhere ? "text-error" : "text-muted-foreground"), children: elsewhere ? words.failure(elsewhere.title, elsewhere.error) : shown.error ?? shown.description ?? (shown.optional ? words.optional : null) })
      ] })
    ] }, at)
  ] });
}

export { Steps };
//# sourceMappingURL=chunk-XJ3NV5MG.js.map
//# sourceMappingURL=chunk-XJ3NV5MG.js.map