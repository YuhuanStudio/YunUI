"use client";
import { jsx } from 'react/jsx-runtime';
import * as Primitive from '@radix-ui/react-collapsible';
import { forwardRef, useState, useEffect } from 'react';
import { cn } from '../lib/cn.js';

const Collapsible = Primitive.Root;
const CollapsibleTrigger = Primitive.CollapsibleTrigger;
const CollapsibleContent = forwardRef(({ children, ...props }, ref) => {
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
});
CollapsibleContent.displayName = Primitive.CollapsibleContent.displayName;

export { Collapsible, CollapsibleContent, CollapsibleTrigger };
//# sourceMappingURL=collapsible.js.map
//# sourceMappingURL=collapsible.js.map