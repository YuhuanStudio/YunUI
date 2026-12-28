"use client";
import { RailContext } from '../../chunk-Q56XPUAI.js';
import { HoverCard, HoverCardTrigger, HoverCardContent } from '../../chunk-DJ6CBVAE.js';
import '../../chunk-YWUBTPRM.js';
import '../../chunk-KIVJMQSJ.js';
import { rowHeadingClass } from '../../chunk-NHSJQR4H.js';
import { cn } from '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function NavFlyoutCard({ title, trigger, children }) {
  const [open, setOpen] = React.useState(false);
  return /* @__PURE__ */ jsxs(HoverCard, { open, onOpenChange: setOpen, openDelay: 120, children: [
    /* @__PURE__ */ jsx(HoverCardTrigger, { asChild: true, children: trigger }),
    /* @__PURE__ */ jsxs(HoverCardContent, { side: "right", align: "start", sideOffset: 8, className: "flex w-52 min-w-0 flex-col gap-0.5 p-1", onClick: (event) => {
      if (event.target.closest("a")) setOpen(false);
    }, children: [
      /* @__PURE__ */ jsx("div", { className: cn(rowHeadingClass, "pt-1"), children: title }),
      /* @__PURE__ */ jsx(RailContext.Provider, { value: false, children })
    ] })
  ] });
}

export { NavFlyoutCard };
//# sourceMappingURL=nav-flyout.js.map
//# sourceMappingURL=nav-flyout.js.map