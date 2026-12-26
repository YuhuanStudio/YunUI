"use client";
import { Button } from './chunk-ZEY7FKEQ.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { FieldError } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useId, useState, useRef } from 'react';
import { Check } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var LABELS = {
  accept: "Accept",
  accepted: "Accepted",
  otherOptions: "Other options"
};
var CONFIDENCE = {
  high: "High confidence.",
  medium: "Medium confidence.",
  low: "Low confidence.",
  none: "Not enough to go on."
};
function Swap({ done, from, to }) {
  return /* @__PURE__ */ jsxs("span", { className: "grid justify-items-center", children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": done || void 0, className: cn("col-start-1 row-start-1", done && "invisible"), children: from }),
    /* @__PURE__ */ jsxs("span", { "aria-hidden": !done || void 0, className: cn("col-start-1 row-start-1 inline-flex items-center gap-1.5", !done && "invisible"), children: [
      /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-3.5" }),
      to
    ] })
  ] });
}
function RecommendationCard({ options, title, selectedId, defaultSelectedId, onSelectedChange, acceptedId, onAccept, busy, error, labels, className }) {
  const L = mergeLabels(LABELS, labels);
  const id = useId();
  const [ownSelected, setOwnSelected] = useState(defaultSelectedId);
  const [ownAccepted, setOwnAccepted] = useState(null);
  const action = useRef(null);
  const active = options.find((option) => option.id === (selectedId ?? ownSelected)) ?? options[0];
  if (!active) return null;
  const others = options.filter((option) => option.id !== active.id);
  const done = (acceptedId !== void 0 ? acceptedId : ownAccepted) === active.id;
  const sure = active.confidence ? labels?.confidence?.[active.confidence] ?? CONFIDENCE[active.confidence] : null;
  const pick = (next) => {
    if (selectedId === void 0) setOwnSelected(next);
    onSelectedChange?.(next);
    action.current?.focus({ preventScroll: true });
  };
  const accept = () => {
    if (done || busy) return;
    if (acceptedId === void 0 && !error) setOwnAccepted(active.id);
    onAccept?.(active.id);
  };
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "recommendation-card", "aria-labelledby": title != null ? `${id}title` : void 0, className: cn("w-full min-w-0 max-w-md rounded-2xl border border-border bg-card", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "p-4 pb-3", children: [
      title != null ? /* @__PURE__ */ jsx("h3", { id: `${id}title`, className: "m-0 mb-1 break-words text-sm font-semibold text-foreground", children: title }) : null,
      /* @__PURE__ */ jsx("div", { "aria-live": "polite", children: /* @__PURE__ */ jsxs("div", { "data-option": active.id, className: "motion-enter min-w-0", children: [
        /* @__PURE__ */ jsx("p", { className: "m-0 break-words text-ui text-foreground", children: active.title }),
        active.reason != null || sure ? /* @__PURE__ */ jsxs("div", { className: "mt-1 break-words text-xs text-muted-foreground", children: [
          active.reason,
          active.reason != null && sure ? " " : null,
          sure ? /* @__PURE__ */ jsx("span", { "data-confidence": active.confidence, children: sure }) : null
        ] }) : null
      ] }, active.id) }),
      error != null && !done ? /* @__PURE__ */ jsx("div", { role: "alert", className: "mt-2", children: /* @__PURE__ */ jsx(FieldError, { children: error }) }) : null,
      /* @__PURE__ */ jsx("div", { className: "mt-3", children: /* @__PURE__ */ jsx(Button, { ref: action, type: "button", size: "sm", variant: done ? "secondary" : "primary", loading: busy, "aria-disabled": done || void 0, onClick: accept, children: /* @__PURE__ */ jsx(Swap, { done, from: active.actionLabel ?? L.accept, to: active.doneLabel ?? L.accepted }) }) })
    ] }),
    /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: done ? active.doneLabel ?? L.accepted : "" }),
    others.length ? (
      // The rows' fill reaches out to 4px from the card; their words keep the card's own text line.
      /* @__PURE__ */ jsxs("div", { role: "group", "aria-label": L.otherOptions, className: "px-1 pb-1", children: [
        /* @__PURE__ */ jsx("p", { className: "m-0 px-3 pb-0.5 text-2xs font-medium text-muted-foreground", children: L.otherOptions }),
        others.map((option) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => pick(option.id), className: "dropdown-item min-h-8 w-full whitespace-normal break-words px-3 text-left text-ui focus-ring-inset", children: option.summary ?? option.title }, option.id))
      ] })
    ) : null
  ] });
}

export { RecommendationCard };
//# sourceMappingURL=chunk-RTB7A72U.js.map
//# sourceMappingURL=chunk-RTB7A72U.js.map