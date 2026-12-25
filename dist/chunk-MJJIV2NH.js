"use client";
import { ModalShell } from './chunk-5VLA574H.js';
import { ANIMATION_DURATION, Z_INDEX } from './chunk-3PYXFXOF.js';
import { IconTile } from './chunk-KDAOEK57.js';
import { Button } from './chunk-IERJ7TNA.js';
import { useYunUI } from './chunk-PQGWA4C6.js';
import { useState, useRef, useEffect, useCallback } from 'react';
import { AlertTriangle } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function ConfirmCloseDialog({
  isOpen,
  onDiscard,
  onKeepEditing
}) {
  const t = useYunUI().useT("components.confirmCloseDialog");
  const [isClosing, setIsClosing] = useState(false);
  const timeoutRef = useRef(null);
  const discardButtonRef = useRef(null);
  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);
  useEffect(() => {
    if (isOpen) setIsClosing(false);
  }, [isOpen]);
  const onDiscardRef = useRef(onDiscard);
  onDiscardRef.current = onDiscard;
  const handleDiscard = useCallback(() => {
    if (timeoutRef.current) return;
    setIsClosing(true);
    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      onDiscardRef.current();
      setIsClosing(false);
    }, ANIMATION_DURATION);
  }, []);
  return /* @__PURE__ */ jsx(
    ModalShell,
    {
      isOpen,
      onClose: onKeepEditing,
      onRequestClose: onKeepEditing,
      onBackdropClick: () => {
      },
      title: t("title"),
      idBase: "confirm-close",
      described: true,
      size: "sm",
      zIndex: Z_INDEX.CONFIRM_DIALOG,
      showCloseButton: false,
      isClosing,
      initialFocusRef: discardButtonRef,
      mark: /* @__PURE__ */ jsx(IconTile, { size: "sm", "aria-hidden": "true", className: "bg-warning-soft text-warning", children: /* @__PURE__ */ jsx(AlertTriangle, {}) }),
      footer: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Button, { type: "button", variant: "secondary", onClick: onKeepEditing, children: t("keepEditing") }),
        /* @__PURE__ */ jsx(Button, { type: "button", ref: discardButtonRef, variant: "red", onClick: handleDiscard, children: t("discardChanges") })
      ] }),
      children: /* @__PURE__ */ jsx("p", { id: "confirm-close-description", className: "m-0 text-ui text-muted-foreground", children: t("message") })
    }
  );
}

export { ConfirmCloseDialog };
//# sourceMappingURL=chunk-MJJIV2NH.js.map
//# sourceMappingURL=chunk-MJJIV2NH.js.map