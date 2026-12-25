"use client";
import { useYunUI } from './chunk-PQGWA4C6.js';
import { cn } from './chunk-B6TUHL4I.js';
import { ArrowRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function ShinyButton({
  children,
  className,
  href,
  onClick
}) {
  const { Link } = useYunUI();
  const ButtonContent = /* @__PURE__ */ jsxs(
    "span",
    {
      className: cn(
        "btn btn-primary btn-lg group relative overflow-hidden",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("span", { className: "relative z-10 flex items-center gap-2", children: [
          children,
          /* @__PURE__ */ jsx(ArrowRight, { "aria-hidden": true, className: "size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" })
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
//# sourceMappingURL=chunk-3IAYN23S.js.map
//# sourceMappingURL=chunk-3IAYN23S.js.map