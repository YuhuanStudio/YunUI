"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as Primitive from '@radix-ui/react-collapsible';
import { forwardRef, useState, useEffect } from 'react';
import { jsx } from 'react/jsx-runtime';

var Collapsible = Primitive.Root;
var CollapsibleTrigger2 = Primitive.CollapsibleTrigger;
var CollapsibleContent2 = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ forwardRef(({ children, ...props }, ref) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return /* @__PURE__ */ jsx(
    Primitive.CollapsibleContent,
    {
      ref,
      ...props,
      className: cn(
        "overflow-hidden",
        mounted && "data-[state=closed]:animate-fd-collapsible-up data-[state=open]:animate-fd-collapsible-down",
        props.className
      ),
      children
    }
  );
}); c.displayName = Primitive.CollapsibleContent.displayName; return c; })();


export { Collapsible, CollapsibleContent2 as CollapsibleContent, CollapsibleTrigger2 as CollapsibleTrigger };
//# sourceMappingURL=chunk-36OAC5HN.js.map
//# sourceMappingURL=chunk-36OAC5HN.js.map