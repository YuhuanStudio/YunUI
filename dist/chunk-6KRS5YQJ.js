"use client";
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { ChevronRight } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var Breadcrumb = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ "aria-label": ariaLabel = "Breadcrumb", ...props }, ref) => /* @__PURE__ */ jsx("nav", { ref, "aria-label": ariaLabel, ...props })); c.displayName = "Breadcrumb"; return c; })();

var BreadcrumbList = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "ol",
  {
    ref,
    className: cn(
      "flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground sm:gap-2.5",
      className
    ),
    ...props
  }
)); c.displayName = "BreadcrumbList"; return c; })();

var BreadcrumbItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "li",
  {
    ref,
    className: cn("inline-flex items-center gap-1.5", className),
    ...props
  }
)); c.displayName = "BreadcrumbItem"; return c; })();

function BreadcrumbLink({
  className,
  href,
  ...props
}) {
  const { Link } = useYunUI();
  return /* @__PURE__ */ jsx(
    Link,
    {
      href,
      className: cn("transition-colors hover:text-foreground", className),
      ...props
    }
  );
}

var BreadcrumbPage = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "span",
  {
    ref,
    "aria-current": "page",
    className: cn("font-medium text-foreground", className),
    ...props
  }
)); c.displayName = "BreadcrumbPage"; return c; })();

var BreadcrumbSeparator = /* @__PURE__ */ (() => { const c = ({
  children,
  className,
  ...props
}) => /* @__PURE__ */ jsx(
  "li",
  {
    role: "presentation",
    "aria-hidden": "true",
    className: cn("[&>svg]:size-3.5 text-muted-foreground/60", className),
    ...props,
    children: children ?? /* @__PURE__ */ jsx(ChevronRight, {})
  }
); c.displayName = "BreadcrumbSeparator"; return c; })();

var BreadcrumbEllipsis = /* @__PURE__ */ (() => { const c = ({
  className,
  ...props
}) => /* @__PURE__ */ jsxs(
  "span",
  {
    role: "presentation",
    "aria-hidden": "true",
    className: cn("flex h-9 w-9 items-center justify-center", className),
    ...props,
    children: [
      /* @__PURE__ */ jsx("span", { className: "text-base leading-none", children: "\u2026" }),
      /* @__PURE__ */ jsx("span", { className: "sr-only", children: "More" })
    ]
  }
); c.displayName = "BreadcrumbEllipsis"; return c; })();


export { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator };
//# sourceMappingURL=chunk-6KRS5YQJ.js.map
//# sourceMappingURL=chunk-6KRS5YQJ.js.map