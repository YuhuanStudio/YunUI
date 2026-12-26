"use client";
import { IconAction, TextAction } from './chunk-7Q3SMPFW.js';
import { useCopy } from './chunk-SYYXWRZU.js';
import { cn } from './chunk-B6TUHL4I.js';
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
        children ?? // every word takes the same cell, so the button is as wide as the longest and never moves its neighbours
        /* @__PURE__ */ jsx("span", { className: "grid justify-items-start", children: ["idle", "copied", "failed"].map((each) => /* @__PURE__ */ jsx("span", { "aria-hidden": each !== state || void 0, className: cn("col-start-1 row-start-1", each !== state && "invisible"), children: words[each === "idle" ? "copy" : each] }, each)) })
      ] }),
      !controlled && /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: state === "idle" ? "" : words[state] })
    ] });
  }
); yunuiPart.displayName = "CopyButton"; return yunuiPart; })();


export { CopyButton };
//# sourceMappingURL=chunk-HG36QQLT.js.map
//# sourceMappingURL=chunk-HG36QQLT.js.map