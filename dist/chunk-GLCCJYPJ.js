"use client";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './chunk-AN4ELIQF.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function FAQ({ items, defaultOpenIndex = 0 }) {
  return /* @__PURE__ */ jsx(Accordion, { type: "single", collapsible: true, defaultValue: defaultOpenIndex === null ? void 0 : String(defaultOpenIndex), className: "mx-auto max-w-3xl", children: items.map((faq, i) => /* @__PURE__ */ jsxs(AccordionItem, { value: String(i), children: [
    /* @__PURE__ */ jsx(AccordionTrigger, { className: "gap-3", children: /* @__PURE__ */ jsx("span", { className: "flex-1 break-words text-foreground", children: faq.question }) }),
    /* @__PURE__ */ jsx(AccordionContent, { keepMounted: true, children: faq.answer })
  ] }, i)) });
}

export { FAQ };
//# sourceMappingURL=chunk-GLCCJYPJ.js.map
//# sourceMappingURL=chunk-GLCCJYPJ.js.map