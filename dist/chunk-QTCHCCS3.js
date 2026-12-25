"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { jsx } from 'react/jsx-runtime';

var Avatar = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AvatarPrimitive.Root,
  {
    ref,
    className: cn(
      "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full bg-background",
      className
    ),
    ...props
  }
)); yunuiPart.displayName = AvatarPrimitive.Root.displayName; return yunuiPart; })();

var AvatarImage = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AvatarPrimitive.Image,
  {
    ref,
    className: cn("aspect-square h-full w-full object-cover", className),
    ...props
  }
)); yunuiPart.displayName = AvatarPrimitive.Image.displayName; return yunuiPart; })();

var AvatarFallback = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AvatarPrimitive.Fallback,
  {
    ref,
    className: cn(
      "flex h-full w-full items-center justify-center rounded-full bg-tile text-sm font-medium text-soft",
      className
    ),
    ...props
  }
)); yunuiPart.displayName = AvatarPrimitive.Fallback.displayName; return yunuiPart; })();


export { Avatar, AvatarFallback, AvatarImage };
//# sourceMappingURL=chunk-QTCHCCS3.js.map
//# sourceMappingURL=chunk-QTCHCCS3.js.map