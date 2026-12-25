"use client";
import { useContentT } from './chunk-E5RZNAEW.js';
import { useBodyScrollLock } from './chunk-PCTRXDER.js';
import { IconAction } from './chunk-RHJZMEB3.js';
import { useState, useMemo, useEffect } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ZoomOut, ZoomIn, RotateCw, Download, X } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function ImageLightbox({ src, alt = "", label, isOpen, onClose, children }) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [mounted, setMounted] = useState(false);
  const t = useContentT();
  const opener = useMemo(
    () => isOpen && mounted ? document.activeElement : null,
    [isOpen, mounted]
  );
  const dialogName = label ?? (alt || t("imagePreview", "Image preview"));
  useBodyScrollLock(isOpen && mounted);
  useEffect(() => {
    setMounted(true);
  }, []);
  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setRotation(0);
    }
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key !== "Escape" && (e.metaKey || e.ctrlKey || e.altKey)) return;
      switch (e.key) {
        case "Escape":
          e.preventDefault();
          e.stopPropagation();
          onClose();
          break;
        case "+":
        case "=":
          setScale((s) => Math.min(s + 0.25, 3));
          break;
        case "-":
          setScale((s) => Math.max(s - 0.25, 0.5));
          break;
        case "r":
        case "R":
          setRotation((r) => (r + 90) % 360);
          break;
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [isOpen, onClose]);
  const handleZoomIn = () => setScale((s) => Math.min(s + 0.25, 3));
  const handleZoomOut = () => setScale((s) => Math.max(s - 0.25, 0.5));
  const handleRotate = () => setRotation((r) => (r + 90) % 360);
  const handleDownload = async () => {
    if (!src) return;
    try {
      const response = await fetch(src);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = alt || "image";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
    }
  };
  if (!mounted || !isOpen) return null;
  return /* @__PURE__ */ jsx(DialogPrimitive.Root, { open: isOpen, onOpenChange: (open) => {
    if (!open) onClose();
  }, children: /* @__PURE__ */ jsx(DialogPrimitive.Portal, { children: /* @__PURE__ */ jsxs(
    DialogPrimitive.Content,
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": dialogName,
      "aria-describedby": void 0,
      onCloseAutoFocus: (event) => {
        event.preventDefault();
        opener?.focus();
      },
      tabIndex: -1,
      className: "fixed inset-0 z-50 flex items-center justify-center outline-none",
      onClick: onClose,
      children: [
        /* @__PURE__ */ jsx(DialogPrimitive.Title, { className: "sr-only", children: dialogName }),
        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-black/90" }),
        /* @__PURE__ */ jsxs("div", { className: "absolute right-3 top-3 z-10 flex items-center gap-1", onClick: (e) => e.stopPropagation(), children: [
          /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", label: t("zoomOut", "Zoom out"), title: `${t("zoomOut", "Zoom out")} (-)`, onClick: handleZoomOut, children: /* @__PURE__ */ jsx(ZoomOut, { "aria-hidden": true }) }),
          /* @__PURE__ */ jsxs("span", { className: "w-11 text-center text-xs tabular-nums text-white", children: [
            Math.round(scale * 100),
            "%"
          ] }),
          /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", label: t("zoomIn", "Zoom in"), title: `${t("zoomIn", "Zoom in")} (+)`, onClick: handleZoomIn, children: /* @__PURE__ */ jsx(ZoomIn, { "aria-hidden": true }) }),
          /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", label: t("rotate", "Rotate"), title: `${t("rotate", "Rotate")} (R)`, onClick: handleRotate, children: /* @__PURE__ */ jsx(RotateCw, { "aria-hidden": true }) }),
          src && /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", label: t("download", "Download"), onClick: handleDownload, children: /* @__PURE__ */ jsx(Download, { "aria-hidden": true }) }),
          /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", className: "ml-2", label: t("close", "Close"), title: `${t("close", "Close")} (Esc)`, onClick: onClose, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
        ] }),
        children ? /* @__PURE__ */ jsx(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            className: "max-w-[92vw] max-h-[90vh] overflow-auto transition-transform duration-(--dur-base) motion-reduce:transition-none cursor-default",
            style: { transform: `scale(${scale}) rotate(${rotation}deg)` },
            children
          }
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          /* @__PURE__ */ jsx(
            "img",
            {
              src,
              alt,
              onClick: (e) => e.stopPropagation(),
              className: "max-w-[90vw] max-h-[90vh] object-contain transition-transform duration-(--dur-base) motion-reduce:transition-none cursor-default",
              style: { transform: `scale(${scale}) rotate(${rotation}deg)` }
            }
          )
        ),
        alt && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-x-3 bottom-3 flex justify-center", children: /* @__PURE__ */ jsx("div", { title: alt, className: "pointer-events-auto min-w-0 max-w-full truncate rounded-full bg-black/60 px-3 py-1.5 text-xs text-white", onClick: (e) => e.stopPropagation(), children: alt }) })
      ]
    }
  ) }) });
}

export { ImageLightbox };
//# sourceMappingURL=chunk-EKMRLW6A.js.map
//# sourceMappingURL=chunk-EKMRLW6A.js.map