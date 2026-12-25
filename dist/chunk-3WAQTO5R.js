"use client";
import { ImageLightbox } from './chunk-QCDQX37C.js';
import { useContentT } from './chunk-N4VVK6C5.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { useRef, useState, useEffect } from 'react';
import { ImageOff } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var ContentImage = /* @__PURE__ */ React.memo(function ContentImage2({
  enableLightbox = true,
  zoomLabel,
  className,
  style,
  alt = "",
  src,
  srcSet,
  onError,
  onLoad,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  "aria-label": ariaLabel,
  ...rest
}) {
  const t = useContentT();
  const srcString = typeof src === "string" ? src : "";
  const srcSetString = typeof srcSet === "string" ? srcSet : void 0;
  const valid = Boolean(srcString && srcString !== "#" && srcString !== "undefined" && srcString !== "null");
  const generationRef = useRef({ src: srcString, srcSet: srcSetString, generation: 0 });
  if (generationRef.current.src !== srcString || generationRef.current.srcSet !== srcSetString) {
    generationRef.current = {
      src: srcString,
      srcSet: srcSetString,
      generation: generationRef.current.generation + 1
    };
  }
  const generation = generationRef.current.generation;
  const lightboxEpochRef = useRef({ enabled: enableLightbox, epoch: 0 });
  if (lightboxEpochRef.current.enabled !== enableLightbox) {
    lightboxEpochRef.current = {
      enabled: enableLightbox,
      epoch: lightboxEpochRef.current.epoch + 1
    };
  }
  const lightboxEpoch = lightboxEpochRef.current.epoch;
  const [status, setStatus] = useState(null);
  const [requestedGeneration, setRequestedGeneration] = useState(null);
  const [openState, setOpenState] = useState(null);
  const [insideLink, setInsideLink] = useState(false);
  const imgRef = useRef(null);
  const wrapperRef = useRef(null);
  const currentStatus = status?.generation === generation ? status.value : "loading";
  const loaded = currentStatus === "loaded";
  const failed = currentStatus === "failed";
  const canZoom = enableLightbox && loaded && !insideLink;
  const lightboxOpen = enableLightbox && openState?.generation === generation && openState.lightboxEpoch === lightboxEpoch;
  const accessibleZoomLabel = zoomLabel ?? `${t("zoomImage", "Zoom image")}${alt ? `: ${alt}` : ""}`;
  useEffect(() => {
    setInsideLink(Boolean(imgRef.current?.closest("a")));
    if (!wrapperRef.current || !valid) return;
    const root = wrapperRef.current.closest('[data-scroll-container="true"]');
    const image = imgRef.current;
    if (!image) return;
    if (typeof IntersectionObserver === "undefined") {
      setRequestedGeneration(generation);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (generationRef.current.generation !== generation || !image.isConnected) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRequestedGeneration(generation);
            observer.unobserve(entry.target);
            break;
          }
        }
      },
      { root, rootMargin: "300px 0px", threshold: 0.01 }
    );
    observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, [srcString, valid, generation]);
  if (!valid) return null;
  const ratio = Number(rest.width) > 0 && Number(rest.height) > 0 ? Number(rest.width) / Number(rest.height) : 0;
  const isCurrentImage = (event) => generationRef.current.generation === generation && event.currentTarget === imgRef.current;
  const handleLoad = (event) => {
    onLoad?.(event);
    if (isCurrentImage(event)) setStatus({ generation, value: "loaded" });
  };
  const handleError = (event) => {
    onError?.(event);
    if (isCurrentImage(event)) setStatus({ generation, value: "failed" });
  };
  const openPreview = (event) => {
    if (onClick) onClick(event);
    if (event.defaultPrevented || !canZoom || imgRef.current?.closest("a")) return;
    event.currentTarget.focus();
    event.stopPropagation();
    setOpenState({ generation, lightboxEpoch });
  };
  const handleKeyDown = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !canZoom || imgRef.current?.closest("a")) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.focus();
      setOpenState({ generation, lightboxEpoch });
    }
  };
  return /* @__PURE__ */ jsxs(
    "span",
    {
      ref: wrapperRef,
      className: "inline-block max-w-full overflow-hidden relative",
      style: loaded || failed ? { minHeight: "auto", minWidth: "auto" } : ratio ? { width: Number(rest.width), aspectRatio: ratio } : { minHeight: "200px", minWidth: "200px" },
      children: [
        !loaded && !failed && /* @__PURE__ */ jsx("span", { className: "absolute inset-0 flex items-center justify-center bg-muted rounded-2xl", "aria-hidden": "true", children: /* @__PURE__ */ jsx("span", { className: cn("block size-5 rounded-full border-2 border-muted-foreground border-t-transparent", requestedGeneration === generation && "animate-spin motion-reduce:animate-none") }) }),
        failed && /* @__PURE__ */ jsxs("span", { className: "inline-flex max-w-full items-center gap-2 rounded-xl border surface-error px-3 py-2 text-left", children: [
          /* @__PURE__ */ jsx(ImageOff, { "aria-hidden": true, className: "size-3.5 shrink-0 text-error" }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0 text-xs text-error", children: t("imageLoadingFailed", "Image failed to load") })
        ] }),
        /* @__PURE__ */ jsx(
          "img",
          {
            ref: imgRef,
            alt,
            src: requestedGeneration === generation ? srcString : void 0,
            srcSet: requestedGeneration === generation ? srcSetString : void 0,
            className: cn(
              "max-w-full h-auto rounded-2xl border border-border transition-opacity duration-(--dur-slow) motion-reduce:transition-none",
              loaded ? "opacity-100" : "opacity-0",
              canZoom && "cursor-zoom-in",
              canZoom && "focus-ring-inset",
              failed && "hidden",
              className
            ),
            style: { ...style, maxHeight: style?.maxHeight ?? "80vh" },
            role: loaded && !failed ? role ?? (canZoom ? "button" : void 0) : void 0,
            tabIndex: loaded && !failed ? tabIndex ?? (canZoom ? 0 : void 0) : void 0,
            "aria-label": ariaLabel ?? (canZoom ? accessibleZoomLabel : void 0),
            onLoad: handleLoad,
            onError: handleError,
            onClick: openPreview,
            onKeyDown: handleKeyDown,
            ...rest
          },
          generation
        ),
        enableLightbox && /* @__PURE__ */ jsx(
          ImageLightbox,
          {
            src: srcString,
            alt,
            label: t("imagePreview", "Image preview") + (alt ? `: ${alt}` : ""),
            isOpen: lightboxOpen,
            onClose: () => setOpenState(null)
          }
        )
      ]
    }
  );
});

export { ContentImage };
//# sourceMappingURL=chunk-3WAQTO5R.js.map
//# sourceMappingURL=chunk-3WAQTO5R.js.map