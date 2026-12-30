"use client";
import * as Dialog from '@radix-ui/react-dialog';
import { jsxs, jsx } from 'react/jsx-runtime';

// src/primitives/modal/over-dialog.tsx
var stay = (event) => event.preventDefault();
function OverDialog({ children, focus, title }) {
  return /* @__PURE__ */ jsxs(Dialog.Root, { open: true, children: [
    title != null && /* @__PURE__ */ jsx(Dialog.Title, { className: "sr-only", "aria-hidden": true, children: title }),
    /* @__PURE__ */ jsx(Dialog.Overlay, { hidden: true }),
    /* @__PURE__ */ jsx(Dialog.Content, { asChild: true, "aria-describedby": void 0, onOpenAutoFocus: (event) => {
      stay(event);
      focus();
    }, onCloseAutoFocus: stay, onEscapeKeyDown: stay, onInteractOutside: stay, children })
  ] });
}
var overDialogLayer = {
  window: (content, focus) => /* @__PURE__ */ jsx(OverDialog, { focus, children: content }),
  title: (heading) => /* @__PURE__ */ jsx(Dialog.Title, { asChild: true, children: heading }),
  description: (body) => /* @__PURE__ */ jsx(Dialog.Description, { asChild: true, children: body })
};

export { OverDialog, overDialogLayer };
//# sourceMappingURL=chunk-3QIYJTZV.js.map
//# sourceMappingURL=chunk-3QIYJTZV.js.map