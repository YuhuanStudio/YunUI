"use client";
import { AudioPlayer } from './chunk-JT7QV5DM.js';
import { ImageLightbox } from './chunk-QCDQX37C.js';
import { Progress } from './chunk-6I7AKXEC.js';
import { StateMessage } from './chunk-XBUFKA7T.js';
import { Button } from './chunk-TG3WIFOL.js';
import { Spinner } from './chunk-DRQJL6LP.js';
import { IconAction, TextAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useMemo } from 'react';
import { Grid, List, Download, Trash2, AlertCircle } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  starting: "Starting\u2026",
  processing: "Processing\u2026",
  failed: "Generation failed",
  expired: "Media expired",
  failedShort: "Failed",
  expiredShort: "Expired",
  download: "Download",
  delete: "Delete",
  gridView: "Grid view",
  listView: "List view",
  preview: "Preview",
  retry: "Retry"
};
var dot = /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "absolute left-1", children: "\xB7" });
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
  small,
  failure,
  onBroken,
  actions
}) {
  const [loading, setLoading] = useState(true);
  const kind = item.kind ?? "image";
  const status = item.status ?? "completed";
  const isProcessing = status === "pending" || status === "processing";
  if (isProcessing) {
    const text = status === "pending" ? labels.starting : labels.processing;
    if (small) {
      return /* @__PURE__ */ jsxs("div", { title: text, className: "flex h-full w-full items-center justify-center bg-muted", children: [
        /* @__PURE__ */ jsx(Spinner, { size: "sm" }),
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: text })
      ] });
    }
    return /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "panel", title: text, className: "h-full w-full gap-2 bg-muted", children: item.progress !== void 0 && item.progress > 0 && /* @__PURE__ */ jsx(Progress, { value: Math.min(item.progress, 95), label: text, className: "w-24", indicatorClassName: "bg-primary" }) });
  }
  if (failure) {
    if (small) {
      return /* @__PURE__ */ jsx("div", { title: item.error ?? failure, className: "flex h-full w-full items-center justify-center bg-muted text-error", children: /* @__PURE__ */ jsx(AlertCircle, { size: 16, "aria-hidden": true }) });
    }
    const short = failure === labels.expired ? labels.expiredShort : labels.failedShort;
    return (
      // the reason is in the tooltip, and written out in the list view
      /* @__PURE__ */ jsx("div", { title: item.error ?? failure, className: "h-full w-full bg-muted", children: /* @__PURE__ */ jsx(
        StateMessage,
        {
          status: "error",
          size: "panel",
          title: /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx("span", { className: "@max-[11rem]:hidden", children: failure }),
            /* @__PURE__ */ jsx("span", { className: "hidden @max-[11rem]:inline", children: short })
          ] }),
          description: item.error && /* @__PURE__ */ jsx("span", { className: "line-clamp-2 break-words @max-[11rem]:hidden", children: item.error }),
          action: actions,
          className: "h-full w-full gap-2 p-3 @max-[11rem]:[&>[aria-hidden]]:hidden"
        }
      ) })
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
          preload: "metadata",
          className: "h-full w-full bg-black object-contain",
          onLoadedData: () => setLoading(false),
          onError: onBroken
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
        loading: "lazy",
        decoding: "async",
        alt: typeof item.prompt === "string" ? item.prompt : "",
        className: cn("h-full w-full object-cover", loading && "opacity-0"),
        onLoad: () => setLoading(false),
        onError: onBroken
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
  onRetry,
  onPreview,
  labels
}) {
  const status = item.status ?? "completed";
  const kind = item.kind ?? "image";
  const isProcessing = status === "pending" || status === "processing";
  const [brokenUrl, setBrokenUrl] = useState();
  const isExpired = useMemo(() => {
    if (!item.url || item.url.startsWith("data:") || item.url.startsWith("blob:")) return false;
    return isUrlExpired(item.url);
  }, [item.url]);
  const failure = status === "failed" ? labels.failed : !isProcessing && (isExpired || brokenUrl === item.url) ? labels.expired : void 0;
  const isDone = status === "completed" && !failure;
  const canPreview = Boolean(onPreview) && isDone && kind === "image";
  const modelShort = item.model?.split("/").pop();
  const text = /* @__PURE__ */ jsxs(Fragment, { children: [
    item.prompt !== void 0 && /* @__PURE__ */ jsx("div", { className: "line-clamp-2 break-words text-ui", children: item.prompt }),
    (modelShort || item.meta) && // Each part carries the dot before it, hung in its padding; the row is pulled left by as much, so a
    // part that starts a line has its dot cut off. No line ends or begins with one.
    /* @__PURE__ */ jsx("div", { className: "mt-1 overflow-hidden text-2xs text-muted-foreground", children: /* @__PURE__ */ jsxs("div", { className: "-ml-3 flex min-w-0 flex-wrap items-center", children: [
      modelShort && /* @__PURE__ */ jsxs("span", { className: "relative min-w-0 truncate pl-3", title: item.model, children: [
        dot,
        modelShort
      ] }),
      item.meta && /* @__PURE__ */ jsxs("span", { className: "relative min-w-0 pl-3", children: [
        dot,
        item.meta
      ] })
    ] }) })
  ] });
  const caption = /* @__PURE__ */ jsxs("div", { className: view === "list" ? "min-w-0 flex-1" : "p-3", children: [
    text,
    view === "list" && failure && // Retry sits with the words, so a narrow row keeps its width for them.
    /* @__PURE__ */ jsxs("div", { className: "mt-1 flex flex-wrap items-center gap-x-2 gap-y-1", children: [
      /* @__PURE__ */ jsx("p", { className: "m-0 min-w-0 break-words text-2xs text-error", children: item.error ? `${failure}: ${item.error}` : failure }),
      onRetry && /* @__PURE__ */ jsx(TextAction, { onClick: () => onRetry(item), className: "-mx-2 text-foreground", children: labels.retry })
    ] })
  ] });
  const buttons = (onDark) => /* @__PURE__ */ jsxs(Fragment, { children: [
    onDownload && isDone && /* @__PURE__ */ jsx(
      IconAction,
      {
        label: labels.download,
        size: "md",
        tone: onDark ? "onDark" : "default",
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
  const retry = failure && onRetry && /* @__PURE__ */ jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: (e) => {
    e.stopPropagation();
    onRetry(item);
  }, children: labels.retry });
  const hasButtons = Boolean(onDownload && isDone || onDelete);
  const actions = (hasButtons || retry) && (view === "grid" ? /* @__PURE__ */ jsx("div", { className: "absolute right-2 top-2 flex gap-1 rounded-full bg-black/55 p-0.5 transition-opacity duration-(--dur-fast) group-hover:opacity-100 focus-within:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-within:opacity-100 motion-reduce:transition-none", children: buttons(true) }) : /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: buttons(false) }));
  if (kind === "audio") {
    return /* @__PURE__ */ jsxs("div", { className: "card space-y-2 p-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2", children: [
        /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: text }),
        hasButtons && /* @__PURE__ */ jsx("div", { className: "flex shrink-0 items-center gap-1", children: buttons(false) })
      ] }),
      isProcessing ? /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "line", title: status === "pending" ? labels.starting : labels.processing }) : failure ? /* @__PURE__ */ jsx(StateMessage, { status: "error", size: "line", title: item.error ? `${failure}: ${item.error}` : failure, action: retry || void 0 }) : /* @__PURE__ */ jsx(AudioPlayer, { src: item.url, className: "w-full" })
    ] });
  }
  if (view === "list") {
    return /* @__PURE__ */ jsxs("div", { className: "card flex items-center gap-3 p-3", children: [
      /* @__PURE__ */ jsx("div", { className: "relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted", children: /* @__PURE__ */ jsx(MediaBody, { item, labels, failure, onBroken: () => setBrokenUrl(item.url), small: true }, item.url) }),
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
        /* @__PURE__ */ jsxs("div", { className: "@container relative aspect-square", children: [
          /* @__PURE__ */ jsx(
            MediaBody,
            {
              item,
              labels,
              failure,
              onBroken: () => setBrokenUrl(item.url),
              actions: (retry || onDelete) && /* @__PURE__ */ jsxs(Fragment, { children: [
                retry,
                onDelete && buttons(false)
              ] })
            },
            item.url
          ),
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
          !isProcessing && !failure && actions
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
  onRetry,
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
        onRetry,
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
        onRetry,
        onPreview: handlePreview,
        labels: l
      },
      item.id
    )) })
  ] });
}
var media_gallery_default = MediaGallery;

export { MediaGallery, media_gallery_default };
//# sourceMappingURL=chunk-K73UZA5P.js.map
//# sourceMappingURL=chunk-K73UZA5P.js.map