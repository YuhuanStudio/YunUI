"use client";
import { accordionHeading, accordionRow, accordionAnswerInk, accordionAnswer, accordionBox } from './chunk-SY2JRAW4.js';
import { rovingIndex } from './chunk-7NZQUPSB.js';
import { Chevron } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useId, useRef } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

function FAQ({ items, defaultOpenIndex = 0 }) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
  const id = useId();
  const questions = useRef([]);
  return /* @__PURE__ */ jsx("div", { className: cn("mx-auto max-w-3xl", accordionBox), children: items.map((faq, i) => {
    const open = openIndex === i;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h3", { className: accordionHeading, children: /* @__PURE__ */ jsxs(
        "button",
        {
          ref: (el) => {
            questions.current[i] = el;
          },
          type: "button",
          id: `${id}-question-${i}`,
          onClick: () => setOpenIndex(open ? null : i),
          onKeyDown: (e) => {
            const to = rovingIndex(e.key, i, items.length, "vertical");
            if (to === null) return;
            e.preventDefault();
            questions.current[to]?.focus();
          },
          "aria-expanded": open,
          "aria-controls": `${id}-${i}`,
          className: cn(accordionRow, "gap-3"),
          children: [
            /* @__PURE__ */ jsx("span", { className: "flex-1 break-words text-foreground", children: faq.question }),
            /* @__PURE__ */ jsx(Chevron, { open })
          ]
        }
      ) }),
      /* @__PURE__ */ jsx("div", { id: `${id}-${i}`, role: "region", "aria-labelledby": `${id}-question-${i}`, className: "motion-collapse", "data-open": open, inert: !open, children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("div", { className: cn(accordionAnswerInk, accordionAnswer), children: faq.answer }) }) })
    ] }, i);
  }) });
}

export { FAQ };
//# sourceMappingURL=chunk-JBPONT6J.js.map
//# sourceMappingURL=chunk-JBPONT6J.js.map