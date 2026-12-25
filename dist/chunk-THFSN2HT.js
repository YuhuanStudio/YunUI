"use client";
import { ModalShell } from './chunk-GJ6N2XQS.js';
import { ANIMATION_DURATION, Z_INDEX } from './chunk-3PYXFXOF.js';
import { IconTile } from './chunk-KDAOEK57.js';
import { Button } from './chunk-IERJ7TNA.js';
import { useYunUI } from './chunk-PQGWA4C6.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useEffect, useCallback } from 'react';
import { CheckCircle, Info, RefreshCw, Trash2 } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var variantConfig = {
  danger: { tone: "bg-error-soft text-error", buttonVariant: "red", Icon: Trash2 },
  warning: { tone: "bg-warning-soft text-warning", buttonVariant: "amber", Icon: RefreshCw },
  info: { tone: "bg-info-soft text-info", buttonVariant: "default", Icon: Info },
  success: { tone: "bg-success-soft text-success", buttonVariant: "default", Icon: CheckCircle }
};
function ConfirmModal({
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
  size = "sm"
}) {
  const t = useYunUI().useT("components.confirmModal");
  const confirmButtonRef = useRef(null);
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
      size,
      className,
      zIndex: Z_INDEX.CONFIRM_DIALOG,
      showCloseButton: false,
      isClosing,
      initialFocusRef: confirmButtonRef,
      mark: /* @__PURE__ */ jsx(IconTile, { size: "sm", "aria-hidden": "true", className: cn(config.tone), children: icon || /* @__PURE__ */ jsx(Icon, {}) }),
      footer: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Button, { type: "button", onClick: handleClose, disabled: isLoading, variant: "secondary", children: cancelText ?? t("cancel") }),
        /* @__PURE__ */ jsx(Button, { type: "button", ref: confirmButtonRef, onClick: onConfirm, loading: isLoading, variant: config.buttonVariant, children: isLoading ? t("processing") : confirmText ?? t("confirm") })
      ] }),
      children: /* @__PURE__ */ jsx("div", { id: "confirm-modal-description", className: "text-ui text-muted-foreground", children: message })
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
      title: t("regenerateQuestion"),
      subtitle: t("actionCannotBeUndone"),
      confirmText: t("regenerate"),
      message: /* @__PURE__ */ jsx(Fragment, { children: t("regenerateMessage", { item: itemName }) }),
      ...props
    }
  );
}

export { ConfirmModal, DeleteConfirmModal, RegenerateConfirmModal };
//# sourceMappingURL=chunk-THFSN2HT.js.map
//# sourceMappingURL=chunk-THFSN2HT.js.map