"use client";
import { ANIMATION_DURATION, SIZE_CLASSES, Z_INDEX, DEFAULT_MAX_HEIGHT } from './chunk-3PYXFXOF.js';
import { ScrollFade } from './chunk-2GHKGOLP.js';
import { useLayerEscape, scrimClass, headerClass, titleClass, subtitleClass, bodyTopClass, underTitleClass, footerClass } from './chunk-BZFTAX2U.js';
import { Badge } from './chunk-4ZX2OXC5.js';
import { useBodyScrollLock, useFocusTrap } from './chunk-Z4DBE56H.js';
import { IconAction, dialogClass } from './chunk-7Q3SMPFW.js';
import { useYunUI } from './chunk-IE6T5X4A.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function Modal(props) {
  return /* @__PURE__ */ jsx(ModalShell, { ...props });
}
function ModalShell({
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
  onBackdropClick,
  idBase = "modal",
  described = false,
  zIndex = Z_INDEX.MODAL,
  mark,
  initialFocusRef,
  onRequestClose,
  layer
}) {
  const t = useYunUI().useT("components.modal");
  const modalRef = useRef(null);
  const timeoutRef = useRef(null);
  const [internalIsClosing, setInternalIsClosing] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isClosing = externalIsClosing ?? internalIsClosing;
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);
  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);
  const latest = useRef({ isClosing, onClose, externalSetIsClosing });
  latest.current = { isClosing, onClose, externalSetIsClosing };
  const animatedClose = useCallback(() => {
    const { isClosing: closing, externalSetIsClosing: external } = latest.current;
    if (closing) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    const setClosing = external ?? setInternalIsClosing;
    setClosing(true);
    timeoutRef.current = setTimeout(() => {
      latest.current.onClose();
      setClosing(false);
      timeoutRef.current = null;
    }, ANIMATION_DURATION);
  }, []);
  const handleClose = onRequestClose ?? animatedClose;
  useLayerEscape(isOpen, handleClose, modalRef);
  useBodyScrollLock(isOpen);
  useFocusTrap(modalRef, isOpen && mounted);
  useEffect(() => {
    if (isOpen && mounted) initialFocusRef?.current?.focus();
  }, [isOpen, mounted, initialFocusRef]);
  useEffect(() => {
    if (!isOpen) return;
    setInternalIsClosing(false);
    setScrolled(false);
  }, [isOpen]);
  const backdrop = onBackdropClick ?? handleClose;
  if (!isOpen || !mounted) return null;
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.lg;
  const modalContent = /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "fixed inset-0 pointer-events-auto flex items-center justify-center p-4 transition-opacity",
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      ),
      style: { zIndex },
      onClick: (e) => {
        if (e.target === e.currentTarget) backdrop();
      },
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": `${idBase}-title`,
      "aria-describedby": described ? `${idBase}-description` : void 0,
      children: [
        /* @__PURE__ */ jsx("div", { className: cn("absolute inset-0", scrimClass), onClick: backdrop, "aria-hidden": "true" }),
        /* @__PURE__ */ jsxs(
          "div",
          {
            ref: modalRef,
            className: cn(
              dialogClass,
              "relative flex w-full flex-col overflow-hidden transition-[opacity,transform] duration-(--dur-fast) ease-(--ease-standard) motion-reduce:transition-none",
              sizeClass,
              isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100",
              className
            ),
            style: { maxHeight },
            onClick: (e) => e.stopPropagation(),
            tabIndex: -1,
            children: [
              /* @__PURE__ */ jsxs("div", { className: headerClass, children: [
                mark,
                /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
                    (layer?.title ?? ((heading) => heading))(
                      /* @__PURE__ */ jsx("h2", { id: `${idBase}-title`, className: titleClass, children: title })
                    ),
                    showUnsavedBadge && /* @__PURE__ */ jsx(Badge, { variant: "warning", children: t("unsaved") })
                  ] }),
                  subtitle && /* @__PURE__ */ jsx("p", { className: subtitleClass, children: subtitle })
                ] }),
                showCloseButton && /* @__PURE__ */ jsx(IconAction, { size: "md", label: t("close"), onClick: handleClose, className: "-mr-1.5", children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
              ] }),
              /* @__PURE__ */ jsx(
                ScrollFade,
                {
                  className: cn("min-h-0 flex-1 px-5 pb-5", bodyTopClass(!!subtitle), underTitleClass(scrolled), mark && "pl-11"),
                  onScroll: (e) => setScrolled(e.currentTarget.scrollTop > 0),
                  children
                }
              ),
              footer && /* @__PURE__ */ jsx("div", { className: cn(footerClass, "[&>div:only-child]:flex-1"), children: footer })
            ]
          }
        )
      ]
    }
  );
  return createPortal(layer ? layer.window(modalContent, () => initialFocusRef?.current?.focus()) : modalContent, document.body);
}

export { Modal, ModalShell };
//# sourceMappingURL=chunk-6OUISJYY.js.map
//# sourceMappingURL=chunk-6OUISJYY.js.map