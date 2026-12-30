"use client";
import { IconAction, TextAction } from './chunk-OKETOVS5.js';
import { useCopy } from './chunk-SGXM6LPG.js';
import { cn } from './chunk-QPQLRDFA.js';
import { forwardRef } from 'react';
import { AlertCircle, Check, Copy } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var GLYPH = { idle: Copy, copied: Check, failed: AlertCircle };
var CopyButton = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ forwardRef(
  ({ value, copied, onCopied, onClick, iconOnly = false, size = "sm", tone, labels, children, className, ...props }, ref) => {
    const own = useCopy(2e3, { revertFailed: true });
    const controlled = copied !== void 0;
    const state = controlled ? copied ? "copied" : "idle" : own.state;
    const words = { copy: labels?.copy ?? "Copy", copied: labels?.copied ?? "Copied", failed: labels?.failed ?? "Copy failed" };
    const word = words[state === "idle" ? "copy" : state];
    const Glyph = GLYPH[state];
    const press = (event) => {
      onClick?.(event);
      if (!controlled && value !== void 0 && !event.defaultPrevented) void own.copy(value).then((done) => onCopied?.(done));
    };
    const colour = state === "failed" ? "text-error hover:text-error" : void 0;
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      iconOnly ? /* @__PURE__ */ jsx(IconAction, { ref, label: word, size, tone, className: cn(colour, className), onClick: press, ...props, children: /* @__PURE__ */ jsx(Glyph, { "aria-hidden": true }) }) : /* @__PURE__ */ jsxs(TextAction, { ref, size, tone, className: cn(colour, className), onClick: press, ...props, children: [
        /* @__PURE__ */ jsx(Glyph, { "aria-hidden": true }),
        children ?? // "Copy" and "Copied" share a cell, so the button never moves its neighbours. Room for the words of a
        // failure would stand empty for nearly everybody: those widen the button when they come.
        /* @__PURE__ */ jsx("span", { className: "grid justify-items-start", children: ["idle", "copied", ...state === "failed" ? ["failed"] : []].map((each) => /* @__PURE__ */ jsx("span", { "aria-hidden": each !== state || void 0, className: cn("col-start-1 row-start-1", each !== state && "invisible"), children: words[each === "idle" ? "copy" : each] }, each)) })
      ] }),
      !controlled && /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: state === "idle" ? "" : words[state] })
    ] });
  }
); yunuiPart.displayName = "CopyButton"; return yunuiPart; })();


export { CopyButton };
//# sourceMappingURL=chunk-TS22IFHV.js.map
//# sourceMappingURL=chunk-TS22IFHV.js.map