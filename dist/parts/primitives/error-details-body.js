"use client";
import { CopyButton } from '../../chunk-TS22IFHV.js';
import '../../chunk-OKETOVS5.js';
import '../../chunk-SGXM6LPG.js';
import '../../chunk-Z7DTJZKY.js';
import '../../chunk-QPQLRDFA.js';
import '../../chunk-YQZMSOMH.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function ErrorDetailsBody({ details, labels }) {
  const raw = typeof details === "string";
  return /* @__PURE__ */ jsxs("div", { className: "mt-1 flex min-w-0 text-start items-start gap-1 rounded-xl bg-muted-soft px-2 py-1.5", children: [
    raw ? (
      // machine text reads left to right in every language; it takes the focus so the keyboard can scroll it
      /* @__PURE__ */ jsx("pre", { dir: "ltr", tabIndex: 0, "aria-label": labels?.details ?? "Details", className: "m-0 max-h-40 min-w-0 flex-1 select-text overflow-auto whitespace-pre-wrap break-words rounded-md py-0.5 font-mono text-2xs leading-4 text-soft focus-ring-inset", children: details })
    ) : /* @__PURE__ */ jsx("div", { className: "max-h-40 min-w-0 flex-1 overflow-auto text-xs text-soft", children: details }),
    raw && /* @__PURE__ */ jsx(CopyButton, { iconOnly: true, value: details, labels })
  ] });
}

export { ErrorDetailsBody };
//# sourceMappingURL=error-details-body.js.map
//# sourceMappingURL=error-details-body.js.map