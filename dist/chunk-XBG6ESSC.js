"use client";
import { Chevron } from './chunk-4JOKVHAR.js';
import { useState, useId } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

function FAQ({ items, defaultOpenIndex = 0 }) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
  const id = useId();
  return /* @__PURE__ */ jsx("div", { className: "mx-auto max-w-3xl divide-y divide-hairline overflow-hidden rounded-2xl border border-border bg-card", children: items.map((faq, i) => {
    const open = openIndex === i;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: () => setOpenIndex(open ? null : i),
          "aria-expanded": open,
          "aria-controls": `${id}-${i}`,
          className: "flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset",
          children: [
            /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1 break-words text-sm font-medium text-foreground", children: faq.question }),
            /* @__PURE__ */ jsx(Chevron, { open })
          ]
        }
      ),
      /* @__PURE__ */ jsx("div", { id: `${id}-${i}`, className: "motion-collapse", "data-open": open, inert: !open, children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("div", { className: "px-4 pb-4 text-sm leading-relaxed text-muted-foreground", children: faq.answer }) }) })
    ] }, i);
  }) });
}

export { FAQ };
//# sourceMappingURL=chunk-XBG6ESSC.js.map
//# sourceMappingURL=chunk-XBG6ESSC.js.map