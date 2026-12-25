"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { ArrowRight } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { useYunUI } from '../adapters/context.js';

function ShinyButton({
  children,
  className,
  href,
  onClick
}) {
  const { Link } = useYunUI();
  const ButtonContent = /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "group relative flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-(--text-primary) px-5 py-2.5 text-[15px] leading-[1.375rem] font-semibold text-background transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) hover:ring-2 hover:ring-(--accent) hover:ring-offset-2 hover:ring-offset-background",
        className
      ),
      children: [
        /* @__PURE__ */ jsxs("span", { className: "relative z-10 flex items-center gap-2", children: [
          children,
          /* @__PURE__ */ jsx(ArrowRight, { className: "h-4 w-4 transition-transform group-hover:translate-x-1" })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 block animate-shimmer bg-linear-to-r from-transparent via-(--text-primary)/10 to-transparent bg-size-[200%_100%]" })
      ]
    }
  );
  const focusCls = "rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-(--accent) focus-visible:ring-offset-2 focus-visible:ring-offset-background";
  if (href) {
    return /* @__PURE__ */ jsx(Link, { href, onClick, className: focusCls, children: ButtonContent });
  }
  return /* @__PURE__ */ jsx("button", { type: "button", onClick, className: focusCls, children: ButtonContent });
}

export { ShinyButton };
//# sourceMappingURL=shiny-button.js.map
//# sourceMappingURL=shiny-button.js.map