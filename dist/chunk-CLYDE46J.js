"use client";
import { SpinnerGlyph } from './chunk-DRQJL6LP.js';
import { Toaster as Toaster$1, toast as toast$1 } from 'sonner';
import { AlertTriangle, Info, AlertCircle, CheckCircle2 } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

var defaultClassNames = {
  toast: "bg-popover border border-border rounded-2xl shadow-raised p-3",
  title: "text-ui font-medium",
  description: "text-xs !text-muted-foreground",
  actionButton: "h-7! shrink-0! rounded-full! bg-foreground! px-2.5! text-xs! font-medium! text-background!",
  cancelButton: "h-7! shrink-0! rounded-full! bg-transparent! px-2.5! text-xs! font-medium! text-muted-foreground! hover:bg-hover!"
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
        "--border-radius": "14px",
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
var extras = (options) => ({
  ...options?.action ? { action: { label: options.action.label, onClick: () => options.action.onClick() } } : {},
  ...options?.duration !== void 0 ? { duration: options.duration } : {},
  ...options?.id !== void 0 ? { id: options.id } : {}
});
var toast = {
  success: (message, description, options) => {
    toast$1.success(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(CheckCircle2, { className: "size-4 text-success" })
    });
  },
  error: (message, description, options) => {
    toast$1.error(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(AlertCircle, { className: "size-4 text-error" })
    });
  },
  info: (message, description, options) => {
    toast$1.info(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(Info, { className: "size-4 text-info" })
    });
  },
  warning: (message, description, options) => {
    toast$1.warning(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(AlertTriangle, { className: "size-4 text-warning" })
    });
  },
  /**
   * A message with an Undo button, for something done at once that can still be taken back
   * (the caller does the real work only when `onUndo` was not called by the time it closes).
   */
  undo: (message, onUndo, options) => {
    return toast$1.message(message, {
      description: options?.description,
      duration: options?.duration ?? 6e3,
      action: { label: options?.label ?? "Undo", onClick: onUndo }
    });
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
//# sourceMappingURL=chunk-CLYDE46J.js.map
//# sourceMappingURL=chunk-CLYDE46J.js.map