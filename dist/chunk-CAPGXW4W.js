"use client";
import { Spinner } from './chunk-5FCHPPN4.js';
import { cn } from './chunk-HB7CGNBN.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function PageLoader({ title, subtitle, className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn("flex items-center justify-center min-h-dvh w-full", className),
      ...props,
      children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-4", children: [
        /* @__PURE__ */ jsx(Spinner, { size: "lg" }),
        (title || subtitle) && /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-1", children: [
          title && /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-sm font-medium", children: title }),
          subtitle && /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-xs", children: subtitle })
        ] })
      ] })
    }
  );
}

export { PageLoader };
//# sourceMappingURL=chunk-CAPGXW4W.js.map
//# sourceMappingURL=chunk-CAPGXW4W.js.map