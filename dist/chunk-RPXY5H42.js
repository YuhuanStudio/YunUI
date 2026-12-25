"use client";
import { scrimClass, titleClass, footerClass } from './chunk-PMNGKIPV.js';
import { IconAction, dialogClass } from './chunk-4JOKVHAR.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var Dialog = DialogPrimitive.Root;
var DialogTrigger = DialogPrimitive.Trigger;
var DialogPortal = DialogPrimitive.Portal;
var DialogClose = DialogPrimitive.Close;
var DialogOverlay = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DialogPrimitive.Overlay,
  {
    ref,
    className: cn(
      "fixed inset-0 z-50",
      scrimClass,
      "data-[state=open]:animate-in data-[state=closed]:animate-out",
      "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    ),
    ...props
  }
)); c.displayName = DialogPrimitive.Overlay.displayName; return c; })();

var DialogContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, closeLabel, ...props }, ref) => /* @__PURE__ */ jsxs(DialogPortal, { children: [
  /* @__PURE__ */ jsx(DialogOverlay, {}),
  /* @__PURE__ */ jsxs(
    DialogPrimitive.Content,
    {
      ref,
      className: cn(
        "fixed left-[50%] top-[50%] z-50 w-[calc(100%-2rem)] max-w-lg translate-x-[-50%] translate-y-[-50%]",
        // The title line and the close button share a 48px band; everything else has 20px around it.
        "max-h-[85dvh] overflow-y-auto px-5 pb-5 pt-3",
        // Dialogs may be nested above another modal. Keep the content
        // surface opaque so labels and controls below never bleed through.
        dialogClass,
        "yunui-dialog-motion",
        className
      ),
      ...props,
      children: [
        children,
        /* @__PURE__ */ jsx(DialogPrimitive.Close, { asChild: true, children: /* @__PURE__ */ jsx(IconAction, { size: "md", label: closeLabel ?? "Close", className: "absolute right-3 top-3", children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) }) })
      ]
    }
  )
] })); c.displayName = DialogPrimitive.Content.displayName; return c; })();

function DialogHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx("div", { className: cn("mb-3 flex min-h-7 flex-col justify-center", className), ...props });
}
var DialogTitle = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DialogPrimitive.Title,
  {
    ref,
    className: cn(titleClass, "py-1 pr-8", className),
    ...props
  }
)); c.displayName = DialogPrimitive.Title.displayName; return c; })();

var DialogDescription = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DialogPrimitive.Description,
  {
    ref,
    className: cn("m-0 text-ui text-muted-foreground", className),
    ...props
  }
)); c.displayName = DialogPrimitive.Description.displayName; return c; })();

function DialogFooter({ className, ...props }) {
  return /* @__PURE__ */ jsx("div", { className: cn(footerClass, "-mx-5 -mb-5 mt-5", className), ...props });
}

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger };
//# sourceMappingURL=chunk-RPXY5H42.js.map
//# sourceMappingURL=chunk-RPXY5H42.js.map