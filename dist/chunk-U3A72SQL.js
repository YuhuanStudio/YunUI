"use client";
import { useYunUI } from './chunk-RPDKSCFC.js';
import { withEnglish } from './chunk-EMIYIT2J.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var SkipLink = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ href, children, className, onClick, ...props }, ref) => {
  const t = withEnglish(useYunUI().useT("common.skipLink"), "common.skipLink");
  return /* @__PURE__ */ jsx(
    "a",
    {
      ref,
      href,
      ...props,
      onClick: (event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const target = document.getElementById(href.slice(1));
        if (!target) return;
        event.preventDefault();
        if (!target.hasAttribute("tabindex")) {
          const outline = target.style.outline;
          target.setAttribute("tabindex", "-1");
          target.style.outline = "none";
          target.addEventListener("blur", () => {
            target.removeAttribute("tabindex");
            target.style.outline = outline;
          }, { once: true });
        }
        target.focus({ preventScroll: true });
        target.scrollIntoView?.({ block: "start" });
      },
      className: cn(
        "fixed start-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-[1000] inline-flex h-9 max-w-[calc(100vw-1.5rem)] items-center rounded-full border border-border bg-popover px-4 text-ui font-medium text-foreground no-underline shadow-raised focus-ring not-focus:sr-only",
        className
      ),
      children: /* @__PURE__ */ jsx("span", { className: "truncate", children: children ?? t("label") })
    }
  );
}); yunuiPart.displayName = "SkipLink"; return yunuiPart; })();


export { SkipLink };
//# sourceMappingURL=chunk-U3A72SQL.js.map
//# sourceMappingURL=chunk-U3A72SQL.js.map