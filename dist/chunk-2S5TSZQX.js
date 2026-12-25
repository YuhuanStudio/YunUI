"use client";
import { Toaster as Toaster$1, toast as toast$1 } from 'sonner';
import { Loader2, AlertTriangle, Info, AlertCircle, CheckCircle2 } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

// src/primitives/toast.tsx
var defaultClassNames = {
  toast: "bg-card border border-border rounded-xl shadow-raised p-4",
  title: "text-sm font-medium",
  description: "text-xs text-muted-foreground",
  actionButton: "bg-foreground text-background text-xs px-3 py-1.5 rounded-lg",
  cancelButton: "text-muted-foreground text-xs px-3 py-1.5 rounded-lg hover:bg-hover"
};
function Toaster({
  position = "bottom-right",
  visibleToasts = 1,
  expand = true,
  toastOptions,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    Toaster$1,
    {
      ...props,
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
      icon: /* @__PURE__ */ jsx(CheckCircle2, { className: "w-5 h-5 text-success" })
    });
  },
  error: (message, description, options) => {
    toast$1.error(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(AlertCircle, { className: "w-5 h-5 text-error" })
    });
  },
  info: (message, description, options) => {
    toast$1.info(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(Info, { className: "w-5 h-5 text-info" })
    });
  },
  warning: (message, description, options) => {
    toast$1.warning(message, {
      description,
      ...extras(options),
      icon: /* @__PURE__ */ jsx(AlertTriangle, { className: "w-5 h-5 text-warning" })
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
    return toast$1.loading(message, {
      icon: /* @__PURE__ */ jsx(Loader2, { className: "w-5 h-5 animate-spin" })
    });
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
//# sourceMappingURL=chunk-2S5TSZQX.js.map
//# sourceMappingURL=chunk-2S5TSZQX.js.map