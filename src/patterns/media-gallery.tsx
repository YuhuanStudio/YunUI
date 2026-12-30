"use client";

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AlertCircle,
  Download,
  Grid,
  Heart,
  List as ListIcon,
  Trash2,
} from "lucide-react";
import { cn } from "../lib/cn";
import { formatDate } from "../lib/format-date";
import { sameNode } from "../lib/unchanged";
import { Button } from "../primitives/button";
import { Checkbox } from "../primitives/checkbox";
import { CopyButton } from "../primitives/copy-button";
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
  /** Source URL of the finished media (may be a signed URL that can expire). With `loadSrc` it may be "". */
  url: string;
  /**
   * How to render the media. Defaults to `"image"`. `"text"` is a written result (a transcript, a reading): a row
   * across the gallery with `prompt` as its title, the first lines of `text`, and copy. Its `url` is "".
   */
  kind?: "image" | "video" | "audio" | "text";
  /** The written result of a `"text"` item: its first lines are shown, all of it is copied. */
  text?: string;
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
  /** Whether the host has it as a favourite (with `onToggleFavorite`). */
  favorite?: boolean;
  /** When it was made, for `groupByDate`. */
  date?: Date | string | number;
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
  favorite?: string;
  unfavorite?: string;
  /** The copy button of a text item. */
  copy?: string;
  copied?: string;
  copyFailed?: string;
  /** Name of a picture's checkbox. */
  select?: string;
  selected?: (count: number) => string;
  clearSelection?: string;
  /** Headings of `groupByDate`; `date` writes every other day (default "Jan 5, 2026"). */
  today?: string;
  yesterday?: string;
  undated?: string;
  date?: (date: Date) => string;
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
  /** Make completed items clickable (e.g. open a lightbox). A `"text"` item is clickable only with this. */
  onPreview?: (item: MediaResult) => void;
  /** The host's own buttons for a picture, beside download and delete. They stand on the dark in the grid: `<IconAction tone="onDark" size="md">`. */
  itemActions?: (item: MediaResult, view: "grid" | "list") => ReactNode;
  /** Show a favourite button per completed item; the host flips `item.favorite`. */
  onToggleFavorite?: (item: MediaResult) => void;
  /** The text item that is open now: it carries the short line at its left. */
  activeId?: string | null;
  /** Ids of the selected items (controlled). Giving this, `defaultSelectedIds` or `onSelectionChange` turns selecting on. */
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectionChange?: (ids: string[]) => void;
  /** The host's buttons for the selection ("Delete", "Download"), in the header while something is selected. */
  selectionActions?: (ids: string[]) => ReactNode;
  /**
   * The address of an item, asked for only when its tile nears the view (and by the viewer for the pictures it
   * shows). Its room is held meanwhile. Pictures with a plain `url` are fetched by the browser as they near it.
   */
  loadSrc?: (item: MediaResult) => string | Promise<string>;
  /** `false` takes the grid and list switch away. @defaultValue true */
  viewToggle?: boolean;
  /** Headings by the day of `item.date`, in the order the items come. */
  groupByDate?: boolean;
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
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  retry: "Retry",
  favorite: "Add to favorites",
  unfavorite: "Remove from favorites",
  select: "Select",
  selected: (count) => `${count} selected`,
  clearSelection: "Clear",
  today: "Today",
  yesterday: "Yesterday",
  undated: "Undated",
  date: (date) => formatDate(date),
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

/** The item with the address `loadSrc` gives for it, asked once its tile is near; "failed" when it refuses. */
function useLateSrc(item: MediaResult, loadSrc: MediaGalleryProps["loadSrc"]) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [answer, setAnswer] = useState<{ id: string; url?: string }>();
  const wanted = !!loadSrc && (item.status ?? "completed") === "completed";
  // the host's function may be new on each render: the one of the moment is asked
  const latest = useRef({ item, loadSrc });
  useLayoutEffect(() => { latest.current = { item, loadSrc }; });
  useEffect(() => {
    if (!wanted || !node) return;
    let live = true;
    const load = () => {
      const { item: now, loadSrc: ask } = latest.current;
      Promise.resolve()
        .then(() => ask!(now))
        .then((url) => live && setAnswer({ id: now.id, url }), () => live && setAnswer({ id: now.id }));
    };
    if (typeof IntersectionObserver === "undefined") {
      load();
      return () => { live = false; };
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      load();
    }, { rootMargin: "200px" });
    observer.observe(node);
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [wanted, node, item.id, item.url]);
  const mine = answer?.id === item.id ? answer : undefined;
  return { hold: setNode, url: wanted ? mine?.url : item.url, refused: wanted && !!mine && mine.url === undefined };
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
          status="empty"
          role="alert"
          size="panel"
          title={(
            <span className="flex flex-col items-center gap-2">
              <AlertCircle size={16} aria-hidden className="text-error @max-[11rem]:hidden" />
              <span className="@max-[11rem]:hidden">{failure}</span>
              <span className="hidden @max-[11rem]:inline">{short}</span>
            </span>
          )}
          description={item.error && <span className="line-clamp-2 break-words @max-[11rem]:hidden">{item.error}</span>}
          action={actions}
          // a narrow tile has room for one word and the buttons, with 12px of air round them
          className="h-full w-full gap-2 p-3"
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

interface CardApi {
  download: (item: MediaResult) => void;
  remove: (item: MediaResult) => void;
  retry: (item: MediaResult) => void;
  favorite: (item: MediaResult) => void;
  preview: (item: MediaResult) => void;
  select: (id: string, range: boolean) => void;
}

interface MediaCardProps {
  item: MediaResult;
  index: number;
  view: "grid" | "list";
  api: CardApi;
  can: { download: boolean; remove: boolean; retry: boolean; favorite: boolean; preview: boolean };
  loadSrc?: MediaGalleryProps["loadSrc"];
  /** A text item is open: the gallery's `activeId`. */
  active?: boolean;
  /** The host's buttons for this item. */
  own?: ReactNode;
  /** Undefined without selecting. */
  selected?: boolean;
  /** Something is selected: every checkbox shows and a press on a picture selects. */
  selecting?: boolean;
  labels: Required<MediaGalleryLabels>;
}

// selecting one of a thousand redraws one card: `api`, `can` and `labels` stay as they are
const MediaCard = memo(function MediaCard({ item: given, index, view, api, can, active, own, selected, selecting, labels, loadSrc: ask }: MediaCardProps) {
  // words have no address to ask for
  const loadSrc = given.kind === "text" ? undefined : ask;
  const late = useLateSrc(given, loadSrc);
  const item = loadSrc ? { ...given, url: late.url ?? "" } : given;
  const waiting = !!loadSrc && !late.url && !late.refused && (given.status ?? "completed") === "completed";
  const status = item.status ?? "completed";
  const kind = item.kind ?? "image";
  const isProcessing = status === "pending" || status === "processing";
  // Which source did not load: a new url gets its own try.
  const [brokenUrl, setBrokenUrl] = useState<string>();
  const isExpired = useMemo(() => {
    // an address just asked for is not one that has run out
    if (loadSrc || !item.url || item.url.startsWith("data:") || item.url.startsWith("blob:")) return false;
    return isUrlExpired(item.url);
  }, [item.url, !!loadSrc]);
  const failure =
    status === "failed" ? labels.failed
    : !isProcessing && (isExpired || late.refused || (item.url !== "" && brokenUrl === item.url)) ? labels.expired
    : undefined;
  const isDone = status === "completed" && !failure;
  // Audio/video have their own transport controls, so a click-to-preview
  // overlay only makes sense for images.
  const canPreview = isDone && kind === "image";
  const modelShort = item.model?.split("/").pop();
  const selectable = selected !== undefined;

  const text = (
    <>
      {item.prompt !== undefined && (
        <div className="line-clamp-2 break-words text-ui">{item.prompt}</div>
      )}
      {(modelShort || item.meta) && (
        // Each part carries the dot before it, hung in its padding; the row is pulled left by as much, so a
        // part that starts a line has its dot cut off. No line ends or begins with one.
        <div className="mt-0.5 overflow-hidden text-xs text-muted-foreground">
          <div className="-ml-3 flex min-w-0 flex-wrap items-center">
            {modelShort && <span className="relative min-w-0 truncate pl-3" title={item.model}>{dot}{modelShort}</span>}
            {item.meta && <span className="relative min-w-0 pl-3">{dot}{item.meta}</span>}
          </div>
        </div>
      )}
    </>
  );

  const action = (label: string, run: (item: MediaResult) => void, icon: ReactNode, onDark: boolean, danger?: boolean) => (
    <IconAction
      label={label}
      size="md"
      tone={onDark ? "onDark" : danger ? "danger" : "default"}
      onClick={(e) => {
        e.stopPropagation();
        run(item);
      }}
    >
      {icon}
    </IconAction>
  );
  const heart = (onDark: boolean) => can.favorite && isDone && (
    <IconAction
      label={item.favorite ? labels.unfavorite : labels.favorite}
      aria-pressed={!!item.favorite}
      size="md"
      tone={onDark ? "onDark" : "default"}
      className={item.favorite ? "[&_svg]:fill-current" : undefined}
      onClick={(e) => {
        e.stopPropagation();
        api.favorite(item);
      }}
    >
      <Heart />
    </IconAction>
  );
  const remove = (onDark: boolean) => can.remove && action(labels.delete, api.remove, <Trash2 />, onDark, true);
  const buttons = (onDark: boolean) => (
    <>
      {own}
      {can.download && isDone && action(labels.download, api.download, <Download />, onDark)}
      {remove(onDark)}
    </>
  );

  const retry = failure && can.retry && (
    <Button type="button" variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); api.retry(item); }}>
      {labels.retry}
    </Button>
  );
  const hasButtons = Boolean(own != null || (can.download && isDone) || can.remove || (can.favorite && isDone));

  // the box keeps its own `onClick`: the press is read around it, where Shift can be seen
  const box = selectable && (
    <span className="flex" onClick={(e) => { e.stopPropagation(); api.select(item.id, e.shiftKey); }}>
      {/* design-ok: black and white on a picture, not on the theme. One mark, the box: on a picture it has a white rim between two dark hairlines, to be read on any of them, and the picture inside until ticked */}
      <Checkbox aria-label={`${labels.select}: ${typeof item.prompt === "string" ? item.prompt : index + 1}`} checked={selected} className={view === "grid" && item.kind !== "audio" ? cn("border-white! shadow-[0_0_0_1px_rgb(0_0_0/0.28),inset_0_0_0_1px_rgb(0_0_0/0.12)]!", !selected && "bg-black/15!") : undefined} />
    </span>
  );

  const caption = (
    <div className={view === "list" ? "min-w-0 flex-1" : "px-1 pt-2"}>
      {text}
      {/* the thumbnail of the list only has room for the mark */}
      {view === "list" && failure && (
        // Retry sits with the words, so a narrow row keeps its width for them.
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="m-0 min-w-0 break-words text-xs text-error">{item.error ? `${failure}: ${item.error}` : failure}</p>
          {can.retry && (
            <TextAction onClick={() => api.retry(item)} className="-mx-2 text-foreground">{labels.retry}</TextAction>
          )}
        </div>
      )}
    </div>
  );

  // In the grid the actions sit on the picture, on their own dark chip so they read over any photo. A pointer
  // that can hover brings them in; on touch they are simply there.
  const reveal = "transition-opacity duration-(--dur-fast) motion-reduce:transition-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-within:opacity-100 [@media(hover:hover)]:has-[[aria-expanded=true]]:opacity-100";

  if (kind === "text") {
    const press = selecting && selectable ? (range: boolean) => api.select(item.id, range) : can.preview && isDone ? () => api.preview(item) : undefined;
    const words = (
      <>
        {item.prompt !== undefined && <span className="line-clamp-1 break-words text-ui font-medium text-foreground">{item.prompt}</span>}
        {isDone && item.text && <span className="mt-0.5 line-clamp-2 whitespace-pre-line break-words text-xs text-muted-foreground">{item.text}</span>}
      </>
    );
    return (
      // the line at the left marks the open one, so both ends keep its room
      <div data-yunui="media-item" data-active={active || undefined} data-selected={selected || undefined} className="relative col-span-full flex min-w-0 items-start gap-2 rounded-xl px-(--row-x) py-2 transition-colors duration-(--dur-fast) hover:bg-hover">
        {active && <span aria-hidden className="nav-state-indicator rtl:left-auto! rtl:right-(--line-x)!" data-active="true" />}
        {box && <span className="flex h-5 items-center">{box}</span>}
        <div className="min-w-0 flex-1">
          {press ? (
            <button type="button" aria-current={active || undefined} className="block min-h-7 w-full rounded-md text-start focus-ring-inset" onClick={(e) => press(e.shiftKey)}>{words}</button>
          ) : (
            <div aria-current={active || undefined}>{words}</div>
          )}
          {isProcessing && <StateMessage status="loading" size="line" title={status === "pending" ? labels.starting : labels.processing} className="justify-start px-0 text-start" />}
          {failure && <StateMessage status="error" size="line" title={item.error ? `${failure}: ${item.error}` : failure} action={retry || undefined} className="justify-start px-0 text-start" />}
          {(modelShort || item.meta) && <div className="mt-0.5 flex min-w-0 flex-wrap gap-x-2 text-2xs text-muted-foreground">
            {modelShort && <span className="min-w-0 truncate" title={item.model}>{modelShort}</span>}
            {item.meta && <span className="min-w-0">{item.meta}</span>}
          </div>}
        </div>
        <div className="-my-0.5 flex shrink-0 items-center gap-1">
          {heart(false)}
          {isDone && item.text && <CopyButton iconOnly size="md" value={item.text} labels={{ copy: labels.copy, copied: labels.copied, failed: labels.copyFailed }} />}
          {buttons(false)}
        </div>
      </div>
    );
  }

  // Audio has no visual thumbnail — always render as a full-width player row
  // (a small thumbnail box would squish the AudioPlayer), in both grid and list.
  if (kind === "audio") {
    return (
      <div ref={late.hold} data-yunui="media-item" data-selected={selected || undefined} className={view === "list" ? "space-y-2 rounded-xl p-2" : "group flex min-w-0 flex-col gap-2 self-start rounded-2xl border border-border bg-card p-3"}>
        {view === "list" ? (
          <div className="flex items-start gap-3">
            {box && <span className="flex h-5 items-center">{box}</span>}
            <div className="min-w-0 flex-1">{text}</div>
            {hasButtons && <div className="-my-1 flex shrink-0 items-center gap-1">{heart(false)}{buttons(false)}</div>}
          </div>
        ) : (
          // a tile is narrow: the words have its whole width, and what can be done stands under the player
          <div className="min-w-0">{text}</div>
        )}
        {isProcessing ? (
          <StateMessage status="loading" size="line" title={status === "pending" ? labels.starting : labels.processing} />
        ) : failure ? (
          <StateMessage status="error" size="line" title={item.error ? `${failure}: ${item.error}` : failure} action={retry || undefined} />
        ) : (
          waiting ? <div data-yunui="media-waiting" className="skeleton h-9 rounded-full" /> : <AudioPlayer src={item.url} className={view === "list" ? "w-full" : "w-full border-0 bg-transparent p-0"} />
        )}
        {view === "grid" && (box || hasButtons) && (
          <div className="-mb-1 flex min-h-7 items-center gap-1">
            {/* as on a picture: the box comes with the pointer, and stays once something is chosen */}
            {box && <span className={cn("flex", !selecting && reveal)}>{box}</span>}
            <span className="ml-auto flex items-center gap-1">{heart(false)}{buttons(false)}</span>
          </div>
        )}
      </div>
    );
  }

  const body = (small?: boolean) => waiting ? <div data-yunui="media-waiting" className="skeleton absolute inset-0" /> : (
    <MediaBody
      key={item.url}
      item={item}
      labels={labels}
      failure={failure}
      small={small}
      onBroken={() => setBrokenUrl(item.url)}
      actions={!small && (retry || can.remove) ? <>{retry}{remove(false)}</> : undefined}
    />
  );
  // the keyboard's way to what a press on the picture does; while selecting, it selects
  const press = (canPreview || (selecting && selectable)) && (
    <button
      type="button"
      aria-label={selecting ? undefined : labels.preview}
      aria-hidden={selecting || undefined}
      tabIndex={selecting ? -1 : 0}
      className="absolute inset-0 cursor-pointer rounded-[inherit] focus-ring-inset"
      onClick={(e) => (selecting ? api.select(item.id, e.shiftKey) : api.preview(item))}
    />
  );

  if (view === "list") {
    return (
      <div ref={late.hold} data-yunui="media-item" data-selected={selected || undefined} className="flex items-center gap-3 rounded-xl p-2 transition-colors duration-(--dur-fast) hover:bg-hover">
        {box}
        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
          {body(true)}
          {press}
        </div>
        {caption}
        {hasButtons && <div className="flex shrink-0 items-center gap-1">{heart(false)}{!isProcessing && buttons(false)}{isProcessing && remove(false)}</div>}
      </div>
    );
  }

  const chip = "absolute flex gap-1 rounded-full bg-black/55 p-0.5";
  // a video's own controls run along the bottom: its heart goes with the other buttons
  const heartApart = kind !== "video";
  const bar = !isProcessing && !failure && (own != null || (can.download && isDone) || can.remove || (!heartApart && can.favorite));

  return (
    <div
      ref={late.hold}
      data-yunui="media-item"
      data-selected={selected || undefined}
      className="group min-w-0 animate-enter"
      style={{ animationDelay: `${Math.min(index, 10) * 50}ms` }}
    >
      {/* the picture is the tile: its own corners, no card around it */}
      <div className="@container relative aspect-square overflow-hidden rounded-2xl bg-muted [content-visibility:auto]">
        {body()}
        {press}
        {box && (
          <span className={cn("absolute left-2 top-2 flex", !selecting && reveal)}>{box}</span>
        )}
        {bar && <div className={cn(chip, "right-2 top-2", reveal)}>{!heartApart && heart(true)}{buttons(true)}</div>}
        {heartApart && can.favorite && isDone && <div className={cn(chip, "bottom-2 right-2", !item.favorite && reveal)}>{heart(true)}</div>}
      </div>
      {caption}
    </div>
  );
}, (before, after) => (Object.keys(after) as (keyof MediaCardProps)[]).every((key) => (key === "own" ? sameNode(before.own, after.own) : Object.is(before[key], after[key]))));

/** The day of an item, for a heading. */
function dayOf(date: MediaResult["date"], labels: Required<MediaGalleryLabels>): string {
  const at = date == null ? null : new Date(date);
  if (!at || Number.isNaN(at.getTime())) return labels.undated;
  const day = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const now = new Date();
  if (day(at) === day(now)) return labels.today;
  if (day(at) === day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return labels.yesterday;
  return labels.date(at);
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
  itemActions,
  onToggleFavorite,
  activeId,
  selectedIds,
  defaultSelectedIds,
  onSelectionChange,
  selectionActions,
  groupByDate,
  loadSrc,
  viewToggle = true,
  title,
  empty,
  labels,
  className,
}: MediaGalleryProps) {
  const [internalView, setInternalView] = useState<"grid" | "list">("grid");
  const view = viewMode ?? internalView;
  const setView = onViewModeChange ?? setInternalView;
  const showToggle = viewToggle && (Boolean(onViewModeChange) || items.length > 0);
  const l = { ...DEFAULT_LABELS, ...labels };
  // The cards read only the words that are strings: one object for them while those stay the same, so no card is
  // redrawn for a new `labels={{…}}`. The functions are called here, with this render's `l`.
  const words = useRef<Required<MediaGalleryLabels>>(null);
  if (!words.current || (Object.keys(l) as (keyof MediaGalleryLabels)[]).some((key) => typeof l[key] === "string" && words.current![key] !== l[key])) words.current = l;
  const cardWords = words.current;

  const selectable = selectedIds !== undefined || defaultSelectedIds !== undefined || onSelectionChange !== undefined;
  const [ownSelected, setOwnSelected] = useState<readonly string[]>(defaultSelectedIds ?? []);
  // a host that takes the selection props away leaves selecting altogether
  const chosen = useMemo(() => (selectable ? selectedIds ?? ownSelected : []), [selectable, selectedIds, ownSelected]);
  if (!selectable && ownSelected.length) setOwnSelected([]);
  const chosenSet = useMemo(() => new Set(chosen), [chosen]);
  const select = (next: string[]) => {
    setOwnSelected(next);
    onSelectionChange?.(next);
  };

  // Completed images are click-to-zoom by default via the SAME lightbox that
  // `ContentImage` uses (zoom / rotate / download / keyboard). A host `onPreview`
  // overrides this to run its own behaviour instead.
  const [lightbox, setLightbox] = useState<MediaResult | null>(null);

  // the cards hold one object for the life of the gallery and read the host's latest handlers through it
  const anchor = useRef<string>(null);
  const live = useRef({ items, chosen, select, onDownload, onDelete, onRetry, onPreview, onToggleFavorite });
  useLayoutEffect(() => { live.current = { items, chosen, select, onDownload, onDelete, onRetry, onPreview, onToggleFavorite }; });
  const [api] = useState<CardApi>(() => ({
    download: (item) => live.current.onDownload?.(item),
    remove: (item) => live.current.onDelete?.(item),
    retry: (item) => live.current.onRetry?.(item),
    favorite: (item) => live.current.onToggleFavorite?.(item),
    preview: (item) => (live.current.onPreview ? live.current.onPreview(item) : setLightbox(item)),
    select: (id, range) => {
      const { items: all, chosen: now, select: emit } = live.current;
      const next = new Set(now);
      const from = range && anchor.current ? all.findIndex((item) => item.id === anchor.current) : -1;
      const to = all.findIndex((item) => item.id === id);
      // Shift takes everything from the last one pressed to this one
      if (from >= 0 && to >= 0) for (const item of all.slice(Math.min(from, to), Math.max(from, to) + 1)) next.add(item.id);
      else if (next.has(id)) next.delete(id);
      else next.add(id);
      anchor.current = id;
      emit([...next]);
    },
  }));
  const can = useMemo(
    () => ({ download: !!onDownload, remove: !!onDelete, retry: !!onRetry, favorite: !!onToggleFavorite, preview: !!onPreview }),
    [!!onDownload, !!onDelete, !!onRetry, !!onToggleFavorite, !!onPreview],
  );
  // "Today" is the reader's day: the headings are written once the page is in the browser
  const [inBrowser, setInBrowser] = useState(false);
  useEffect(() => setInBrowser(true), []);
  const groups: [string, { item: MediaResult; index: number }[]][] = [];
  {
    const byDay = new Map<string, { item: MediaResult; index: number }[]>();
    items.forEach((item, index) => {
      const key = groupByDate && inBrowser ? dayOf(item.date, l) : "";
      let rows = byDay.get(key);
      if (!rows) {
        byDay.set(key, (rows = []));
        groups.push([key, rows]);
      }
      rows.push({ item, index });
    });
  }

  return (
    <div className={className}>
      <ImageLightbox
        {...(loadSrc && lightbox ? { items: [{ src: lightbox.url, alt: typeof lightbox.prompt === "string" ? lightbox.prompt : "" }], loadSrc: () => loadSrc(lightbox) } : { src: lightbox?.url })}
        alt={typeof lightbox?.prompt === "string" ? lightbox.prompt : ""}
        isOpen={lightbox !== null}
        onClose={() => setLightbox(null)}
      />
      {(title || showToggle || chosen.length > 0) && (
        <div className="mb-3 flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-2">
          {title ? <h2 className="m-0 min-w-0 text-base font-semibold">{title}</h2> : <span />}
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-2">
            {selectable && chosen.length > 0 && (
              <div data-yunui="media-selection" className="flex items-center gap-1">
                <span role="status" className="text-xs tabular-nums text-muted-foreground">{l.selected(chosen.length)}</span>
                <TextAction onClick={() => select([])}>{l.clearSelection}</TextAction>
                {selectionActions?.([...chosen])}
              </div>
            )}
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
        </div>
      )}

      {items.length === 0
        ? empty ?? null
        : groups.map(([day, rows]) => (
          <section key={day} aria-label={day || undefined} className="[&+&]:mt-5">
            {day && <h3 className="m-0 mb-2 px-1 text-xs font-medium text-muted-foreground">{day}</h3>}
            <div className={view === "grid" ? "grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 lg:grid-cols-4" : "-mx-2 flex flex-col gap-0.5"}>
              {rows.map(({ item, index }) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  index={index}
                  view={view}
                  api={api}
                  can={can}
                  own={itemActions?.(item, view)}
                  active={activeId === item.id}
                  selected={selectable ? chosenSet.has(item.id) : undefined}
                  selecting={chosen.length > 0}
                  labels={cardWords}
                  loadSrc={loadSrc}
                />
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}

export default MediaGallery;
