"use client";
import { useContentT } from './chunk-VIVUFUSZ.js';
import { Spinner } from './chunk-VPG4NJSG.js';
import { IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useState, useEffect } from 'react';
import { ImageOff, X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var CHECK = {
  backgroundImage: "conic-gradient(var(--border-subtle) 25%, var(--bg-card) 0 50%, var(--border-subtle) 0 75%, var(--bg-card) 0)",
  backgroundSize: "16px 16px"
};
function ImagePreview({ src, alt, maxHeight = 192, checkered, onRemove, removeLabel = "Remove image", onOpen, openLabel = "Open image", loadingLabel, failedLabel, className }) {
  const t = useContentT();
  const ref = useRef(null);
  const [result, setResult] = useState();
  const state = !src ? "failed" : result?.src !== src ? "loading" : result.ok ? "loaded" : "failed";
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth > 0) setResult({ src, ok: true });
    else if (img?.complete) img.decode?.().then(() => setResult({ src, ok: true }), () => setResult({ src, ok: false }));
  }, [src]);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "image-preview",
      "data-state": state,
      className: cn("relative w-full overflow-hidden rounded-2xl bg-muted", className),
      style: { height: maxHeight, ...checkered && state === "loaded" ? CHECK : null },
      children: [
        src && state !== "failed" && // eslint-disable-next-line @next/next/no-img-element
        /* @__PURE__ */ jsx(
          "img",
          {
            ref,
            src,
            alt,
            onLoad: () => setResult({ src, ok: true }),
            onError: () => setResult({ src, ok: false }),
            className: cn("absolute inset-0 m-auto max-h-full max-w-full transition-opacity duration-(--dur-slow) motion-reduce:transition-none", state === "loaded" ? "opacity-100" : "opacity-0")
          },
          src
        ),
        state === "loading" && /* @__PURE__ */ jsx(Spinner, { size: "sm", label: loadingLabel, className: "absolute inset-0 items-center justify-center" }),
        state === "failed" && /* @__PURE__ */ jsxs("div", { role: "status", className: "absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-3 text-center text-xs text-muted-foreground", children: [
          /* @__PURE__ */ jsx(ImageOff, { "aria-hidden": true, className: "size-4" }),
          /* @__PURE__ */ jsx("span", { className: "max-w-full break-words", children: failedLabel ?? t("imageLoadingFailed", "Image failed to load") })
        ] }),
        onOpen && state === "loaded" && /* @__PURE__ */ jsx("button", { type: "button", "aria-label": alt ? `${openLabel}: ${alt}` : openLabel, onClick: onOpen, className: "absolute inset-0 cursor-zoom-in rounded-[inherit] focus-ring-inset" }),
        onRemove && // the dark chip MediaGallery puts on a picture
        /* @__PURE__ */ jsx("div", { className: "absolute end-2 top-2 flex rounded-full bg-black/55 p-0.5", children: /* @__PURE__ */ jsx(IconAction, { size: "md", tone: "onDark", label: removeLabel, onClick: onRemove, className: "hit-area pointer-coarse:after:size-11!", children: /* @__PURE__ */ jsx(X, { "aria-hidden": true }) }) })
      ]
    }
  );
}

export { ImagePreview };
//# sourceMappingURL=chunk-QP2NCURH.js.map
//# sourceMappingURL=chunk-QP2NCURH.js.map