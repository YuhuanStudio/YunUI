"use client";
import { IconTile } from './chunk-KDAOEK57.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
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
      className: `card p-4 flex flex-col gap-4 sm:flex-row sm:items-center hover:border-edge transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) group outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`,
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 flex-1 min-w-0", children: [
          /* @__PURE__ */ jsx(IconTile, { size: 40, children: /* @__PURE__ */ jsx(GraduationCap, {}) }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx("h3", { className: "font-semibold text-sm", children: title }),
            /* @__PURE__ */ jsx("p", { className: "text-ui text-muted-foreground", children: description }),
            features.length > 0 && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground mt-1", children: features.join(" \xB7 ") })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("span", { className: "btn btn-secondary w-full shrink-0 sm:w-auto", children: [
          ctaText,
          /* @__PURE__ */ jsx(ArrowRight, { className: "size-3.5 transition-transform group-hover:translate-x-0.5" })
        ] })
      ]
    }
  );
}

export { FellowsBanner };
//# sourceMappingURL=chunk-7WPQXVS5.js.map
//# sourceMappingURL=chunk-7WPQXVS5.js.map