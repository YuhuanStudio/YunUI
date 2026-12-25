"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';
import { Button } from '../index.js';
import { useFocusTrap, useEscapeKey, useBodyScrollLock } from '../../lib/hooks.js';
import { cn } from '../../lib/cn.js';
import { ANIMATION_DURATION, Z_INDEX } from './constants.js';
import { useYunUI } from '../../adapters/context.js';

let closeIdCounter = 0;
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
    const currentCloseId = ++closeIdCounter;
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

export { ConfirmCloseDialog };
//# sourceMappingURL=ConfirmCloseDialog.js.map
//# sourceMappingURL=ConfirmCloseDialog.js.map