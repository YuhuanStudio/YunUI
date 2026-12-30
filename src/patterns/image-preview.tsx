"use client";

import { useEffect, useRef, useState } from "react";
import { ImageOff, X } from "lucide-react";
import { useContentT } from "../content/use-content-t";
import { cn } from "../lib/cn";
import { IconAction } from "../primitives/parts";
import { Spinner } from "../primitives/spinner";

export interface ImagePreviewProps {
  src: string;
  /** What the picture shows. */
  alt: string;
  /**
   * The height of the box, a number of pixels or any CSS length. It is the same while loading, loaded and failed; a
   * larger picture is fitted inside and a smaller one is not enlarged. @defaultValue 192
   */
  maxHeight?: number | string;
  /** A two-tone check under the picture, so that its transparent parts are seen as such. */
  checkered?: boolean;
  /** Draws a remove button at the top right (top left in right-to-left). */
  onRemove?: () => void;
  /** Name of that button. @defaultValue "Remove image" */
  removeLabel?: string;
  /** A press on a loaded picture, as to open it in an `ImageLightbox`. */
  onOpen?: () => void;
  /** Name of that press; the `alt` follows it. @defaultValue "Open image" */
  openLabel?: string;
  /** Said while the picture loads. @defaultValue "Loading…" */
  loadingLabel?: string;
  /** Shown when the picture cannot be loaded. @defaultValue "Image failed to load" */
  failedLabel?: string;
  className?: string;
}

/** The two quiet tokens of the check: both follow the theme. */
const CHECK = {
  backgroundImage: "conic-gradient(var(--border-subtle) 25%, var(--bg-card) 0 50%, var(--border-subtle) 0 75%, var(--bg-card) 0)",
  backgroundSize: "16px 16px",
};

/**
 * One picture in a box of its own, as an attachment or a chosen image is shown in a form: it can be opened and taken
 * away. For pictures inside written content use `ContentImage`.
 */
export function ImagePreview({ src, alt, maxHeight = 192, checkered, onRemove, removeLabel = "Remove image", onOpen, openLabel = "Open image", loadingLabel, failedLabel, className }: ImagePreviewProps) {
  const t = useContentT();
  const ref = useRef<HTMLImageElement>(null);
  // kept with its source, so a new one starts over
  const [result, setResult] = useState<{ src: string; ok: boolean }>();
  const state = !src ? "failed" : result?.src !== src ? "loading" : result.ok ? "loaded" : "failed";

  // A picture can be there before the handlers are (server rendering, the cache).
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth > 0) setResult({ src, ok: true });
    else if (img?.complete) img.decode?.().then(() => setResult({ src, ok: true }), () => setResult({ src, ok: false }));
  }, [src]);

  return (
    <div
      data-yunui="image-preview"
      data-state={state}
      className={cn("relative w-full overflow-hidden rounded-2xl bg-muted", className)}
      style={{ height: maxHeight, ...(checkered && state === "loaded" ? CHECK : null) }}
    >
      {src && state !== "failed" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          ref={ref}
          src={src}
          alt={alt}
          onLoad={() => setResult({ src, ok: true })}
          onError={() => setResult({ src, ok: false })}
          className={cn("absolute inset-0 m-auto max-h-full max-w-full transition-opacity duration-(--dur-slow) motion-reduce:transition-none", state === "loaded" ? "opacity-100" : "opacity-0")}
        />
      )}
      {state === "loading" && <Spinner size="sm" label={loadingLabel} className="absolute inset-0 items-center justify-center" />}
      {state === "failed" && (
        <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-3 text-center text-xs text-muted-foreground">
          <ImageOff aria-hidden className="size-4" />
          <span className="max-w-full break-words">{failedLabel ?? t("imageLoadingFailed", "Image failed to load")}</span>
        </div>
      )}
      {onOpen && state === "loaded" && (
        <button type="button" aria-label={alt ? `${openLabel}: ${alt}` : openLabel} onClick={onOpen} className="absolute inset-0 cursor-zoom-in rounded-[inherit] focus-ring-inset" />
      )}
      {onRemove && (
        // the dark chip MediaGallery puts on a picture
        <div className="absolute end-2 top-2 flex rounded-full bg-black/55 p-0.5">
          <IconAction size="md" tone="onDark" label={removeLabel} onClick={onRemove} className="hit-area pointer-coarse:after:size-11!">
            <X aria-hidden />
          </IconAction>
        </div>
      )}
    </div>
  );
}
