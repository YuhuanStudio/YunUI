"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function FAQ({ items, defaultOpenIndex = 0 }) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
  const faqs = items;
  return /* @__PURE__ */ jsx("div", { className: "max-w-3xl mx-auto space-y-4", children: faqs.map((faq, i) => /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "glass-card overflow-hidden transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
        openIndex === i ? "bg-card ring-1 ring-(--accent-muted)" : "hover:bg-hover"
      ),
      children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => setOpenIndex(openIndex === i ? null : i),
            "aria-expanded": openIndex === i,
            className: "w-full flex items-center justify-between p-6 text-left gap-4 rounded-[inherit] focus-ring-inset",
            children: [
              /* @__PURE__ */ jsx("span", { className: "font-semibold text-foreground flex-1 min-w-0", children: faq.question }),
              /* @__PURE__ */ jsx("span", { className: cn("text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard) shrink-0", openIndex === i ? "rotate-45" : ""), children: /* @__PURE__ */ jsx(Plus, { className: "w-5 h-5" }) })
            ]
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "motion-collapse", "data-open": openIndex === i, inert: openIndex !== i, children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("div", { className: "px-6 pb-6 text-muted-foreground text-sm leading-relaxed", children: faq.answer }) }) })
      ]
    },
    i
  )) });
}

export { FAQ };
//# sourceMappingURL=chunk-QQNICKTA.js.map
//# sourceMappingURL=chunk-QQNICKTA.js.map