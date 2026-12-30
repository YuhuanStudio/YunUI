"use client";
import { isMediaActions, MediaActions } from './chunk-5BIOJQHA.js';
import { useContentT } from './chunk-VIVUFUSZ.js';
import { SpinnerGlyph } from './chunk-VPG4NJSG.js';
import { useBodyScrollLock } from './chunk-5NWAOVJR.js';
import { IconAction, TextAction } from './chunk-OKETOVS5.js';
import * as React from 'react';
import { useState, useMemo, useEffect } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ZoomOut, ZoomIn, RotateCw, Download, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function ImageLightbox({ src: ownSrc, alt: ownAlt = "", caption: ownCaption, label, isOpen, onClose, children, items, index, defaultIndex = 0, onIndexChange, type: ownType = "image", actions, loadSrc, preload = !!loadSrc, download = true, downloadName }) {
  const [ownIndex, setOwnIndex] = useState(defaultIndex);
  const count = items?.length ?? 0;
  const at = Math.min(Math.max(0, index ?? ownIndex), Math.max(0, count - 1));
  const item = items?.[at];
  const keyOf = (i) => `${i} ${items?.[i]?.src ?? ""}`;
  const [loaded, setLoaded] = useState({});
  const answer = loadSrc && item ? loaded[keyOf(at)] : void 0;
  const waiting = !!loadSrc && !!item && !(answer && ("url" in answer || "failed" in answer));
  const failed = !!answer && "failed" in answer;
  const src = item ? answer && "url" in answer ? answer.url : item.src : ownSrc;
  const alt = item ? item.alt ?? "" : ownAlt;
  const caption = item?.caption ?? ownCaption;
  const video = !children && (item ? item.type : ownType) === "video";
  const paged = count > 1;
  const step = (by) => {
    const next = (at + by + count) % count;
    setOwnIndex(next);
    onIndexChange?.(next);
  };
  const live = React.useRef({ step, paged, video });
  live.current = { step, paged, video };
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
    if (isOpen) setOwnIndex(defaultIndex);
  }, [isOpen]);
  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setRotation(0);
    }
  }, [isOpen, at]);
  const asked = React.useRef(/* @__PURE__ */ new Set());
  const near = paged ? [at, (at + 1) % count, (at - 1 + count) % count] : [at];
  const ask = (i) => {
    const one = items?.[i];
    const key = keyOf(i);
    if (!loadSrc || !one || asked.current.has(key)) return;
    asked.current.add(key);
    setLoaded((now) => ({ ...now, [key]: { pending: true } }));
    Promise.resolve().then(() => loadSrc(one, i)).then((url) => setLoaded((now) => ({ ...now, [key]: { url } })), () => setLoaded((now) => ({ ...now, [key]: { failed: true } })));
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
  }, [isOpen, at, count, items]);
  const ahead = isOpen && preload ? near.slice(1).map((i) => {
    const one = items?.[i];
    const got = loaded[keyOf(i)];
    if (!one || one.type === "video") return "";
    return loadSrc ? got && "url" in got ? got.url : "" : one.src;
  }).join("\n") : "";
  useEffect(() => {
    for (const url of ahead.split("\n")) if (url) new Image().src = url;
  }, [ahead]);
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key !== "Escape" && (e.metaKey || e.ctrlKey || e.altKey)) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        if (!live.current.paged || e.target?.tagName === "VIDEO") return;
        e.preventDefault();
        live.current.step(e.key === "ArrowLeft" ? -1 : 1);
        return;
      }
      if (live.current.video && e.key !== "Escape") return;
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
    }
  };
  if (!mounted || !isOpen) return null;
  const given = typeof actions === "function" ? actions(item ?? { src: src ?? "", alt, type: video ? "video" : "image" }, at) : actions;
  return /* @__PURE__ */ jsx(DialogPrimitive.Root, { open: isOpen, onOpenChange: (open) => {
    if (!open) onClose();
  }, children: /* @__PURE__ */ jsx(DialogPrimitive.Portal, { children: /* @__PURE__ */ jsxs(
    DialogPrimitive.Content,
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": dialogName,
      "aria-describedby": void 0,
      onOpenAutoFocus: (event) => {
        event.preventDefault();
        event.currentTarget.focus({ preventScroll: true });
      },
      onCloseAutoFocus: (event) => {
        event.preventDefault();
        opener?.focus();
      },
      tabIndex: -1,
      className: "fixed inset-0 z-50 isolate flex items-center justify-center outline-none",
      onClick: onClose,
      children: [
        /* @__PURE__ */ jsx(DialogPrimitive.Title, { className: "sr-only", children: dialogName }),
        /* @__PURE__ */ jsx("div", { "aria-hidden": "true", "data-yunui": "lightbox-scrim", className: "absolute inset-0 -z-10 bg-black" }),
        /* @__PURE__ */ jsxs("div", { className: "absolute inset-x-3 top-3 z-10 flex flex-wrap items-center justify-end gap-1 pointer-events-none [&>*]:pointer-events-auto", onClick: (e) => e.stopPropagation(), children: [
          paged && /* @__PURE__ */ jsx("span", { "aria-live": "polite", className: "mr-auto rounded-full bg-black/60 px-3 py-1.5 text-xs tabular-nums text-white", children: t("positionOf", `${at + 1} of ${count}`, { index: at + 1, total: count }) }),
          actions != null && /* @__PURE__ */ jsx("div", { className: "flex items-center gap-1 text-white", children: isMediaActions(given) ? /* @__PURE__ */ jsx(MediaActions, { actions: given, size: "lg", tone: "onDark" }) : given }),
          !video && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", label: t("zoomOut", "Zoom out"), title: `${t("zoomOut", "Zoom out")} (-)`, onClick: handleZoomOut, children: /* @__PURE__ */ jsx(ZoomOut, { "aria-hidden": true }) }),
            /* @__PURE__ */ jsxs("span", { className: "w-11 text-center text-xs tabular-nums text-white max-sm:hidden", children: [
              Math.round(scale * 100),
              "%"
            ] }),
            /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", label: t("zoomIn", "Zoom in"), title: `${t("zoomIn", "Zoom in")} (+)`, onClick: handleZoomIn, children: /* @__PURE__ */ jsx(ZoomIn, { "aria-hidden": true }) }),
            /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", label: t("rotate", "Rotate"), title: `${t("rotate", "Rotate")} (R)`, onClick: handleRotate, children: /* @__PURE__ */ jsx(RotateCw, { "aria-hidden": true }) })
          ] }),
          download !== false && (typeof download === "function" || src && !waiting) && /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", label: t("download", "Download"), onClick: handleDownload, children: /* @__PURE__ */ jsx(Download, { "aria-hidden": true }) }),
          /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", className: "sm:ml-2", label: t("close", "Close"), title: `${t("close", "Close")} (Esc)`, onClick: onClose, children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) })
        ] }),
        paged && ["previous", "next"].map((way) => /* @__PURE__ */ jsx("div", { className: `absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 ${way === "previous" ? "left-3" : "right-3"}`, onClick: (e) => e.stopPropagation(), children: /* @__PURE__ */ jsx(IconAction, { size: "lg", tone: "onDark", label: way === "previous" ? t("previous", "Previous") : t("next", "Next"), onClick: () => step(way === "previous" ? -1 : 1), children: way === "previous" ? /* @__PURE__ */ jsx(ChevronLeft, { "aria-hidden": true }) : /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true }) }) }, way)),
        waiting && !failed && !children && /* @__PURE__ */ jsx("span", { role: "status", "aria-label": t("loading", "Loading"), className: "pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3 text-white", children: /* @__PURE__ */ jsx(SpinnerGlyph, { size: 20 }) }),
        failed && !children ? /* @__PURE__ */ jsxs("div", { role: "alert", className: "flex flex-col items-center gap-3 text-ui text-white", onClick: (e) => e.stopPropagation(), children: [
          t("loadFailed", "This picture did not load"),
          /* @__PURE__ */ jsx(TextAction, { size: "md", onClick: retry, className: "bg-white/15 text-white hover:bg-white/25 hover:text-white", children: t("retry", "Retry") })
        ] }) : !src && !children ? null : children ? /* @__PURE__ */ jsx(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            className: "max-w-[92vw] max-h-[90vh] overflow-auto transition-transform duration-(--dur-base) motion-reduce:transition-none cursor-default",
            style: { transform: `scale(${scale}) rotate(${rotation}deg)` },
            children
          }
        ) : video ? /* @__PURE__ */ jsx(
          "video",
          {
            src,
            poster: item?.poster,
            controls: true,
            playsInline: true,
            "aria-label": alt || void 0,
            onClick: (e) => e.stopPropagation(),
            className: "max-h-[80vh] max-w-[90vw] cursor-default"
          },
          src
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
            },
            src
          )
        ),
        caption != null && caption !== "" ? /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-x-3 bottom-3 flex justify-center", children: /* @__PURE__ */ jsx("div", { "data-yunui": "lightbox-caption", className: "pointer-events-auto max-h-[30vh] min-w-0 max-w-[min(40rem,100%)] overflow-y-auto break-words rounded-xl bg-black/60 px-3 py-2 text-center text-ui text-white", onClick: (e) => e.stopPropagation(), children: caption }) }) : alt && !video && /* @__PURE__ */ jsx("div", { className: "pointer-events-none absolute inset-x-3 bottom-3 flex justify-center", children: /* @__PURE__ */ jsx("div", { title: alt, className: "pointer-events-auto min-w-0 max-w-full truncate rounded-full bg-black/60 px-3 py-1.5 text-xs text-white", onClick: (e) => e.stopPropagation(), children: alt }) })
      ]
    }
  ) }) });
}

export { ImageLightbox };
//# sourceMappingURL=chunk-63IPZKR3.js.map
//# sourceMappingURL=chunk-63IPZKR3.js.map