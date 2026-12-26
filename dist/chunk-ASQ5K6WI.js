"use client";
import { useYunUI } from './chunk-5BLBDAAO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { ArrowRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function ShinyButton({
  children,
  className,
  href,
  onClick,
  size = "md"
}) {
  const { Link } = useYunUI();
  const ButtonContent = /* @__PURE__ */ jsxs(
    "span",
    {
      className: cn(
        "btn btn-primary group relative overflow-hidden",
        size === "lg" && "btn-lg",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("span", { className: "relative z-10 flex items-center gap-1.5", children: [
          children,
          /* @__PURE__ */ jsx(ArrowRight, { "aria-hidden": true, className: "size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" })
        ] }),
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "yunui-shine absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-background/25 to-transparent" })
      ]
    }
  );
  const focusCls = "inline-flex rounded-full focus-ring";
  if (href) {
    return /* @__PURE__ */ jsx(Link, { href, onClick, className: focusCls, children: ButtonContent });
  }
  return /* @__PURE__ */ jsx("button", { type: "button", onClick, className: focusCls, children: ButtonContent });
}

export { ShinyButton };
//# sourceMappingURL=chunk-ASQ5K6WI.js.map
//# sourceMappingURL=chunk-ASQ5K6WI.js.map