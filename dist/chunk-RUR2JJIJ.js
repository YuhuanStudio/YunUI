"use client";
import { IconTile } from './chunk-LLPIGRPP.js';
import { Button } from './chunk-TG3WIFOL.js';
import { useYunUI } from './chunk-EEWQJM6B.js';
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
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-1 items-center gap-3", children: [
          /* @__PURE__ */ jsx(IconTile, { size: 32, children: /* @__PURE__ */ jsx(GraduationCap, {}) }),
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
//# sourceMappingURL=chunk-RUR2JJIJ.js.map
//# sourceMappingURL=chunk-RUR2JJIJ.js.map