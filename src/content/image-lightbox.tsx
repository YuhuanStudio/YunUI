"use client";

import * as React from "react";
import { useState, useEffect, useMemo } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X, ZoomIn, ZoomOut, RotateCw, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { useContentT } from "./use-content-t";
import { useBodyScrollLock } from "../lib/hooks";
import { IconAction, TextAction } from "../primitives/parts";
import { SpinnerGlyph } from "../primitives/spinner";
import { isMediaActions, MediaActions, type MediaAction } from "../lib/media-action";

export interface LightboxItem {
  src: string;
  alt?: string;
  /** @defaultValue "image" */
  type?: "image" | "video";
  /** A video's still before it plays. */
  poster?: string;
  /** Words under this item. */
  caption?: React.ReactNode;
  /** The file name this item is saved under; wins over the viewer's `downloadName`. */
  downloadName?: string;
}

/** What `loadSrc` has said about one item. */
type Loaded = { url: string } | { failed: true } | { pending: true };

export interface ImageLightboxProps {
  /** A list to page through, instead of `src`: buttons, arrow keys and "2 of 5". */
  items?: readonly LightboxItem[];
  /** The item shown (controlled). */
  index?: number;
  /** The item shown on each opening when `index` is not given. @defaultValue 0 */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** What `src` is. @defaultValue "image" */
  type?: "image" | "video";
  /**
   * Host buttons in the toolbar: a list of `MediaAction`, or your own nodes; a function gets the item on screen.
   * Your own nodes stand on the dark: `<IconButton tone="onDark">` matches the built-in buttons.
   */
  actions?: React.ReactNode | readonly MediaAction[] | ((item: LightboxItem, index: number) => React.ReactNode | readonly MediaAction[]);
  /** The file name the download is saved under. @defaultValue the `alt`, else "image" or "video" */
  downloadName?: string;
  /** Image URL to view. Omit when providing custom `children` (e.g. an SVG). */
  src?: string;
  alt?: string;
  /** Words under the picture, in place of the `alt` line. An item's own `caption` wins while it is shown. */
  caption?: React.ReactNode;
  /**
   * The address of an item, asked for only when it is needed: the one shown and its two neighbours. For signed or
   * fetched pictures. Until it answers, `item.src` is shown as a stand-in (a thumbnail, or "" for none).
   * Answers are kept until the viewer shuts.
   */
  loadSrc?: (item: LightboxItem, index: number) => string | Promise<string>;
  /** Fetch the two neighbours' pictures ahead. @defaultValue true with `loadSrc`, else false */
  preload?: boolean;
  /** `false` takes the download button away; a function replaces what it does. @defaultValue true */
  download?: boolean | ((item: LightboxItem, index: number) => void);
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
export function ImageLightbox({ src: ownSrc, alt: ownAlt = "", caption: ownCaption, label, isOpen, onClose, children, items, index, defaultIndex = 0, onIndexChange, type: ownType = "image", actions, loadSrc, preload = !!loadSrc, download = true, downloadName }: ImageLightboxProps) {
  const [ownIndex, setOwnIndex] = useState(defaultIndex);
  const count = items?.length ?? 0;
  const at = Math.min(Math.max(0, index ?? ownIndex), Math.max(0, count - 1));
  const item = items?.[at];
  // one entry per place and address, so a new list asks again
  const keyOf = (i: number) => `${i} ${items?.[i]?.src ?? ""}`;
  const [loaded, setLoaded] = useState<Record<string, Loaded>>({});
  const answer = loadSrc && item ? loaded[keyOf(at)] : undefined;
  const waiting = !!loadSrc && !!item && !(answer && ("url" in answer || "failed" in answer));
  const failed = !!answer && "failed" in answer;
  const src = item ? (answer && "url" in answer ? answer.url : item.src) : ownSrc;
  const alt = item ? item.alt ?? "" : ownAlt;
  const caption = item?.caption ?? ownCaption;
  const video = !children && (item ? item.type : ownType) === "video";
  const paged = count > 1;
  const step = (by: number) => {
    const next = (at + by + count) % count;
    setOwnIndex(next);
    onIndexChange?.(next);
  };
  // the key listener is bound once per opening; it reads the current item through this
  const live = React.useRef({ step, paged, video });
  live.current = { step, paged, video };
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
    if (isOpen) setOwnIndex(defaultIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only an opening starts over
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setRotation(0);
    }
  }, [isOpen, at]);

  const asked = React.useRef(new Set<string>());
  const near = paged ? [at, (at + 1) % count, (at - 1 + count) % count] : [at];
  const ask = (i: number) => {
    const one = items?.[i];
    const key = keyOf(i);
    if (!loadSrc || !one || asked.current.has(key)) return;
    asked.current.add(key);
    setLoaded((now) => ({ ...now, [key]: { pending: true } }));
    Promise.resolve()
      .then(() => loadSrc(one, i))
      .then((url) => setLoaded((now) => ({ ...now, [key]: { url } })), () => setLoaded((now) => ({ ...now, [key]: { failed: true } })));
  };
  const retry = () => {
    asked.current.delete(keyOf(at));
    ask(at);
  };
  useEffect(() => {
    if (!isOpen) {
      asked.current.clear();
      setLoaded({});
      return;
    }
    near.forEach(ask);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the item shown and the list say what is needed
  }, [isOpen, at, count, items]);
  // the neighbours' pictures, fetched by the browser ahead of the arrow
  const ahead = isOpen && preload
    ? near.slice(1).map((i) => {
      const one = items?.[i];
      const got = loaded[keyOf(i)];
      if (!one || one.type === "video") return "";
      return loadSrc ? (got && "url" in got ? got.url : "") : one.src;
    }).join("\n")
    : "";
  useEffect(() => {
    for (const url of ahead.split("\n")) if (url) new Image().src = url;
  }, [ahead]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // the browser's own zoom and reload shortcuts are not ours
      if (e.key !== "Escape" && (e.metaKey || e.ctrlKey || e.altKey)) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        // a focused video seeks with the arrows
        if (!live.current.paged || (e.target as Element | null)?.tagName === "VIDEO") return;
        e.preventDefault();
        live.current.step(e.key === "ArrowLeft" ? -1 : 1);
        return;
      }
      if (live.current.video && e.key !== "Escape") return;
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
    if (typeof download === "function") return download(item ?? { src: src ?? "", alt, type: video ? "video" : "image" }, at);
    if (!src) return;
    try {
      const response = await fetch(src);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item?.downloadName ?? downloadName ?? (alt || (video ? "video" : "image"));
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // best-effort download; ignore failures (e.g. cross-origin)
    }
  };

  if (!mounted || !isOpen) return null;

  const given = typeof actions === "function" ? actions(item ?? { src: src ?? "", alt, type: video ? "video" : "image" }, at) : actions;

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          role="dialog"
          aria-modal="true"
          aria-label={dialogName}
          aria-describedby={undefined}
          // The viewer itself takes the focus: a button nobody chose would open with its ring and tooltip over the picture.
          onOpenAutoFocus={(event) => { event.preventDefault(); (event.currentTarget as HTMLElement).focus({ preventScroll: true }); }}
          onCloseAutoFocus={(event) => { event.preventDefault(); opener?.focus(); }}
          tabIndex={-1}
          className="fixed inset-0 z-50 isolate flex items-center justify-center outline-none"
          onClick={onClose}
        >
          <DialogPrimitive.Title className="sr-only">{dialogName}</DialogPrimitive.Title>
          {/* Under everything in the dialog: a video or a host's own `children` has no stacking context of
              its own, and a scrim drawn in the normal order is painted over it. */}
          <div aria-hidden="true" data-yunui="lightbox-scrim" className="absolute inset-0 -z-10 bg-black" />

          <div className="absolute inset-x-3 top-3 z-10 flex flex-wrap items-center justify-end gap-1 pointer-events-none [&>*]:pointer-events-auto" onClick={(e) => e.stopPropagation()}>
            {paged && (
              <span aria-live="polite" className="mr-auto rounded-full bg-black/60 px-3 py-1.5 text-xs tabular-nums text-white">
                {t("positionOf", `${at + 1} of ${count}`, { index: at + 1, total: count })}
              </span>
            )}
            {actions != null && <div className="flex items-center gap-1 text-white">{isMediaActions(given) ? <MediaActions actions={given} size="lg" tone="onDark" /> : given}</div>}
            {!video && (<>
            <IconAction size="lg" tone="onDark" label={t("zoomOut", "Zoom out")} title={`${t("zoomOut", "Zoom out")} (-)`} onClick={handleZoomOut}>
              <ZoomOut aria-hidden />
            </IconAction>
            <span className="w-11 text-center text-xs tabular-nums text-white max-sm:hidden">{Math.round(scale * 100)}%</span>
            <IconAction size="lg" tone="onDark" label={t("zoomIn", "Zoom in")} title={`${t("zoomIn", "Zoom in")} (+)`} onClick={handleZoomIn}>
              <ZoomIn aria-hidden />
            </IconAction>
            <IconAction size="lg" tone="onDark" label={t("rotate", "Rotate")} title={`${t("rotate", "Rotate")} (R)`} onClick={handleRotate}>
              <RotateCw aria-hidden />
            </IconAction>
            </>)}
            {download !== false && (typeof download === "function" || (src && !waiting)) && (
              <IconAction size="lg" tone="onDark" label={t("download", "Download")} onClick={handleDownload}>
                <Download aria-hidden />
              </IconAction>
            )}
            <IconAction size="lg" tone="onDark" className="sm:ml-2" label={t("close", "Close")} title={`${t("close", "Close")} (Esc)`} onClick={onClose}>
              <X aria-hidden />
            </IconAction>
          </div>

          {paged && (["previous", "next"] as const).map((way) => (
            <div key={way} className={`absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 ${way === "previous" ? "left-3" : "right-3"}`} onClick={(e) => e.stopPropagation()}>
              <IconAction size="lg" tone="onDark" label={way === "previous" ? t("previous", "Previous") : t("next", "Next")} onClick={() => step(way === "previous" ? -1 : 1)}>
                {way === "previous" ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />}
              </IconAction>
            </div>
          ))}

          {waiting && !failed && !children && (
            <span role="status" aria-label={t("loading", "Loading")} className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3 text-white">
              <SpinnerGlyph size={20} />
            </span>
          )}
          {failed && !children ? (
            <div role="alert" className="flex flex-col items-center gap-3 text-ui text-white" onClick={(e) => e.stopPropagation()}>
              {t("loadFailed", "This picture did not load")}
              <TextAction size="md" onClick={retry} className="bg-white/15 text-white hover:bg-white/25 hover:text-white">{t("retry", "Retry")}</TextAction>
            </div>
          ) : !src && !children ? null : children ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-[92vw] max-h-[90vh] overflow-auto transition-transform duration-(--dur-base) motion-reduce:transition-none cursor-default"
              style={{ transform: `scale(${scale}) rotate(${rotation}deg)` }}
            >
              {children}
            </div>
          ) : video ? (
            <video
              key={src}
              src={src}
              poster={item?.poster}
              controls
              playsInline
              aria-label={alt || undefined}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[80vh] max-w-[90vw] cursor-default"
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={src}
              src={src}
              alt={alt}
              onClick={(e) => e.stopPropagation()}
              className="max-w-[90vw] max-h-[90vh] object-contain transition-transform duration-(--dur-base) motion-reduce:transition-none cursor-default"
              style={{ transform: `scale(${scale}) rotate(${rotation}deg)` }}
            />
          )}

          {caption != null && caption !== "" ? (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
              <div data-yunui="lightbox-caption" className="pointer-events-auto max-h-[30vh] min-w-0 max-w-[min(40rem,100%)] overflow-y-auto break-words rounded-xl bg-black/60 px-3 py-2 text-center text-ui text-white" onClick={(e) => e.stopPropagation()}>
                {caption}
              </div>
            </div>
          ) : alt && !video && (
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
