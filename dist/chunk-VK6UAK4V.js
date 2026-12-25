"use client";
import { useYunUI } from './chunk-PQGWA4C6.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function AuthShell({
  brand,
  homeHref,
  title,
  subtitle,
  error,
  icon,
  children,
  footer,
  centered = false,
  width = "sm",
  className,
  cardClassName,
  ...props
}) {
  const { Link } = useYunUI();
  const brandRowClass = "flex items-center justify-center gap-2.5 mb-8";
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn(
        "min-h-dvh bg-background flex items-center justify-center px-6",
        className
      ),
      ...props,
      children: /* @__PURE__ */ jsxs("div", { className: cn("w-full", width === "sm" ? "max-w-sm" : "max-w-md"), children: [
        brand != null && (homeHref ? /* @__PURE__ */ jsx(Link, { href: homeHref, className: cn(brandRowClass, "rounded-lg focus-ring"), children: brand }) : /* @__PURE__ */ jsx("div", { className: brandRowClass, children: brand })),
        /* @__PURE__ */ jsxs(
          "div",
          {
            className: cn(
              "p-6 bg-card border border-border rounded-2xl",
              centered && "text-center",
              cardClassName
            ),
            children: [
              icon != null && /* @__PURE__ */ jsx("div", { className: "flex justify-center mb-4", children: icon }),
              title != null && /* @__PURE__ */ jsx(
                "h1",
                {
                  className: cn(
                    "text-xl font-semibold text-center",
                    subtitle != null ? "mb-2" : "mb-6"
                  ),
                  children: title
                }
              ),
              subtitle != null && /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-sm text-center mb-6", children: subtitle }),
              error ? /* @__PURE__ */ jsx("div", { role: "alert", className: "mb-4 p-3 bg-error-soft text-error text-sm rounded-lg border border-error-soft", children: error }) : null,
              children
            ]
          }
        ),
        footer != null && /* @__PURE__ */ jsx("div", { className: "mt-6 text-center text-sm text-muted-foreground", children: footer })
      ] })
    }
  );
}

export { AuthShell };
//# sourceMappingURL=chunk-VK6UAK4V.js.map
//# sourceMappingURL=chunk-VK6UAK4V.js.map