"use client";
import { AudioPlayer } from './chunk-253LOPQS.js';
import { ImageLightbox } from './chunk-I4MGPLKS.js';
import { formatDate } from './chunk-Q2JSJOCC.js';
import { Checkbox } from './chunk-6FXE6NDB.js';
import { Progress } from './chunk-JDBTHD5J.js';
import { CopyButton } from './chunk-TS22IFHV.js';
import { StateMessage } from './chunk-TUUM3HXP.js';
import { Button } from './chunk-QX4XVR5A.js';
import { sameNode } from './chunk-SPWF3RB2.js';
import { Spinner } from './chunk-VPG4NJSG.js';
import { TextAction, IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { memo, useState, useMemo, useRef, useLayoutEffect, useEffect } from 'react';
import { Heart, Trash2, Download, AlertCircle, Grid, List } from 'lucide-react';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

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
  date: (date) => formatDate(date)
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
function useLateSrc(item, loadSrc) {
  const [node, setNode] = useState(null);
  const [answer, setAnswer] = useState();
  const wanted = !!loadSrc && (item.status ?? "completed") === "completed";
  const latest = useRef({ item, loadSrc });
  useLayoutEffect(() => {
    latest.current = { item, loadSrc };
  });
  useEffect(() => {
    if (!wanted || !node) return;
    let live = true;
    const load = () => {
      const { item: now, loadSrc: ask } = latest.current;
      Promise.resolve().then(() => ask(now)).then((url) => live && setAnswer({ id: now.id, url }), () => live && setAnswer({ id: now.id }));
    };
    if (typeof IntersectionObserver === "undefined") {
      load();
      return () => {
        live = false;
      };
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
  const mine = answer?.id === item.id ? answer : void 0;
  return { hold: setNode, url: wanted ? mine?.url : item.url, refused: wanted && !!mine && mine.url === void 0 };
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
          status: "empty",
          role: "alert",
          size: "panel",
          title: /* @__PURE__ */ jsxs("span", { className: "flex flex-col items-center gap-2", children: [
            /* @__PURE__ */ jsx(AlertCircle, { size: 16, "aria-hidden": true, className: "text-error @max-[11rem]:hidden" }),
            /* @__PURE__ */ jsx("span", { className: "@max-[11rem]:hidden", children: failure }),
            /* @__PURE__ */ jsx("span", { className: "hidden @max-[11rem]:inline", children: short })
          ] }),
          description: item.error && /* @__PURE__ */ jsx("span", { className: "line-clamp-2 break-words @max-[11rem]:hidden", children: item.error }),
          action: actions,
          className: "h-full w-full gap-2 p-3"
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
var MediaCard = /* @__PURE__ */ memo(function MediaCard2({ item: given, index, view, api, can, active, own, selected, selecting, labels, loadSrc: ask }) {
  const loadSrc = given.kind === "text" ? void 0 : ask;
  const late = useLateSrc(given, loadSrc);
  const item = loadSrc ? { ...given, url: late.url ?? "" } : given;
  const waiting = !!loadSrc && !late.url && !late.refused && (given.status ?? "completed") === "completed";
  const status = item.status ?? "completed";
  const kind = item.kind ?? "image";
  const isProcessing = status === "pending" || status === "processing";
  const [brokenUrl, setBrokenUrl] = useState();
  const isExpired = useMemo(() => {
    if (loadSrc || !item.url || item.url.startsWith("data:") || item.url.startsWith("blob:")) return false;
    return isUrlExpired(item.url);
  }, [item.url, !!loadSrc]);
  const failure = status === "failed" ? labels.failed : !isProcessing && (isExpired || late.refused || item.url !== "" && brokenUrl === item.url) ? labels.expired : void 0;
  const isDone = status === "completed" && !failure;
  const canPreview = isDone && kind === "image";
  const modelShort = item.model?.split("/").pop();
  const selectable = selected !== void 0;
  const text = /* @__PURE__ */ jsxs(Fragment, { children: [
    item.prompt !== void 0 && /* @__PURE__ */ jsx("div", { className: "line-clamp-2 break-words text-ui", children: item.prompt }),
    (modelShort || item.meta) && // Each part carries the dot before it, hung in its padding; the row is pulled left by as much, so a
    // part that starts a line has its dot cut off. No line ends or begins with one.
    /* @__PURE__ */ jsx("div", { className: "mt-0.5 overflow-hidden text-xs text-muted-foreground", children: /* @__PURE__ */ jsxs("div", { className: "-ml-3 flex min-w-0 flex-wrap items-center", children: [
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
  const action = (label, run, icon, onDark, danger) => /* @__PURE__ */ jsx(
    IconAction,
    {
      label,
      size: "md",
      tone: onDark ? "onDark" : danger ? "danger" : "default",
      onClick: (e) => {
        e.stopPropagation();
        run(item);
      },
      children: icon
    }
  );
  const heart = (onDark) => can.favorite && isDone && /* @__PURE__ */ jsx(
    IconAction,
    {
      label: item.favorite ? labels.unfavorite : labels.favorite,
      "aria-pressed": !!item.favorite,
      size: "md",
      tone: onDark ? "onDark" : "default",
      className: item.favorite ? "[&_svg]:fill-current" : void 0,
      onClick: (e) => {
        e.stopPropagation();
        api.favorite(item);
      },
      children: /* @__PURE__ */ jsx(Heart, {})
    }
  );
  const remove = (onDark) => can.remove && action(labels.delete, api.remove, /* @__PURE__ */ jsx(Trash2, {}), onDark, true);
  const buttons = (onDark) => /* @__PURE__ */ jsxs(Fragment, { children: [
    own,
    can.download && isDone && action(labels.download, api.download, /* @__PURE__ */ jsx(Download, {}), onDark),
    remove(onDark)
  ] });
  const retry = failure && can.retry && /* @__PURE__ */ jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: (e) => {
    e.stopPropagation();
    api.retry(item);
  }, children: labels.retry });
  const hasButtons = Boolean(own != null || can.download && isDone || can.remove || can.favorite && isDone);
  const box = selectable && /* @__PURE__ */ jsx("span", { className: "flex", onClick: (e) => {
    e.stopPropagation();
    api.select(item.id, e.shiftKey);
  }, children: /* @__PURE__ */ jsx(Checkbox, { "aria-label": `${labels.select}: ${typeof item.prompt === "string" ? item.prompt : index + 1}`, checked: selected, className: view === "grid" && item.kind !== "audio" ? cn("border-white! shadow-[0_0_0_1px_rgb(0_0_0/0.28),inset_0_0_0_1px_rgb(0_0_0/0.12)]!", !selected && "bg-black/15!") : void 0 }) });
  const caption = /* @__PURE__ */ jsxs("div", { className: view === "list" ? "min-w-0 flex-1" : "px-1 pt-2", children: [
    text,
    view === "list" && failure && // Retry sits with the words, so a narrow row keeps its width for them.
    /* @__PURE__ */ jsxs("div", { className: "mt-1 flex flex-wrap items-center gap-x-2 gap-y-1", children: [
      /* @__PURE__ */ jsx("p", { className: "m-0 min-w-0 break-words text-xs text-error", children: item.error ? `${failure}: ${item.error}` : failure }),
      can.retry && /* @__PURE__ */ jsx(TextAction, { onClick: () => api.retry(item), className: "-mx-2 text-foreground", children: labels.retry })
    ] })
  ] });
  const reveal = "transition-opacity duration-(--dur-fast) motion-reduce:transition-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-within:opacity-100 [@media(hover:hover)]:has-[[aria-expanded=true]]:opacity-100";
  if (kind === "text") {
    const press2 = selecting && selectable ? (range) => api.select(item.id, range) : can.preview && isDone ? () => api.preview(item) : void 0;
    const words = /* @__PURE__ */ jsxs(Fragment, { children: [
      item.prompt !== void 0 && /* @__PURE__ */ jsx("span", { className: "line-clamp-1 break-words text-ui font-medium text-foreground", children: item.prompt }),
      isDone && item.text && /* @__PURE__ */ jsx("span", { className: "mt-0.5 line-clamp-2 whitespace-pre-line break-words text-xs text-muted-foreground", children: item.text })
    ] });
    return (
      // the line at the left marks the open one, so both ends keep its room
      /* @__PURE__ */ jsxs("div", { "data-yunui": "media-item", "data-active": active || void 0, "data-selected": selected || void 0, className: "relative col-span-full flex min-w-0 items-start gap-2 rounded-xl px-(--row-x) py-2 transition-colors duration-(--dur-fast) hover:bg-hover", children: [
        active && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "nav-state-indicator rtl:left-auto! rtl:right-(--line-x)!", "data-active": "true" }),
        box && /* @__PURE__ */ jsx("span", { className: "flex h-5 items-center", children: box }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
          press2 ? /* @__PURE__ */ jsx("button", { type: "button", "aria-current": active || void 0, className: "block min-h-7 w-full rounded-md text-start focus-ring-inset", onClick: (e) => press2(e.shiftKey), children: words }) : /* @__PURE__ */ jsx("div", { "aria-current": active || void 0, children: words }),
          isProcessing && /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "line", title: status === "pending" ? labels.starting : labels.processing, className: "justify-start px-0 text-start" }),
          failure && /* @__PURE__ */ jsx(StateMessage, { status: "error", size: "line", title: item.error ? `${failure}: ${item.error}` : failure, action: retry || void 0, className: "justify-start px-0 text-start" }),
          (modelShort || item.meta) && /* @__PURE__ */ jsxs("div", { className: "mt-0.5 flex min-w-0 flex-wrap gap-x-2 text-2xs text-muted-foreground", children: [
            modelShort && /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", title: item.model, children: modelShort }),
            item.meta && /* @__PURE__ */ jsx("span", { className: "min-w-0", children: item.meta })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "-my-0.5 flex shrink-0 items-center gap-1", children: [
          heart(false),
          isDone && item.text && /* @__PURE__ */ jsx(CopyButton, { iconOnly: true, size: "md", value: item.text, labels: { copy: labels.copy, copied: labels.copied, failed: labels.copyFailed } }),
          buttons(false)
        ] })
      ] })
    );
  }
  if (kind === "audio") {
    return /* @__PURE__ */ jsxs("div", { ref: late.hold, "data-yunui": "media-item", "data-selected": selected || void 0, className: view === "list" ? "space-y-2 rounded-xl p-2" : "group flex min-w-0 flex-col gap-2 self-start rounded-2xl border border-border bg-card p-3", children: [
      view === "list" ? /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
        box && /* @__PURE__ */ jsx("span", { className: "flex h-5 items-center", children: box }),
        /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: text }),
        hasButtons && /* @__PURE__ */ jsxs("div", { className: "-my-1 flex shrink-0 items-center gap-1", children: [
          heart(false),
          buttons(false)
        ] })
      ] }) : (
        // a tile is narrow: the words have its whole width, and what can be done stands under the player
        /* @__PURE__ */ jsx("div", { className: "min-w-0", children: text })
      ),
      isProcessing ? /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: "line", title: status === "pending" ? labels.starting : labels.processing }) : failure ? /* @__PURE__ */ jsx(StateMessage, { status: "error", size: "line", title: item.error ? `${failure}: ${item.error}` : failure, action: retry || void 0 }) : waiting ? /* @__PURE__ */ jsx("div", { "data-yunui": "media-waiting", className: "skeleton h-9 rounded-full" }) : /* @__PURE__ */ jsx(AudioPlayer, { src: item.url, className: view === "list" ? "w-full" : "w-full border-0 bg-transparent p-0" }),
      view === "grid" && (box || hasButtons) && /* @__PURE__ */ jsxs("div", { className: "-mb-1 flex min-h-7 items-center gap-1", children: [
        box && /* @__PURE__ */ jsx("span", { className: cn("flex", !selecting && reveal), children: box }),
        /* @__PURE__ */ jsxs("span", { className: "ml-auto flex items-center gap-1", children: [
          heart(false),
          buttons(false)
        ] })
      ] })
    ] });
  }
  const body = (small) => waiting ? /* @__PURE__ */ jsx("div", { "data-yunui": "media-waiting", className: "skeleton absolute inset-0" }) : /* @__PURE__ */ jsx(
    MediaBody,
    {
      item,
      labels,
      failure,
      small,
      onBroken: () => setBrokenUrl(item.url),
      actions: !small && (retry || can.remove) ? /* @__PURE__ */ jsxs(Fragment, { children: [
        retry,
        remove(false)
      ] }) : void 0
    },
    item.url
  );
  const press = (canPreview || selecting && selectable) && /* @__PURE__ */ jsx(
    "button",
    {
      type: "button",
      "aria-label": selecting ? void 0 : labels.preview,
      "aria-hidden": selecting || void 0,
      tabIndex: selecting ? -1 : 0,
      className: "absolute inset-0 cursor-pointer rounded-[inherit] focus-ring-inset",
      onClick: (e) => selecting ? api.select(item.id, e.shiftKey) : api.preview(item)
    }
  );
  if (view === "list") {
    return /* @__PURE__ */ jsxs("div", { ref: late.hold, "data-yunui": "media-item", "data-selected": selected || void 0, className: "flex items-center gap-3 rounded-xl p-2 transition-colors duration-(--dur-fast) hover:bg-hover", children: [
      box,
      /* @__PURE__ */ jsxs("div", { className: "relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted", children: [
        body(true),
        press
      ] }),
      caption,
      hasButtons && /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center gap-1", children: [
        heart(false),
        !isProcessing && buttons(false),
        isProcessing && remove(false)
      ] })
    ] });
  }
  const chip = "absolute flex gap-1 rounded-full bg-black/55 p-0.5";
  const heartApart = kind !== "video";
  const bar = !isProcessing && !failure && (own != null || can.download && isDone || can.remove || !heartApart && can.favorite);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: late.hold,
      "data-yunui": "media-item",
      "data-selected": selected || void 0,
      className: "group min-w-0 animate-enter",
      style: { animationDelay: `${Math.min(index, 10) * 50}ms` },
      children: [
        /* @__PURE__ */ jsxs("div", { className: "@container relative aspect-square overflow-hidden rounded-2xl bg-muted [content-visibility:auto]", children: [
          body(),
          press,
          box && /* @__PURE__ */ jsx("span", { className: cn("absolute left-2 top-2 flex", !selecting && reveal), children: box }),
          bar && /* @__PURE__ */ jsxs("div", { className: cn(chip, "right-2 top-2", reveal), children: [
            !heartApart && heart(true),
            buttons(true)
          ] }),
          heartApart && can.favorite && isDone && /* @__PURE__ */ jsx("div", { className: cn(chip, "bottom-2 right-2", !item.favorite && reveal), children: heart(true) })
        ] }),
        caption
      ]
    }
  );
}, (before, after) => Object.keys(after).every((key) => key === "own" ? sameNode(before.own, after.own) : Object.is(before[key], after[key])));
function dayOf(date, labels) {
  const at = date == null ? null : new Date(date);
  if (!at || Number.isNaN(at.getTime())) return labels.undated;
  const day = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const now = /* @__PURE__ */ new Date();
  if (day(at) === day(now)) return labels.today;
  if (day(at) === day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return labels.yesterday;
  return labels.date(at);
}
function MediaGallery({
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
  className
}) {
  const [internalView, setInternalView] = useState("grid");
  const view = viewMode ?? internalView;
  const setView = onViewModeChange ?? setInternalView;
  const showToggle = viewToggle && (Boolean(onViewModeChange) || items.length > 0);
  const l = { ...DEFAULT_LABELS, ...labels };
  const words = useRef(null);
  if (!words.current || Object.keys(l).some((key) => typeof l[key] === "string" && words.current[key] !== l[key])) words.current = l;
  const cardWords = words.current;
  const selectable = selectedIds !== void 0 || defaultSelectedIds !== void 0 || onSelectionChange !== void 0;
  const [ownSelected, setOwnSelected] = useState(defaultSelectedIds ?? []);
  const chosen = useMemo(() => selectable ? selectedIds ?? ownSelected : [], [selectable, selectedIds, ownSelected]);
  if (!selectable && ownSelected.length) setOwnSelected([]);
  const chosenSet = useMemo(() => new Set(chosen), [chosen]);
  const select = (next) => {
    setOwnSelected(next);
    onSelectionChange?.(next);
  };
  const [lightbox, setLightbox] = useState(null);
  const anchor = useRef(null);
  const live = useRef({ items, chosen, select, onDownload, onDelete, onRetry, onPreview, onToggleFavorite });
  useLayoutEffect(() => {
    live.current = { items, chosen, select, onDownload, onDelete, onRetry, onPreview, onToggleFavorite };
  });
  const [api] = useState(() => ({
    download: (item) => live.current.onDownload?.(item),
    remove: (item) => live.current.onDelete?.(item),
    retry: (item) => live.current.onRetry?.(item),
    favorite: (item) => live.current.onToggleFavorite?.(item),
    preview: (item) => live.current.onPreview ? live.current.onPreview(item) : setLightbox(item),
    select: (id, range) => {
      const { items: all, chosen: now, select: emit } = live.current;
      const next = new Set(now);
      const from = range && anchor.current ? all.findIndex((item) => item.id === anchor.current) : -1;
      const to = all.findIndex((item) => item.id === id);
      if (from >= 0 && to >= 0) for (const item of all.slice(Math.min(from, to), Math.max(from, to) + 1)) next.add(item.id);
      else if (next.has(id)) next.delete(id);
      else next.add(id);
      anchor.current = id;
      emit([...next]);
    }
  }));
  const can = useMemo(
    () => ({ download: !!onDownload, remove: !!onDelete, retry: !!onRetry, favorite: !!onToggleFavorite, preview: !!onPreview }),
    [!!onDownload, !!onDelete, !!onRetry, !!onToggleFavorite, !!onPreview]
  );
  const [inBrowser, setInBrowser] = useState(false);
  useEffect(() => setInBrowser(true), []);
  const groups = [];
  {
    const byDay = /* @__PURE__ */ new Map();
    items.forEach((item, index) => {
      const key = groupByDate && inBrowser ? dayOf(item.date, l) : "";
      let rows = byDay.get(key);
      if (!rows) {
        byDay.set(key, rows = []);
        groups.push([key, rows]);
      }
      rows.push({ item, index });
    });
  }
  return /* @__PURE__ */ jsxs("div", { className, children: [
    /* @__PURE__ */ jsx(
      ImageLightbox,
      {
        ...loadSrc && lightbox ? { items: [{ src: lightbox.url, alt: typeof lightbox.prompt === "string" ? lightbox.prompt : "" }], loadSrc: () => loadSrc(lightbox) } : { src: lightbox?.url },
        alt: typeof lightbox?.prompt === "string" ? lightbox.prompt : "",
        isOpen: lightbox !== null,
        onClose: () => setLightbox(null)
      }
    ),
    (title || showToggle || chosen.length > 0) && /* @__PURE__ */ jsxs("div", { className: "mb-3 flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-2", children: [
      title ? /* @__PURE__ */ jsx("h2", { className: "m-0 min-w-0 text-base font-semibold", children: title }) : /* @__PURE__ */ jsx("span", {}),
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-2", children: [
        selectable && chosen.length > 0 && /* @__PURE__ */ jsxs("div", { "data-yunui": "media-selection", className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsx("span", { role: "status", className: "text-xs tabular-nums text-muted-foreground", children: l.selected(chosen.length) }),
          /* @__PURE__ */ jsx(TextAction, { onClick: () => select([]), children: l.clearSelection }),
          selectionActions?.([...chosen])
        ] }),
        showToggle && /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 gap-1", children: [
          /* @__PURE__ */ jsx(IconAction, { label: l.gridView, size: "md", onClick: () => setView("grid"), "aria-pressed": view === "grid", className: view === "grid" ? "bg-selected text-foreground" : void 0, children: /* @__PURE__ */ jsx(Grid, {}) }),
          /* @__PURE__ */ jsx(IconAction, { label: l.listView, size: "md", onClick: () => setView("list"), "aria-pressed": view === "list", className: view === "list" ? "bg-selected text-foreground" : void 0, children: /* @__PURE__ */ jsx(List, {}) })
        ] })
      ] })
    ] }),
    items.length === 0 ? empty ?? null : groups.map(([day, rows]) => /* @__PURE__ */ jsxs("section", { "aria-label": day || void 0, className: "[&+&]:mt-5", children: [
      day && /* @__PURE__ */ jsx("h3", { className: "m-0 mb-2 px-1 text-xs font-medium text-muted-foreground", children: day }),
      /* @__PURE__ */ jsx("div", { className: view === "grid" ? "grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 lg:grid-cols-4" : "-mx-2 flex flex-col gap-0.5", children: rows.map(({ item, index }) => /* @__PURE__ */ jsx(
        MediaCard,
        {
          item,
          index,
          view,
          api,
          can,
          own: itemActions?.(item, view),
          active: activeId === item.id,
          selected: selectable ? chosenSet.has(item.id) : void 0,
          selecting: chosen.length > 0,
          labels: cardWords,
          loadSrc
        },
        item.id
      )) })
    ] }, day))
  ] });
}
var media_gallery_default = MediaGallery;

export { MediaGallery, media_gallery_default };
//# sourceMappingURL=chunk-HGP4WZDE.js.map
//# sourceMappingURL=chunk-HGP4WZDE.js.map