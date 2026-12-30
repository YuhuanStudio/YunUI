"use client";
import { refuse } from './chunk-HQN7FHIR.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ChoiceCard = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ selected = false, media, title, description, action, disabledReason, className, type, ...props }, ref) => {
    const why = `${React.useId()}why`;
    const off = !!disabledReason;
    const wrapped = action !== void 0;
    const frame = cn(
      "card group flex h-full w-full flex-col overflow-hidden p-0",
      // a card that cannot be chosen does not answer the pointer
      off && "hover:border-[color:var(--border-subtle)] hover:shadow-none",
      selected && "border-[color:var(--brand-ink,var(--text-primary))] hover:border-[color:var(--brand-ink,var(--text-primary))]"
    );
    const button = /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        type: type ?? "button",
        "aria-pressed": selected,
        className: cn(
          // a column from the top: a button centres what is in it when a row makes it taller
          "flex w-full flex-col items-stretch justify-start text-left",
          wrapped ? "flex-1 rounded-[inherit] focus-ring-inset" : cn(frame, !off && "card-interactive", "focus-ring"),
          off && "cursor-not-allowed",
          !wrapped && className
        ),
        ...props,
        ...off ? refuse(why, props) : void 0,
        children: [
          media != null && /* @__PURE__ */ jsx("span", { className: cn("block shrink-0 overflow-hidden bg-muted [&>img]:block [&>img]:w-full", off && "opacity-40 grayscale"), children: media }),
          /* @__PURE__ */ jsxs("span", { className: "block px-3 py-2", children: [
            /* @__PURE__ */ jsx("span", { className: cn("line-clamp-2 text-sm font-medium", off ? "text-muted-foreground" : "text-foreground"), children: title }),
            description != null && /* @__PURE__ */ jsx("span", { className: "mt-0.5 line-clamp-2 text-xs text-muted-foreground", children: description }),
            off && /* @__PURE__ */ jsx("span", { id: why, "aria-hidden": true, className: "mt-1 block text-xs text-soft", children: disabledReason })
          ] })
        ]
      }
    );
    if (!wrapped) return button;
    return /* @__PURE__ */ jsxs("div", { "data-yunui": "choice-card", className: cn(frame, !off && "cursor-pointer hover:border-border hover:shadow-sm", className), children: [
      button,
      action != null && action !== false && /* @__PURE__ */ jsx("div", { className: "flex cursor-auto flex-wrap items-center gap-2 px-3 pb-2.5", children: action })
    ] });
  }
); yunuiPart.displayName = "ChoiceCard"; return yunuiPart; })();


export { ChoiceCard };
//# sourceMappingURL=chunk-63QIORK4.js.map
//# sourceMappingURL=chunk-63QIORK4.js.map