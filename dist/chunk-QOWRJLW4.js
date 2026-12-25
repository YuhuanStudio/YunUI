"use client";
import { TextAction } from './chunk-XYEYUS2E.js';
import { forwardRef } from 'react';
import { Check, Copy } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var CopyAction = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ forwardRef(
  ({ copied, children, ...props }, ref) => /* @__PURE__ */ jsxs(TextAction, { ref, ...props, children: [
    copied ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Copy, { "aria-hidden": true }),
    children
  ] })
); c.displayName = "CopyAction"; return c; })();


export { CopyAction };
//# sourceMappingURL=chunk-QOWRJLW4.js.map
//# sourceMappingURL=chunk-QOWRJLW4.js.map