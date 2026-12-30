"use client";
import { Dialog, DialogContent, DialogTitle } from '../../chunk-JMD65GPQ.js';
import '../../chunk-3QIYJTZV.js';
import '../../chunk-LGXVZSVS.js';
import '../../chunk-SIHQAQMB.js';
import '../../chunk-4V7QC4WT.js';
import '../../chunk-YDO5NCZ7.js';
import '../../chunk-OKETOVS5.js';
import '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function AgentScreenViewer({ open, onOpenChange, opener, screen, ratio, title, closeLabel, heading, status, slot, children }) {
  return /* @__PURE__ */ jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(
    DialogContent,
    {
      closeLabel,
      "aria-describedby": void 0,
      className: "flex max-h-[calc(100dvh-1rem)] max-w-none flex-col gap-3 overflow-y-auto p-3 [&>button:last-child]:right-3 [&>button:last-child]:top-3 rtl:[&>button:last-child]:left-3 rtl:[&>button:last-child]:right-auto",
      style: { width: `min(calc(100vw - 1rem), 75rem, max(20rem, calc((100dvh - 11rem) * ${ratio} + 1.625rem)))` },
      onOpenAutoFocus: (event) => {
        event.preventDefault();
        event.currentTarget.focus();
      },
      onCloseAutoFocus: (event) => {
        event.preventDefault();
        opener.current?.focus();
      },
      onInteractOutside: (event) => {
        if (screen?.contains(event.target)) event.preventDefault();
      },
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 ps-1 pe-10", children: [
          heading(/* @__PURE__ */ jsx(DialogTitle, { className: "m-0 truncate p-0 text-sm font-semibold leading-5", title, children: title })),
          /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-3", children: status })
        ] }),
        /* @__PURE__ */ jsx("div", { ref: slot, className: "relative w-full shrink-0 overflow-hidden rounded-xl", style: { aspectRatio: String(ratio) } }),
        children ? /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center justify-end gap-2", children }) : null
      ]
    }
  ) });
}

export { AgentScreenViewer };
//# sourceMappingURL=agent-screen-viewer.js.map
//# sourceMappingURL=agent-screen-viewer.js.map