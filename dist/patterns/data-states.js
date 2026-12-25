"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { Loader2 } from 'lucide-react';
import { cn } from '../lib/cn.js';

function TableState({
  children,
  loading = false,
  surface = "plain",
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "flex items-center justify-center gap-2 p-8 text-center text-sm text-muted-foreground",
        surface === "card" && "card",
        className
      ),
      ...props,
      children: [
        loading && /* @__PURE__ */ jsx(Loader2, { "aria-hidden": true, className: "h-4 w-4 animate-spin" }),
        children
      ]
    }
  );
}
function StatGrid({ children, columns = 4, className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn(
        "grid grid-cols-2 gap-4",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-3",
        columns === 4 && "sm:grid-cols-4",
        className
      ),
      ...props,
      children
    }
  );
}
function DashboardPage({
  children,
  width = "7xl",
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: cn(
        "mx-auto space-y-6",
        width === "5xl" && "max-w-5xl",
        width === "6xl" && "max-w-6xl",
        width === "7xl" && "max-w-7xl",
        className
      ),
      ...props,
      children
    }
  );
}
function SectionRow({ title, action, className, ...props }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("mb-4 flex items-center justify-between gap-3", className), ...props, children: [
    /* @__PURE__ */ jsx("h2", { className: "yunui-section-title text-sm font-semibold text-foreground", children: title }),
    action
  ] });
}

export { DashboardPage, SectionRow, StatGrid, TableState };
//# sourceMappingURL=data-states.js.map
//# sourceMappingURL=data-states.js.map