"use client";
import { ANIMATION_DURATION, Z_INDEX, SIZE_CLASSES, DEFAULT_MAX_HEIGHT } from './chunk-3PYXFXOF.js';
import { Button } from './chunk-FPLQ3UT3.js';
import { useFocusTrap, useEscapeKey, useBodyScrollLock } from './chunk-PCTRXDER.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useRef, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, Info, RefreshCw, Trash2, Loader2, AlertTriangle, X } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var closeIdCounter = 0;
var variantConfig = {
  danger: {
    iconBg: "bg-error-soft",
    iconColor: "text-error",
    buttonVariant: "red",
    Icon: Trash2
  },
  warning: {
    iconBg: "bg-warning-soft",
    iconColor: "text-warning",
    buttonVariant: "amber",
    Icon: RefreshCw
  },
  info: {
    iconBg: "bg-info-soft",
    iconColor: "text-info",
    buttonVariant: "default",
    Icon: Info
  },
  success: {
    iconBg: "bg-success-soft",
    iconColor: "text-success",
    buttonVariant: "default",
    Icon: CheckCircle
  }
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
  icon
}) {
  const t = useYunUI().useT("components.confirmModal");
  const confirmButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const timeoutRef = useRef(null);
  const closeIdRef = useRef(0);
  const [isClosing, setIsClosing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const config = variantConfig[variant];
  useFocusTrap(dialogRef, isOpen && !isClosing && mounted);
  const _confirmText = confirmText ?? t("confirm");
  const _cancelText = cancelText ?? t("cancel");
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);
  const isClosingRef = useRef(isClosing);
  isClosingRef.current = isClosing;
  const isLoadingRef = useRef(isLoading);
  isLoadingRef.current = isLoading;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const handleClose = useCallback(() => {
    if (isClosingRef.current || isLoadingRef.current) return;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    const currentCloseId = ++closeIdCounter;
    closeIdRef.current = currentCloseId;
    setIsClosing(true);
    timeoutRef.current = setTimeout(() => {
      if (closeIdRef.current === currentCloseId) {
        onCloseRef.current();
        setIsClosing(false);
        timeoutRef.current = null;
      }
    }, ANIMATION_DURATION);
  }, []);
  useEscapeKey(handleClose, isOpen);
  useBodyScrollLock(isOpen);
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        confirmButtonRef.current?.focus();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);
  useEffect(() => {
    if (isOpen && isClosing) {
      setIsClosing(false);
    }
  }, [isOpen, isClosing]);
  if (!isOpen || !mounted) return null;
  const Icon = config.Icon;
  const modalContent = /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "fixed inset-0 pointer-events-auto flex items-center justify-center p-4 transition-opacity",
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      ),
      style: { zIndex: Z_INDEX.CONFIRM_DIALOG },
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "confirm-modal-title",
      "aria-describedby": "confirm-modal-description",
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            className: cn(
              "absolute inset-0 bg-black/40 transition-opacity",
              isClosing ? "opacity-0" : "opacity-100"
            ),
            onClick: handleClose,
            "aria-hidden": "true"
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            ref: dialogRef,
            className: cn(
              "card relative w-full max-w-sm shadow-lg shadow-black/5 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
              isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100",
              className
            ),
            onClick: (e) => e.stopPropagation(),
            children: /* @__PURE__ */ jsxs("div", { className: "p-5", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: cn(
                      "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                      config.iconBg
                    ),
                    children: icon || /* @__PURE__ */ jsx(Icon, { size: 20, className: config.iconColor })
                  }
                ),
                /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
                  /* @__PURE__ */ jsx("h3", { id: "confirm-modal-title", className: "font-semibold truncate", children: title }),
                  subtitle && /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground truncate", children: subtitle })
                ] })
              ] }),
              /* @__PURE__ */ jsx(
                "div",
                {
                  id: "confirm-modal-description",
                  className: "text-sm text-muted-foreground mb-4",
                  children: message
                }
              ),
              /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    onClick: handleClose,
                    disabled: isLoading,
                    variant: "secondary",
                    className: "flex-1",
                    children: _cancelText
                  }
                ),
                /* @__PURE__ */ jsx(
                  Button,
                  {
                    ref: confirmButtonRef,
                    onClick: onConfirm,
                    disabled: isLoading,
                    variant: config.buttonVariant,
                    className: "flex-1",
                    children: isLoading ? /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ jsx(Loader2, { className: "h-4 w-4 animate-spin" }),
                      t("processing")
                    ] }) : _confirmText
                  }
                )
              ] })
            ] })
          }
        )
      ]
    }
  );
  return createPortal(modalContent, document.body);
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
var closeIdCounter2 = 0;
function ConfirmCloseDialog({
  isOpen,
  onDiscard,
  onKeepEditing
}) {
  const t = useYunUI().useT("components.confirmCloseDialog");
  const [isClosing, setIsClosing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const timeoutRef = useRef(null);
  const closeIdRef = useRef(0);
  const discardButtonRef = useRef(null);
  const dialogRef = useRef(null);
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);
  const isClosingRef = useRef(isClosing);
  isClosingRef.current = isClosing;
  const onDiscardRef = useRef(onDiscard);
  onDiscardRef.current = onDiscard;
  const onKeepEditingRef = useRef(onKeepEditing);
  onKeepEditingRef.current = onKeepEditing;
  const handleDiscard = useCallback(() => {
    if (isClosingRef.current) return;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    const currentCloseId = ++closeIdCounter2;
    closeIdRef.current = currentCloseId;
    setIsClosing(true);
    timeoutRef.current = setTimeout(() => {
      if (closeIdRef.current === currentCloseId) {
        onDiscardRef.current();
        setIsClosing(false);
        timeoutRef.current = null;
      }
    }, ANIMATION_DURATION);
  }, []);
  const handleKeepEditing = useCallback(() => {
    onKeepEditingRef.current();
  }, []);
  useFocusTrap(dialogRef, isOpen && !isClosing && mounted);
  useEscapeKey(handleKeepEditing, isOpen);
  useBodyScrollLock(isOpen);
  useEffect(() => {
    if (isOpen && isClosing) {
      setIsClosing(false);
    }
  }, [isOpen, isClosing]);
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        discardButtonRef.current?.focus();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);
  if (!isOpen || !mounted) return null;
  const dialogContent = /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "fixed inset-0 pointer-events-auto flex items-center justify-center p-4 transition-opacity",
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      ),
      style: { zIndex: Z_INDEX.CONFIRM_DIALOG },
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "confirm-close-title",
      "aria-describedby": "confirm-close-description",
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            className: cn(
              "absolute inset-0 bg-black/40 transition-opacity",
              isClosing ? "opacity-0" : "opacity-100"
            ),
            "aria-hidden": "true"
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: dialogRef,
            className: cn(
              "card w-full max-w-sm p-6 shadow-lg shadow-black/5 transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
              isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"
            ),
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3 mb-4", children: [
                /* @__PURE__ */ jsx("div", { className: "p-2 bg-warning-soft rounded-lg shrink-0", children: /* @__PURE__ */ jsx(AlertTriangle, { className: "text-warning", size: 20 }) }),
                /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
                  /* @__PURE__ */ jsx("h3", { id: "confirm-close-title", className: "font-semibold mb-1", children: t("title") }),
                  /* @__PURE__ */ jsx("p", { id: "confirm-close-description", className: "text-sm text-muted-foreground", children: t("message") })
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-end gap-2", children: [
                /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: handleKeepEditing, children: t("keepEditing") }),
                /* @__PURE__ */ jsx(Button, { ref: discardButtonRef, variant: "red", onClick: handleDiscard, children: t("discardChanges") })
              ] })
            ]
          }
        )
      ]
    }
  );
  return createPortal(dialogContent, document.body);
}
var closeIdCounter3 = 0;
function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "lg",
  className,
  showCloseButton = true,
  isClosing: externalIsClosing,
  setIsClosing: externalSetIsClosing,
  showUnsavedBadge = false,
  maxHeight = DEFAULT_MAX_HEIGHT,
  onBackdropClick
}) {
  const t = useYunUI().useT("components.modal");
  const modalRef = useRef(null);
  const timeoutRef = useRef(null);
  const closeIdRef = useRef(0);
  const [internalIsClosing, setInternalIsClosing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const isClosing = externalIsClosing ?? internalIsClosing;
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, []);
  const isClosingRef = useRef(isClosing);
  isClosingRef.current = isClosing;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const externalSetIsClosingRef = useRef(externalSetIsClosing);
  externalSetIsClosingRef.current = externalSetIsClosing;
  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    const currentCloseId = ++closeIdCounter3;
    closeIdRef.current = currentCloseId;
    const executeClose = () => {
      if (closeIdRef.current === currentCloseId) {
        onCloseRef.current();
        if (externalSetIsClosingRef.current) {
          externalSetIsClosingRef.current(false);
        } else {
          setInternalIsClosing(false);
        }
        timeoutRef.current = null;
      }
    };
    if (externalSetIsClosingRef.current) {
      externalSetIsClosingRef.current(true);
      timeoutRef.current = setTimeout(executeClose, ANIMATION_DURATION);
    } else {
      setInternalIsClosing(true);
      timeoutRef.current = setTimeout(executeClose, ANIMATION_DURATION);
    }
  }, []);
  useEscapeKey(handleClose, isOpen);
  useBodyScrollLock(isOpen);
  useFocusTrap(modalRef, isOpen && mounted);
  useEffect(() => {
    if (isOpen && internalIsClosing) {
      setInternalIsClosing(false);
    }
  }, [isOpen, internalIsClosing]);
  const handleBackdropClick = useCallback((e) => {
    if (e.target === e.currentTarget) {
      if (onBackdropClick) {
        onBackdropClick();
      } else {
        handleClose();
      }
    }
  }, [onBackdropClick, handleClose]);
  if (!isOpen || !mounted) return null;
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.lg;
  const modalContent = /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "fixed inset-0 pointer-events-auto flex items-center justify-center p-4 transition-opacity",
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      ),
      style: { zIndex: Z_INDEX.MODAL },
      onClick: handleBackdropClick,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "modal-title",
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            className: cn(
              "absolute inset-0 bg-black/40 transition-opacity",
              isClosing ? "opacity-0" : "opacity-100"
            ),
            onClick: handleClose,
            "aria-hidden": "true"
          }
        ),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: modalRef,
            className: cn(
              // Glassy surface (not the solid .card) to match Sheet/Dialog/navbar.
              "relative w-full rounded-2xl border border-border bg-popover shadow-lg shadow-black/5 flex flex-col transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
              sizeClass,
              isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100",
              className
            ),
            style: { maxHeight },
            onClick: (e) => e.stopPropagation(),
            tabIndex: -1,
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-4 border-b border-border shrink-0", children: [
                /* @__PURE__ */ jsxs("div", { className: "space-y-1 min-w-0", children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ jsx("h2", { id: "modal-title", className: "text-base font-semibold truncate", children: title }),
                    showUnsavedBadge && /* @__PURE__ */ jsx("span", { className: "badge-warning shrink-0", children: t("unsaved") })
                  ] }),
                  subtitle && /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground truncate", children: subtitle })
                ] }),
                showCloseButton && /* @__PURE__ */ jsx(
                  Button,
                  {
                    variant: "ghost",
                    size: "sm",
                    onClick: handleClose,
                    className: "p-2 shrink-0",
                    "aria-label": t("close"),
                    children: /* @__PURE__ */ jsx(X, { size: 20 })
                  }
                )
              ] }),
              /* @__PURE__ */ jsx("div", { className: "flex-1 overflow-y-auto p-6", children }),
              footer && /* @__PURE__ */ jsx("div", { className: "p-4 border-t border-border bg-muted/20 shrink-0", children: footer })
            ]
          }
        )
      ]
    }
  );
  return createPortal(modalContent, document.body);
}

export { ConfirmCloseDialog, ConfirmModal, DeleteConfirmModal, Modal, RegenerateConfirmModal };
//# sourceMappingURL=chunk-TD6EJIRM.js.map
//# sourceMappingURL=chunk-TD6EJIRM.js.map