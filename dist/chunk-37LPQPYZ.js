"use client";
import { AudioPlayer } from './chunk-374WIL2A.js';
import { ImageLightbox } from './chunk-EBB6LLRD.js';
import { StateMessage } from './chunk-PZCKDVUV.js';
import { Spinner } from './chunk-PBNTGTV7.js';
import { IconAction } from './chunk-4JOKVHAR.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useMemo } from 'react';
import { Grid, List, Download, Trash2, AlertCircle } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  starting: "Starting\u2026",
  processing: "Processing\u2026",
  failed: "Generation failed",
  expired: "Media expired",
  download: "Download",
  delete: "Delete",
  gridView: "Grid view",
  listView: "List view",
  preview: "Preview"
};
function isUrlExpired(url) {
  try {
    const expires = new URL(url).searchParams.get("Expires");
    if (expires) {
      const ts = parseInt(expires, 10);
      return Date.now() / 1e3 > ts - 60;
    }
  } catch {
    return true;
  }
  return false;
}
function MediaBody({
  item,
  labels,
  small
}) {
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const kind = item.kind ?? "image";
  const status = item.status ?? "completed";
  const isExpired = useMemo(() => {
    if (!item.url || item.url.startsWith("data:") || item.url.startsWith("blob:")) return false;
    return isUrlExpired(item.url);
  }, [item.url]);
  const isProcessing = status === "pending" || status === "processing";
  const showError = isExpired || loadFailed || status === "failed";
  if (isProcessing) {
    const text = status === "pending" ? labels.starting : labels.processing;
    if (small) {
      return /* @__PURE__ */ jsxs("div", { title: text, className: "flex h-full w-full items-center justify-center bg-muted", children: [
        /* @__PURE__ */ jsx(Spinner, { size: "sm" }),
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: text })
      ] });
    }
    return /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "panel", title: text, className: "h-full w-full gap-2 bg-muted", children: item.progress !== void 0 && item.progress > 0 && /* @__PURE__ */ jsx("div", { className: "h-1.5 w-24 overflow-hidden rounded-full bg-selected", children: /* @__PURE__ */ jsx(
      "div",
      {
        className: "h-full bg-primary transition-[width] duration-(--dur-slow) ease-(--ease-standard)",
        style: { width: `${Math.min(item.progress, 95)}%` }
      }
    ) }) });
  }
  if (showError) {
    const text = status === "failed" ? labels.failed : labels.expired;
    if (small) {
      return /* @__PURE__ */ jsxs("div", { title: item.error ?? text, className: "flex h-full w-full items-center justify-center bg-muted text-error", children: [
        /* @__PURE__ */ jsx(AlertCircle, { size: 16, "aria-hidden": true }),
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: text })
      ] });
    }
    return /* @__PURE__ */ jsx(
      StateMessage,
      {
        status: "error",
        size: "panel",
        title: text,
        description: item.error && /* @__PURE__ */ jsx("span", { className: "line-clamp-2", title: item.error, children: item.error }),
        className: "h-full w-full gap-2 bg-muted px-3 py-2"
      }
    );
  }
  if (kind === "audio") {
    return /* @__PURE__ */ jsx("div", { className: "flex h-full w-full items-center bg-muted-soft px-3", children: /* @__PURE__ */ jsx(AudioPlayer, { src: item.url, className: "w-full" }) });
  }
  if (kind === "video") {
    return (
      // eslint-disable-next-line jsx-a11y/media-has-caption
      /* @__PURE__ */ jsx(
        "video",
        {
          src: item.url,
          controls: true,
          className: "h-full w-full bg-black object-contain",
          onLoadedData: () => setLoading(false),
          onError: () => {
            setLoading(false);
            setLoadFailed(true);
          }
        }
      )
    );
  }
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    loading && /* @__PURE__ */ jsx("div", { className: "skeleton absolute inset-0" }),
    /* @__PURE__ */ jsx(
      "img",
      {
        src: item.url,
        alt: typeof item.prompt === "string" ? item.prompt : "",
        className: cn("h-full w-full object-cover", loading && "opacity-0"),
        onLoad: () => setLoading(false),
        onError: () => {
          setLoading(false);
          setLoadFailed(true);
        }
      }
    )
  ] });
}
function MediaCard({
  item,
  index,
  view,
  onDownload,
  onDelete,
  onPreview,
  labels
}) {
  const status = item.status ?? "completed";
  const kind = item.kind ?? "image";
  const isProcessing = status === "pending" || status === "processing";
  const isDone = status === "completed";
  const canPreview = Boolean(onPreview) && isDone && kind === "image";
  const modelShort = item.model?.split("/").pop();
  const text = /* @__PURE__ */ jsxs(Fragment, { children: [
    item.prompt !== void 0 && /* @__PURE__ */ jsx("div", { className: "line-clamp-2 break-words text-ui", children: item.prompt }),
    (modelShort || item.meta) && /* @__PURE__ */ jsxs("div", { className: "mt-1 flex min-w-0 flex-wrap items-center gap-x-2 text-2xs text-muted-foreground", children: [
      modelShort && /* @__PURE__ */ jsx("span", { className: "truncate", title: item.model, children: modelShort }),
      modelShort && item.meta && /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: "\xB7" }),
      item.meta
    ] })
  ] });
  const caption = /* @__PURE__ */ jsx("div", { className: view === "list" ? "min-w-0 flex-1" : "p-3", children: text });
  const buttons = (onDark) => /* @__PURE__ */ jsxs(Fragment, { children: [
    onDownload && /* @__PURE__ */ jsx(
      IconAction,
      {
        label: labels.download,
        size: "md",
        tone: onDark ? "onDark" : "default",
        disabled: !isDone,
        onClick: (e) => {
          e.stopPropagation();
          onDownload(item);
        },
        children: /* @__PURE__ */ jsx(Download, {})
      }
    ),
    onDelete && /* @__PURE__ */ jsx(
      IconAction,
      {
        label: labels.delete,
        size: "md",
        tone: onDark ? "onDark" : "danger",
        onClick: (e) => {
          e.stopPropagation();
          onDelete(item);
        },
        children: /* @__PURE__ */ jsx(Trash2, {})
      }
    )
  ] });
  const actions = (onDownload || onDelete) && (view === "grid" ? /* @__PURE__ */ jsx("div", { className: "absolute right-2 top-2 flex gap-1 rounded-full bg-black/55 p-0.5 transition-opacity duration-(--dur-fast) group-hover:opacity-100 focus-within:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-within:opacity-100 motion-reduce:transition-none", children: buttons(true) }) : /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: buttons(false) }));
  if (kind === "audio") {
    const showError = status === "failed";
    return /* @__PURE__ */ jsxs("div", { className: "card space-y-2 p-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
        /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: text }),
        (onDownload || onDelete) && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: buttons(false) })
      ] }),
      isProcessing ? /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "line", title: status === "pending" ? labels.starting : labels.processing }) : showError ? /* @__PURE__ */ jsx(StateMessage, { status: "error", size: "line", title: item.error ? `${labels.failed}: ${item.error}` : labels.failed }) : /* @__PURE__ */ jsx(AudioPlayer, { src: item.url, className: "w-full" })
    ] });
  }
  if (view === "list") {
    return /* @__PURE__ */ jsxs("div", { className: "card flex items-center gap-3 p-3", children: [
      /* @__PURE__ */ jsx("div", { className: "relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted", children: /* @__PURE__ */ jsx(MediaBody, { item, labels, small: true }, item.url) }),
      caption,
      actions
    ] });
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "card group animate-enter overflow-hidden",
        canPreview && "cursor-pointer"
      ),
      style: { animationDelay: `${Math.min(index, 10) * 50}ms` },
      onClick: () => canPreview && onPreview?.(item),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "relative aspect-square", children: [
          /* @__PURE__ */ jsx(MediaBody, { item, labels }, item.url),
          canPreview && /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-label": labels.preview,
              className: "absolute inset-0 cursor-pointer focus-ring-inset",
              onClick: (e) => {
                e.stopPropagation();
                onPreview?.(item);
              }
            }
          ),
          !isProcessing && actions
        ] }),
        caption
      ]
    }
  );
}
function MediaGallery({
  items,
  viewMode,
  onViewModeChange,
  onDownload,
  onDelete,
  onPreview,
  title,
  empty,
  labels,
  className
}) {
  const [internalView, setInternalView] = useState("grid");
  const view = viewMode ?? internalView;
  const setView = onViewModeChange ?? setInternalView;
  const showToggle = Boolean(onViewModeChange) || items.length > 0;
  const l = { ...DEFAULT_LABELS, ...labels };
  const [lightbox, setLightbox] = useState(null);
  const handlePreview = (item) => {
    if (onPreview) onPreview(item);
    else setLightbox(item);
  };
  return /* @__PURE__ */ jsxs("div", { className, children: [
    /* @__PURE__ */ jsx(
      ImageLightbox,
      {
        src: lightbox?.url,
        alt: typeof lightbox?.prompt === "string" ? lightbox.prompt : "",
        isOpen: lightbox !== null,
        onClose: () => setLightbox(null)
      }
    ),
    (title || showToggle) && /* @__PURE__ */ jsxs("div", { className: "mb-3 flex items-center justify-between gap-3", children: [
      title ? /* @__PURE__ */ jsx("h2", { className: "m-0 min-w-0 text-base font-semibold", children: title }) : /* @__PURE__ */ jsx("span", {}),
      showToggle && /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 gap-1", children: [
        /* @__PURE__ */ jsx(IconAction, { label: l.gridView, size: "md", onClick: () => setView("grid"), "aria-pressed": view === "grid", className: view === "grid" ? "bg-selected text-foreground" : void 0, children: /* @__PURE__ */ jsx(Grid, {}) }),
        /* @__PURE__ */ jsx(IconAction, { label: l.listView, size: "md", onClick: () => setView("list"), "aria-pressed": view === "list", className: view === "list" ? "bg-selected text-foreground" : void 0, children: /* @__PURE__ */ jsx(List, {}) })
      ] })
    ] }),
    items.length === 0 ? empty ?? null : view === "grid" ? /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4", children: items.map((item, i) => /* @__PURE__ */ jsx(
      MediaCard,
      {
        item,
        index: i,
        view: "grid",
        onDownload,
        onDelete,
        onPreview: handlePreview,
        labels: l
      },
      item.id
    )) }) : /* @__PURE__ */ jsx("div", { className: "space-y-2", children: items.map((item, i) => /* @__PURE__ */ jsx(
      MediaCard,
      {
        item,
        index: i,
        view: "list",
        onDownload,
        onDelete,
        onPreview: handlePreview,
        labels: l
      },
      item.id
    )) })
  ] });
}
var media_gallery_default = MediaGallery;

export { MediaGallery, media_gallery_default };
//# sourceMappingURL=chunk-37LPQPYZ.js.map
//# sourceMappingURL=chunk-37LPQPYZ.js.map