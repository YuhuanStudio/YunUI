"use client";
import { ModalShell } from './chunk-KETSSOEA.js';
import { ANIMATION_DURATION, Z_INDEX } from './chunk-3PYXFXOF.js';
import { Button } from './chunk-ZEY7FKEQ.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useEffect, useCallback } from 'react';
import { CheckCircle, Info, AlertTriangle, Trash2, RefreshCw } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var variantConfig = {
  danger: { tone: "text-error", buttonVariant: "red", Icon: Trash2 },
  warning: { tone: "text-warning", buttonVariant: "amber", Icon: AlertTriangle },
  info: { tone: "text-info", buttonVariant: "default", Icon: Info },
  success: { tone: "text-success", buttonVariant: "default", Icon: CheckCircle }
};
function ConfirmModal(props) {
  return /* @__PURE__ */ jsx(ConfirmShell, { ...props });
}
function ConfirmShell({
  isOpen,
  title,
  subtitle,
  message,
  variant = "warning",
  confirmText,
  cancelText,
  isLoading = false,
  onConfirm,
  onClose,
  className,
  icon,
  size = "sm",
  layer
}) {
  const t = useYunUI().useT("components.confirmModal");
  const confirmButtonRef = useRef(null);
  const cancelButtonRef = useRef(null);
  const timeoutRef = useRef(null);
  const [isClosing, setIsClosing] = useState(false);
  const config = variantConfig[variant];
  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);
  useEffect(() => {
    if (isOpen) setIsClosing(false);
  }, [isOpen]);
  const latest = useRef({ isLoading, onClose });
  latest.current = { isLoading, onClose };
  const handleClose = useCallback(() => {
    if (timeoutRef.current || latest.current.isLoading) return;
    setIsClosing(true);
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      latest.current.onClose();
      setIsClosing(false);
    }, ANIMATION_DURATION);
  }, []);
  const Icon = config.Icon;
  return /* @__PURE__ */ jsx(
    ModalShell,
    {
      isOpen,
      onClose,
      onRequestClose: handleClose,
      title,
      subtitle,
      idBase: "confirm-modal",
      described: true,
      layer,
      size,
      className,
      zIndex: Z_INDEX.CONFIRM_DIALOG,
      showCloseButton: false,
      isClosing,
      initialFocusRef: variant === "info" || variant === "success" ? confirmButtonRef : cancelButtonRef,
      mark: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("flex h-7 shrink-0 items-center [&_svg]:size-4", config.tone), children: icon || /* @__PURE__ */ jsx(Icon, {}) }),
      footer: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Button, { type: "button", ref: cancelButtonRef, onClick: handleClose, disabled: isLoading, variant: "secondary", children: cancelText ?? t("cancel") }),
        /* @__PURE__ */ jsx(Button, { type: "button", ref: confirmButtonRef, onClick: onConfirm, loading: isLoading, variant: config.buttonVariant, children: isLoading ? t("processing") : confirmText ?? t("confirm") })
      ] }),
      children: (layer?.description ?? ((body) => body))(
        /* @__PURE__ */ jsx("div", { id: "confirm-modal-description", className: "text-ui text-muted-foreground", children: message })
      )
    }
  );
}
function DeleteConfirmModal({
  itemName,
  ...props
}) {
  const t = useYunUI().useT("components.confirmModal");
  return /* @__PURE__ */ jsx(
    ConfirmModal,
    {
      variant: "danger",
      title: t("deleteQuestion"),
      confirmText: t("delete"),
      message: /* @__PURE__ */ jsx(Fragment, { children: t("deleteMessage", { item: itemName }) }),
      ...props
    }
  );
}
function RegenerateConfirmModal({
  itemName,
  ...props
}) {
  const t = useYunUI().useT("components.confirmModal");
  return /* @__PURE__ */ jsx(
    ConfirmModal,
    {
      variant: "warning",
      icon: /* @__PURE__ */ jsx(RefreshCw, {}),
      title: t("regenerateQuestion"),
      subtitle: t("actionCannotBeUndone"),
      confirmText: t("regenerate"),
      message: /* @__PURE__ */ jsx(Fragment, { children: t("regenerateMessage", { item: itemName }) }),
      ...props
    }
  );
}

export { ConfirmModal, ConfirmShell, DeleteConfirmModal, RegenerateConfirmModal };
//# sourceMappingURL=chunk-2KP4NHUN.js.map
//# sourceMappingURL=chunk-2KP4NHUN.js.map