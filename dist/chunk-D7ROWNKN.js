"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var Card = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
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
); yunuiPart.displayName = "Card"; return yunuiPart; })();

var CardHeader = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("flex flex-col space-y-1 p-4", className), ...props })); yunuiPart.displayName = "CardHeader"; return yunuiPart; })();

var CardTitle = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("h3", { ref, className: cn("yunui-card-title m-0 text-sm font-semibold leading-snug", className), ...props })); yunuiPart.displayName = "CardTitle"; return yunuiPart; })();

var CardDescription = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("p", { ref, className: cn("m-0 text-ui text-muted-foreground", className), ...props })); yunuiPart.displayName = "CardDescription"; return yunuiPart; })();

var CardContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("p-4 pt-0", className), ...props })); yunuiPart.displayName = "CardContent"; return yunuiPart; })();

var CardFooter = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("flex items-center gap-2 p-4 pt-0", className), ...props })); yunuiPart.displayName = "CardFooter"; return yunuiPart; })();


export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
//# sourceMappingURL=chunk-D7ROWNKN.js.map
//# sourceMappingURL=chunk-D7ROWNKN.js.map