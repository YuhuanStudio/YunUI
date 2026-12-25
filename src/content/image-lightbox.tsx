"use client";

import * as React from "react";
import { useState, useEffect, useMemo } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X, ZoomIn, ZoomOut, RotateCw, Download } from "lucide-react";
import { useContentT } from "./use-content-t";
import { useBodyScrollLock } from "../lib/hooks";
import { IconAction } from "../primitives/parts";

export interface ImageLightboxProps {
  /** Image URL to view. Omit when providing custom `children` (e.g. an SVG). */
  src?: string;
  alt?: string;
  /** Accessible dialog name; defaults to alt or the host's content translation. */
  label?: string;
  isOpen: boolean;
  onClose: () => void;
  /**
   * Custom zoomable content instead of an `<img src>` — e.g. an inline SVG
   * diagram. Download is only offered when `src` is set.
   */
  children?: React.ReactNode;
}

/**
 * Full-screen viewer with zoom, rotate, download and keyboard shortcuts
 * (Esc / +/- / R). Views an image (`src`) or any custom `children` (e.g. an
 * inline SVG diagram). Rendered into a portal on `document.body`.
 */
export function ImageLightbox({ src, alt = "", label, isOpen, onClose, children }: ImageLightboxProps) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [mounted, setMounted] = useState(false);
  const t = useContentT();
  const opener = useMemo(
    () => isOpen && mounted ? document.activeElement as HTMLElement | null : null,
    [isOpen, mounted],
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

    const handleKeyDown = (e: KeyboardEvent) => {
      // the browser's own zoom and reload shortcuts are not ours
      if (e.key !== "Escape" && (e.metaKey || e.ctrlKey || e.altKey)) return;
      switch (e.key) {
        case "Escape":
          // The viewer can open inside another dialog. Handle its Escape before
          // document-level parent listeners so only the top preview closes.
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
      // best-effort download; ignore failures (e.g. cross-origin)
    }
  };

  if (!mounted || !isOpen) return null;

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          role="dialog"
          aria-modal="true"
          aria-label={dialogName}
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => { event.preventDefault(); opener?.focus(); }}
          tabIndex={-1}
          className="fixed inset-0 z-50 flex items-center justify-center outline-none"
          onClick={onClose}
        >
          <DialogPrimitive.Title className="sr-only">{dialogName}</DialogPrimitive.Title>
          <div className="absolute inset-0 bg-black/90" />

          <div className="absolute right-3 top-3 z-10 flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <IconAction size="lg" tone="onDark" label={t("zoomOut", "Zoom out")} title={`${t("zoomOut", "Zoom out")} (-)`} onClick={handleZoomOut}>
              <ZoomOut aria-hidden />
            </IconAction>
            <span className="w-11 text-center text-xs tabular-nums text-white">{Math.round(scale * 100)}%</span>
            <IconAction size="lg" tone="onDark" label={t("zoomIn", "Zoom in")} title={`${t("zoomIn", "Zoom in")} (+)`} onClick={handleZoomIn}>
              <ZoomIn aria-hidden />
            </IconAction>
            <IconAction size="lg" tone="onDark" label={t("rotate", "Rotate")} title={`${t("rotate", "Rotate")} (R)`} onClick={handleRotate}>
              <RotateCw aria-hidden />
            </IconAction>
            {src && (
              <IconAction size="lg" tone="onDark" label={t("download", "Download")} onClick={handleDownload}>
                <Download aria-hidden />
              </IconAction>
            )}
            <IconAction size="lg" tone="onDark" className="ml-2" label={t("close", "Close")} title={`${t("close", "Close")} (Esc)`} onClick={onClose}>
              <X aria-hidden />
            </IconAction>
          </div>

          {children ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-[92vw] max-h-[90vh] overflow-auto transition-transform duration-(--dur-base) motion-reduce:transition-none cursor-default"
              style={{ transform: `scale(${scale}) rotate(${rotation}deg)` }}
            >
              {children}
            </div>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={src}
              alt={alt}
              onClick={(e) => e.stopPropagation()}
              className="max-w-[90vw] max-h-[90vh] object-contain transition-transform duration-(--dur-base) motion-reduce:transition-none cursor-default"
              style={{ transform: `scale(${scale}) rotate(${rotation}deg)` }}
            />
          )}

          {alt && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
              <div title={alt} className="pointer-events-auto min-w-0 max-w-full truncate rounded-full bg-black/60 px-3 py-1.5 text-xs text-white" onClick={(e) => e.stopPropagation()}>
                {alt}
              </div>
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
