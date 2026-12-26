"use client";
import { Button } from './chunk-ZEY7FKEQ.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
import { GraduationCap, ArrowRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function FellowsBanner({
  title,
  description,
  ctaText,
  features = [],
  href = "/fellows",
  className = ""
}) {
  const { Link } = useYunUI();
  return /* @__PURE__ */ jsxs(
    Link,
    {
      href,
      className: `card group flex flex-col gap-3 p-4 hover:border-edge focus-ring sm:flex-row sm:items-center ${className}`,
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 items-start gap-2.5", children: [
          /* @__PURE__ */ jsx(GraduationCap, { "aria-hidden": true, className: "mt-0.5 size-4 shrink-0 text-muted-foreground" }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx("h3", { className: "font-semibold text-sm", children: title }),
            /* @__PURE__ */ jsx("p", { className: "text-ui text-muted-foreground", children: description }),
            features.length > 0 && /* @__PURE__ */ jsx("p", { className: "mt-1 text-2xs text-muted-foreground", children: features.join(" \xB7 ") })
          ] })
        ] }),
        /* @__PURE__ */ jsx(Button, { asChild: true, variant: "secondary", size: "sm", className: "w-full shrink-0 sm:w-auto", children: /* @__PURE__ */ jsxs("span", { children: [
          ctaText,
          /* @__PURE__ */ jsx(ArrowRight, { "aria-hidden": true, className: "size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" })
        ] }) })
      ]
    }
  );
}

export { FellowsBanner };
//# sourceMappingURL=chunk-77JPWLC7.js.map
//# sourceMappingURL=chunk-77JPWLC7.js.map