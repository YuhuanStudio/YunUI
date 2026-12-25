"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var Card = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ className, hover, ...props }, ref) => {
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        className: cn(
          // Renders the canonical `.card` class so <Card> matches the
          // ~226 raw `className="card"` usages across the app (single look).
          "card",
          // `card-interactive` is the house hover (1px lift + one step
          // up the shadow ramp). It used to invent its own recipe here
          // — `hover:border-ring hover:shadow-lg` — which contradicted
          // the `.card:hover` every raw `className="card"` gets.
          hover && "card-interactive",
          className
        ),
        ...props
      }
    );
  }
); c.displayName = "Card"; return c; })();

var CardHeader = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("flex flex-col space-y-1 p-5", className), ...props })); c.displayName = "CardHeader"; return c; })();

var CardTitle = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("h3", { ref, className: cn("yunui-card-title text-base font-semibold leading-snug tracking-tight", className), ...props })); c.displayName = "CardTitle"; return c; })();

var CardDescription = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("p", { ref, className: cn("text-sm text-muted-foreground", className), ...props })); c.displayName = "CardDescription"; return c; })();

var CardContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("p-5 pt-0", className), ...props })); c.displayName = "CardContent"; return c; })();

var CardFooter = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("flex items-center p-5 pt-0", className), ...props })); c.displayName = "CardFooter"; return c; })();


export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
//# sourceMappingURL=chunk-RCISZU3G.js.map
//# sourceMappingURL=chunk-RCISZU3G.js.map