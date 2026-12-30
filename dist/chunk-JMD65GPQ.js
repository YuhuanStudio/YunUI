"use client";
import { OverDialog } from './chunk-3QIYJTZV.js';
import { useCalmPage } from './chunk-LGXVZSVS.js';
import { scrimClass, titleClass, footerClass } from './chunk-SIHQAQMB.js';
import { overSlot } from './chunk-4V7QC4WT.js';
import { IconAction, dialogClass } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var Dialog = DialogPrimitive.Root;
var DialogTrigger = DialogPrimitive.Trigger;
var DialogPortal = DialogPrimitive.Portal;
var DialogClose = DialogPrimitive.Close;
function CalmPage() {
  overSlot.current = OverDialog;
  useCalmPage();
  return null;
}
var DialogOverlay = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs(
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
    ...props,
    children: [
      /* @__PURE__ */ jsx(CalmPage, {}),
      children
    ]
  }
)); yunuiPart.displayName = DialogPrimitive.Overlay.displayName; return yunuiPart; })();

var DialogContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, closeLabel, ...props }, ref) => /* @__PURE__ */ jsxs(DialogPortal, { children: [
  /* @__PURE__ */ jsx(DialogOverlay, {}),
  /* @__PURE__ */ jsxs(
    DialogPrimitive.Content,
    {
      ref,
      className: cn(
        "fixed left-[50%] top-[50%] z-50 w-[calc(100%-2rem)] max-w-lg translate-x-[-50%] translate-y-[-50%]",
        "max-h-[85dvh] px-5 pb-5 pt-4",
        // not where the host lays the window out itself: the room is kept under `overflow-hidden` too
        !/(^|\s)!?(p-|px-|pr-|overflow-)/.test(className ?? "") ? "[overflow-y:var(--yunui-scroll,auto)] pr-[calc(1.25rem-var(--yunui-scrollbar,0px))] [scrollbar-gutter:stable]" : "overflow-y-auto",
        // Dialogs may be nested above another modal. Keep the content
        // surface opaque so labels and controls below never bleed through.
        dialogClass,
        "yunui-dialog-motion",
        className
      ),
      ...props,
      children: [
        children,
        /* @__PURE__ */ jsx(DialogPrimitive.Close, { asChild: true, children: /* @__PURE__ */ jsx(IconAction, { size: "md", label: closeLabel ?? "Close", className: "absolute right-3.5 top-4", children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) }) })
      ]
    }
  )
] })); yunuiPart.displayName = DialogPrimitive.Content.displayName; return yunuiPart; })();

function DialogHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx("div", { className: cn("mb-3 flex flex-col", className), ...props });
}
var DialogTitle = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DialogPrimitive.Title,
  {
    ref,
    className: cn(titleClass, "pr-9", className),
    ...props
  }
)); yunuiPart.displayName = DialogPrimitive.Title.displayName; return yunuiPart; })();

var DialogDescription = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DialogPrimitive.Description,
  {
    ref,
    className: cn("m-0 text-ui text-muted-foreground", className),
    ...props
  }
)); yunuiPart.displayName = DialogPrimitive.Description.displayName; return yunuiPart; })();

function DialogFooter({ className, ...props }) {
  return /* @__PURE__ */ jsx("div", { className: cn(footerClass, "mt-5 px-0 pb-0", className), ...props });
}

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger };
//# sourceMappingURL=chunk-JMD65GPQ.js.map
//# sourceMappingURL=chunk-JMD65GPQ.js.map