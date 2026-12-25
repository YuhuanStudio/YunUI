"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  AlertCircle,
  Download,
  Grid,
  List as ListIcon,
  Trash2,
} from "lucide-react";
import { cn } from "../lib/cn";
import { Button } from "../primitives/button";
import { IconAction, TextAction } from "../primitives/parts";
import { Spinner } from "../primitives/spinner";
import { Progress } from "../primitives/progress";
import { StateMessage } from "../primitives/state-message";
import { ImageLightbox } from "../content/image-lightbox";
import { AudioPlayer } from "./audio-player";

// =====================================================
// MEDIA GALLERY
// A unified grid/list of generated media results (images, video, audio) with
// per-item status handling (pending / processing / completed / failed), a
// progress bar, signed-URL expiry detection, and hover download/delete/preview
// affordances. One canonical result surface shared across every generation page
// (image, video, audio) instead of a hand-rolled gallery per modality.
//
// Presentation only: the host owns the data and the download/delete/preview
// side effects. Wire the callbacks; leave a callback undefined to hide its
// control.
// =====================================================

export type MediaStatus = "pending" | "processing" | "completed" | "failed";

export interface MediaResult {
  /** Stable id (used as React key and passed back to callbacks). */
  id: string;
  /** Source URL of the finished media (may be a signed URL that can expire). */
  url: string;
  /** How to render the media. Defaults to `"image"`. */
  kind?: "image" | "video" | "audio";
  /** Prompt / caption shown under the media (clamped to 2 lines). */
  prompt?: ReactNode;
  /** Model id — the last path segment is shown in the meta row. */
  model?: string;
  /** Extra meta node appended to the caption row (e.g. size, duration, seed). */
  meta?: ReactNode;
  /** Generation lifecycle. Absent is treated as `"completed"`. */
  status?: MediaStatus;
  /** 0–100 progress while `pending`/`processing`. */
  progress?: number;
  /** Failure message shown in the error state. */
  error?: string;
}

/** Copy overrides so hosts can localize the built-in status/aria strings. */
export interface MediaGalleryLabels {
  starting?: string;
  processing?: string;
  failed?: string;
  expired?: string;
  /** The words on a tile too narrow for `failed` / `expired`. */
  failedShort?: string;
  expiredShort?: string;
  download?: string;
  delete?: string;
  gridView?: string;
  listView?: string;
  /** Name of the button over a completed image. */
  preview?: string;
  retry?: string;
}

export interface MediaGalleryProps {
  /** The results to display, newest-first is conventional. */
  items: MediaResult[];
  /** Controlled view mode. Omit for uncontrolled (defaults to grid). */
  viewMode?: "grid" | "list";
  /** Called when the built-in grid/list toggle is used (renders the toggle). */
  onViewModeChange?: (mode: "grid" | "list") => void;
  /** Show a download control per completed item. */
  onDownload?: (item: MediaResult) => void;
  /** Show a delete control per item. */
  onDelete?: (item: MediaResult) => void;
  /** Show a retry control on a failed or expired item. */
  onRetry?: (item: MediaResult) => void;
  /** Make completed items clickable (e.g. open a lightbox). */
  onPreview?: (item: MediaResult) => void;
  /** Optional heading rendered above the gallery. */
  title?: ReactNode;
  /** Rendered in place of the grid when `items` is empty. */
  empty?: ReactNode;
  /** Localized copy for status/aria strings. */
  labels?: MediaGalleryLabels;
  className?: string;
}

const DEFAULT_LABELS: Required<MediaGalleryLabels> = {
  starting: "Starting…",
  processing: "Processing…",
  failed: "Generation failed",
  expired: "Media expired",
  failedShort: "Failed",
  expiredShort: "Expired",
  download: "Download",
  delete: "Delete",
  gridView: "Grid view",
  listView: "List view",
  preview: "Preview",
  retry: "Retry",
};

const dot = <span aria-hidden className="absolute left-1">&middot;</span>;

/** True when a signed URL's `Expires` query param is in the past (60s skew). */
function isUrlExpired(url: string): boolean {
  try {
    const expires = new URL(url).searchParams.get("Expires");
    if (expires) {
      const ts = parseInt(expires, 10);
      // `Date.now` is fine at runtime (client-only "use client" component).
      return Date.now() / 1000 > ts - 60;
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
  actions,
}: {
  item: MediaResult;
  labels: Required<MediaGalleryLabels>;
  /** The 64px thumbnail of the list view: the state is a mark, its words are read out. */
  small?: boolean;
  /** What went wrong, in a few words. The tile then shows that and nothing else. */
  failure?: string;
  /** The file itself did not load. */
  onBroken: () => void;
  /** Retry and Delete, inside the failed tile where they cover nothing. */
  actions?: ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const kind = item.kind ?? "image";
  const status = item.status ?? "completed";

  const isProcessing = status === "pending" || status === "processing";

  if (isProcessing) {
    const text = status === "pending" ? labels.starting : labels.processing;
    if (small) {
      return (
        <div title={text} className="flex h-full w-full items-center justify-center bg-muted">
          <Spinner size="sm" />
          <span className="sr-only">{text}</span>
        </div>
      );
    }
    return (
      <StateMessage status="loading" size="panel" title={text} className="h-full w-full gap-2 bg-muted">
        {item.progress !== undefined && item.progress > 0 && (
          <Progress value={Math.min(item.progress, 95)} label={text} className="w-24" indicatorClassName="bg-primary" />
        )}
      </StateMessage>
    );
  }

  if (failure) {
    if (small) {
      return (
        <div title={item.error ?? failure} className="flex h-full w-full items-center justify-center bg-muted text-error">
          <AlertCircle size={16} aria-hidden />
        </div>
      );
    }
    const short = failure === labels.expired ? labels.expiredShort : labels.failedShort;
    return (
      // the reason is in the tooltip, and written out in the list view
      <div title={item.error ?? failure} className="h-full w-full bg-muted">
        <StateMessage
          status="error"
          size="panel"
          title={<><span className="@max-[11rem]:hidden">{failure}</span><span className="hidden @max-[11rem]:inline">{short}</span></>}
          description={item.error && <span className="line-clamp-2 break-words @max-[11rem]:hidden">{item.error}</span>}
          action={actions}
          // a narrow tile has room for one word and the buttons, with 12px of air round them
          className="h-full w-full gap-2 p-3 @max-[11rem]:[&>[aria-hidden]]:hidden"
        />
      </div>
    );
  }

  if (kind === "audio") {
    return (
      <div className="flex h-full w-full items-center bg-muted-soft px-3">
        <AudioPlayer src={item.url} className="w-full" />
      </div>
    );
  }

  if (kind === "video") {
    return (
      // eslint-disable-next-line jsx-a11y/media-has-caption
      <video
        src={item.url}
        controls
        preload="metadata"
        className="h-full w-full bg-black object-contain"
        onLoadedData={() => setLoading(false)}
        onError={onBroken}
      />
    );
  }

  return (
    <>
      {loading && <div className="skeleton absolute inset-0" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.url}
        // the square it fills is already there, so loading late moves nothing
        loading="lazy"
        decoding="async"
        alt={typeof item.prompt === "string" ? item.prompt : ""}
        className={cn("h-full w-full object-cover", loading && "opacity-0")}
        onLoad={() => setLoading(false)}
        onError={onBroken}
      />
    </>
  );
}

function MediaCard({
  item,
  index,
  view,
  onDownload,
  onDelete,
  onRetry,
  onPreview,
  labels,
}: {
  item: MediaResult;
  index: number;
  view: "grid" | "list";
  onDownload?: (item: MediaResult) => void;
  onDelete?: (item: MediaResult) => void;
  onRetry?: (item: MediaResult) => void;
  onPreview?: (item: MediaResult) => void;
  labels: Required<MediaGalleryLabels>;
}) {
  const status = item.status ?? "completed";
  const kind = item.kind ?? "image";
  const isProcessing = status === "pending" || status === "processing";
  // Which source did not load: a new url gets its own try.
  const [brokenUrl, setBrokenUrl] = useState<string>();
  const isExpired = useMemo(() => {
    if (!item.url || item.url.startsWith("data:") || item.url.startsWith("blob:")) return false;
    return isUrlExpired(item.url);
  }, [item.url]);
  const failure =
    status === "failed" ? labels.failed
    : !isProcessing && (isExpired || brokenUrl === item.url) ? labels.expired
    : undefined;
  const isDone = status === "completed" && !failure;
  // Audio/video have their own transport controls, so a click-to-preview
  // overlay only makes sense for images.
  const canPreview = Boolean(onPreview) && isDone && kind === "image";
  const modelShort = item.model?.split("/").pop();

  const text = (
    <>
      {item.prompt !== undefined && (
        <div className="line-clamp-2 break-words text-ui">{item.prompt}</div>
      )}
      {(modelShort || item.meta) && (
        // Each part carries the dot before it, hung in its padding; the row is pulled left by as much, so a
        // part that starts a line has its dot cut off. No line ends or begins with one.
        <div className="mt-1 overflow-hidden text-2xs text-muted-foreground">
          <div className="-ml-3 flex min-w-0 flex-wrap items-center">
            {modelShort && <span className="relative min-w-0 truncate pl-3" title={item.model}>{dot}{modelShort}</span>}
            {item.meta && <span className="relative min-w-0 pl-3">{dot}{item.meta}</span>}
          </div>
        </div>
      )}
    </>
  );
  const caption = (
    <div className={view === "list" ? "min-w-0 flex-1" : "p-3"}>
      {text}
      {/* the 64px thumbnail only has room for the mark */}
      {view === "list" && failure && (
        // Retry sits with the words, so a narrow row keeps its width for them.
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="m-0 min-w-0 break-words text-2xs text-error">{item.error ? `${failure}: ${item.error}` : failure}</p>
          {onRetry && (
            <TextAction onClick={() => onRetry(item)} className="-mx-2 text-foreground">{labels.retry}</TextAction>
          )}
        </div>
      )}
    </div>
  );

  const buttons = (onDark: boolean) => (
    <>
      {onDownload && isDone && (
        <IconAction
          label={labels.download}
          size="md"
          tone={onDark ? "onDark" : "default"}
          onClick={(e) => {
            e.stopPropagation();
            onDownload(item);
          }}
        >
          <Download />
        </IconAction>
      )}
      {onDelete && (
        <IconAction
          label={labels.delete}
          size="md"
          tone={onDark ? "onDark" : "danger"}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(item);
          }}
        >
          <Trash2 />
        </IconAction>
      )}
    </>
  );

  const retry = failure && onRetry && (
    <Button type="button" variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onRetry(item); }}>
      {labels.retry}
    </Button>
  );
  const hasButtons = Boolean((onDownload && isDone) || onDelete);

  // In the grid the actions sit on the picture, on their own dark chip so they read over any photo. A pointer
  // that can hover brings them in; on touch they are simply there.
  const actions = (hasButtons || retry) &&
    (view === "grid" ? (
      <div className="absolute right-2 top-2 flex gap-1 rounded-full bg-black/55 p-0.5 transition-opacity duration-(--dur-fast) group-hover:opacity-100 focus-within:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-within:opacity-100 motion-reduce:transition-none">
        {buttons(true)}
      </div>
    ) : (
      <div className="flex shrink-0 items-center gap-1">{buttons(false)}</div>
    ));

  // Audio has no visual thumbnail — always render as a full-width player row
  // (a 16×16 thumbnail box would squish the AudioPlayer), in both grid and list.
  if (kind === "audio") {
    return (
      <div className="card space-y-2 p-3">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">{text}</div>
          {hasButtons && <div className="flex shrink-0 items-center gap-1">{buttons(false)}</div>}
        </div>
        {isProcessing ? (
          <StateMessage status="loading" size="line" title={status === "pending" ? labels.starting : labels.processing} />
        ) : failure ? (
          <StateMessage status="error" size="line" title={item.error ? `${failure}: ${item.error}` : failure} action={retry || undefined} />
        ) : (
          <AudioPlayer src={item.url} className="w-full" />
        )}
      </div>
    );
  }

  if (view === "list") {
    return (
      <div className="card flex items-center gap-3 p-3">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
          <MediaBody key={item.url} item={item} labels={labels} failure={failure} onBroken={() => setBrokenUrl(item.url)} small />
        </div>
        {caption}
        {actions}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "card group animate-enter overflow-hidden",
        canPreview && "cursor-pointer",
      )}
      style={{ animationDelay: `${Math.min(index, 10) * 50}ms` }}
      onClick={() => canPreview && onPreview?.(item)}
    >
      {/* audio is handled above; image/video use a square media area */}
      <div className="@container relative aspect-square">
        <MediaBody
          key={item.url}
          item={item}
          labels={labels}
          failure={failure}
          onBroken={() => setBrokenUrl(item.url)}
          actions={(retry || onDelete) && (
            <>
              {retry}
              {onDelete && buttons(false)}
            </>
          )}
        />
        {/* the keyboard's way to what a click on the card does */}
        {canPreview && (
          <button
            type="button"
            aria-label={labels.preview}
            className="absolute inset-0 cursor-pointer focus-ring-inset"
            onClick={(e) => {
              e.stopPropagation();
              onPreview?.(item);
            }}
          />
        )}
        {!isProcessing && !failure && actions}
      </div>
      {caption}
    </div>
  );
}

/**
 * A unified grid/list of generated media results (image · video · audio) with
 * status, progress, expiry handling, and download/delete/preview controls.
 * Shared across generation pages so every modality renders results identically.
 */
export function MediaGallery({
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
  className,
}: MediaGalleryProps) {
  const [internalView, setInternalView] = useState<"grid" | "list">("grid");
  const view = viewMode ?? internalView;
  const setView = onViewModeChange ?? setInternalView;
  const showToggle = Boolean(onViewModeChange) || items.length > 0;
  const l = { ...DEFAULT_LABELS, ...labels };

  // Completed images are click-to-zoom by default via the SAME lightbox that
  // `ContentImage` uses (zoom / rotate / download / keyboard). A host `onPreview`
  // overrides this to run its own behaviour instead.
  const [lightbox, setLightbox] = useState<MediaResult | null>(null);
  const handlePreview = (item: MediaResult) => {
    if (onPreview) onPreview(item);
    else setLightbox(item);
  };

  return (
    <div className={className}>
      <ImageLightbox
        src={lightbox?.url}
        alt={typeof lightbox?.prompt === "string" ? lightbox.prompt : ""}
        isOpen={lightbox !== null}
        onClose={() => setLightbox(null)}
      />
      {(title || showToggle) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title ? <h2 className="m-0 min-w-0 text-base font-semibold">{title}</h2> : <span />}
          {showToggle && (
            <div className="flex shrink-0 gap-1">
              <IconAction label={l.gridView} size="md" onClick={() => setView("grid")} aria-pressed={view === "grid"} className={view === "grid" ? "bg-selected text-foreground" : undefined}>
                <Grid />
              </IconAction>
              <IconAction label={l.listView} size="md" onClick={() => setView("list")} aria-pressed={view === "list"} className={view === "list" ? "bg-selected text-foreground" : undefined}>
                <ListIcon />
              </IconAction>
            </div>
          )}
        </div>
      )}

      {items.length === 0
        ? empty ?? null
        : view === "grid"
          ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((item, i) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  index={i}
                  view="grid"
                  onDownload={onDownload}
                  onDelete={onDelete}
                  onRetry={onRetry}
                  onPreview={handlePreview}
                  labels={l}
                />
              ))}
            </div>
          )
          : (
            <div className="space-y-2">
              {items.map((item, i) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  index={i}
                  view="list"
                  onDownload={onDownload}
                  onDelete={onDelete}
                  onRetry={onRetry}
                  onPreview={handlePreview}
                  labels={l}
                />
              ))}
            </div>
          )}
    </div>
  );
}

export default MediaGallery;
