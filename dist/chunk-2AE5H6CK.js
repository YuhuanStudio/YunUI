"use client";
import { useYunUI } from './chunk-IFVGZ3YQ.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var Breadcrumb = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ "aria-label": ariaLabel = "Breadcrumb", ...props }, ref) => /* @__PURE__ */ jsx("nav", { ref, "aria-label": ariaLabel, ...props })); c.displayName = "Breadcrumb"; return c; })();

var BreadcrumbList = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "ol",
  {
    ref,
    className: cn(
      "flex flex-wrap items-center gap-1.5 text-ui text-muted-foreground",
      className
    ),
    ...props
  }
)); c.displayName = "BreadcrumbList"; return c; })();

var BreadcrumbItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "li",
  {
    ref,
    className: cn("inline-flex min-w-0 items-center gap-1.5 break-words", className),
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
      className: cn("inline-block min-w-0 rounded-md py-0.5 transition-colors hover:text-foreground focus-ring", className),
      ...props
    }
  );
}

var BreadcrumbPage = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  "span",
  {
    ref,
    "aria-current": "page",
    className: cn("min-w-0 break-words font-medium text-foreground", className),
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
    className: cn("[&>svg]:size-3.5 text-muted-foreground", className),
    ...props,
    children: children ?? /* @__PURE__ */ jsx(ChevronRight, {})
  }
); c.displayName = "BreadcrumbSeparator"; return c; })();

var BreadcrumbEllipsis = /* @__PURE__ */ (() => { const c = ({
  className,
  label = "More",
  ...props
}) => /* @__PURE__ */ jsxs(
  "span",
  {
    role: "presentation",
    className: cn("flex size-6 items-center justify-center", className),
    ...props,
    children: [
      /* @__PURE__ */ jsx(MoreHorizontal, { size: 14, "aria-hidden": true }),
      /* @__PURE__ */ jsx("span", { className: "sr-only", children: label })
    ]
  }
); c.displayName = "BreadcrumbEllipsis"; return c; })();


export { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator };
//# sourceMappingURL=chunk-2AE5H6CK.js.map
//# sourceMappingURL=chunk-2AE5H6CK.js.map