"use client";
import { SpinnerGlyph } from './chunk-VDSLHHBK.js';
import { Toaster as Toaster$1, toast as toast$1 } from 'sonner';
import { AlertTriangle, Info, AlertCircle, CheckCircle2 } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

var defaultClassNames = {
  toast: "bg-popover border border-border rounded-2xl shadow-raised py-3 pl-4 pr-3",
  icon: "self-start mt-0.5",
  title: "text-ui font-medium",
  description: "text-xs !text-muted-foreground",
  // above the stretched press area of `onPress`; taller than a line of text, so it takes 20px of the row: a toast of
  // one line stays one line high and the mark stands at its middle
  actionButton: "relative z-1 -my-1! h-7! shrink-0! rounded-full! bg-muted! px-3! text-xs! font-medium! text-foreground! hover:bg-selected!",
  cancelButton: "relative z-1 -my-1! h-7! shrink-0! rounded-full! bg-transparent! px-2.5! text-xs! font-medium! text-muted-foreground! hover:bg-hover!"
};
function Toaster({
  position = "bottom-right",
  visibleToasts = 1,
  expand = true,
  toastOptions,
  style,
  icons,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    Toaster$1,
    {
      ...props,
      icons: { loading: /* @__PURE__ */ jsx(SpinnerGlyph, { className: "size-4" }), ...icons },
      style: {
        "--normal-bg": "var(--color-popover)",
        "--normal-border": "var(--color-border)",
        "--normal-text": "var(--color-foreground)",
        "--border-radius": "18px",
        ...style
      },
      position,
      visibleToasts,
      expand,
      toastOptions: {
        ...toastOptions,
        classNames: {
          ...defaultClassNames,
          ...toastOptions?.classNames
        }
      }
    }
  );
}
function show(send, message, data, onPress) {
  if (!onPress) return send(message, data);
  let id = data.id;
  const title = (
    // design-ok: the focus ring is drawn on the stretched press area, round the whole toast
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        "data-yunui": "toast-press",
        className: "cursor-pointer text-left font-medium after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-(--border-strong)",
        onClick: () => {
          onPress();
          toast$1.dismiss(id);
        },
        children: message
      }
    )
  );
  id = send(title, data);
  return id;
}
var extras = (options) => ({
  ...options?.action ? { action: { label: options.action.label, onClick: () => options.action.onClick() } } : {},
  ...options?.duration !== void 0 ? { duration: options.duration } : {},
  ...options?.id !== void 0 ? { id: options.id } : {}
});
var toast = {
  success: (message, description, options) => {
    show(toast$1.success, message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(CheckCircle2, { className: "size-4 text-success" })
    }, options?.onPress);
  },
  error: (message, description, options) => {
    show(toast$1.error, message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(AlertCircle, { className: "size-4 text-error" })
    }, options?.onPress);
  },
  info: (message, description, options) => {
    show(toast$1.info, message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(Info, { className: "size-4 text-info" })
    }, options?.onPress);
  },
  warning: (message, description, options) => {
    show(toast$1.warning, message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(AlertTriangle, { className: "size-4 text-warning" })
    }, options?.onPress);
  },
  /**
   * A message with an Undo button, for something done at once that can still be taken back
   * (the caller does the real work only when `onUndo` was not called by the time it closes).
   */
  undo: (message, onUndo, options) => {
    return show(toast$1.message, message, {
      description: options?.description,
      duration: options?.duration ?? 6e3,
      action: { label: options?.label ?? "Undo", onClick: onUndo }
    }, options?.onPress);
  },
  loading: (message) => {
    return toast$1.loading(message);
  },
  dismiss: (id) => {
    toast$1.dismiss(id);
  },
  promise: (promise, messages) => {
    return toast$1.promise(promise, {
      loading: messages.loading,
      success: messages.success,
      error: messages.error
    });
  }
};

export { Toaster, toast };
//# sourceMappingURL=chunk-MK36OIAV.js.map
//# sourceMappingURL=chunk-MK36OIAV.js.map