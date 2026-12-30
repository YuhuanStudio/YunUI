"use client";
import { focusTarget } from './chunk-QARZFBXF.js';
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { withEnglish } from './chunk-V7WZLNLU.js';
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
        focusTarget(target);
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
//# sourceMappingURL=chunk-6GBPJMSA.js.map
//# sourceMappingURL=chunk-6GBPJMSA.js.map