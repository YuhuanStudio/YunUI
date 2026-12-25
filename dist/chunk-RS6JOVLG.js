"use client";
import { useContentT } from './chunk-XZQ64CYJ.js';
import { useBodyScrollLock } from './chunk-PCTRXDER.js';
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
        /* @__PURE__ */ jsxs("div", { className: "absolute top-4 right-4 flex items-center gap-2 z-10", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: (e) => {
                e.stopPropagation();
                handleZoomOut();
              },
              className: "inline-flex size-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors",
              title: `${t("zoomOut", "Zoom out")} (-)`,
              children: /* @__PURE__ */ jsx(ZoomOut, { className: "size-4" })
            }
          ),
          /* @__PURE__ */ jsxs("span", { className: "text-white text-sm min-w-15 text-center", children: [
            Math.round(scale * 100),
            "%"
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: (e) => {
                e.stopPropagation();
                handleZoomIn();
              },
              className: "inline-flex size-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors",
              title: `${t("zoomIn", "Zoom in")} (+)`,
              children: /* @__PURE__ */ jsx(ZoomIn, { className: "size-4" })
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: (e) => {
                e.stopPropagation();
                handleRotate();
              },
              className: "inline-flex size-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors",
              title: `${t("rotate", "Rotate")} (R)`,
              children: /* @__PURE__ */ jsx(RotateCw, { className: "size-4" })
            }
          ),
          src && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: (e) => {
                e.stopPropagation();
                handleDownload();
              },
              className: "inline-flex size-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors",
              title: t("download", "Download"),
              children: /* @__PURE__ */ jsx(Download, { className: "size-4" })
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: (event) => {
                event.stopPropagation();
                onClose();
              },
              className: "inline-flex size-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors ml-2",
              title: `${t("close", "Close")} (Esc)`,
              children: /* @__PURE__ */ jsx(X, { className: "size-4" })
            }
          )
        ] }),
        children ? /* @__PURE__ */ jsx(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            className: "max-w-[92vw] max-h-[90vh] overflow-auto transition-transform duration-(--dur-base) cursor-default",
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
              className: "max-w-[90vw] max-h-[90vh] object-contain transition-transform duration-(--dur-base) cursor-default",
              style: { transform: `scale(${scale}) rotate(${rotation}deg)` }
            }
          )
        ),
        alt && /* @__PURE__ */ jsx("div", { className: "absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/50 rounded-full text-white text-sm", children: alt })
      ]
    }
  ) }) });
}

export { ImageLightbox };
//# sourceMappingURL=chunk-RS6JOVLG.js.map
//# sourceMappingURL=chunk-RS6JOVLG.js.map