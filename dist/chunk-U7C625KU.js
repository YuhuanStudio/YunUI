"use client";
import { useLatch } from './chunk-UYN56IZ3.js';
import { StateMessage } from './chunk-XAWVBANJ.js';
import { Button } from './chunk-BCXDJIQM.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { IconAction } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useIsomorphicLayoutEffect } from './chunk-DTKNU54Y.js';
import * as React from 'react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Square, Circle } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var viewerModule = () => import('./parts/ai/agent-screen-viewer.js');
var Viewer = /* @__PURE__ */ React.lazy(() => viewerModule().then((m) => ({ default: m.AgentScreenViewer })));
var LABELS = {
  connecting: "Connecting to the screen\u2026",
  live: "Live",
  paused: "Paused",
  ended: "Session ended",
  failed: "Connection failed",
  retry: "Retry",
  open: "Open screen",
  close: "Close",
  takeOver: "Take over",
  handBack: "Hand back",
  inControl: "You are in control",
  record: "Record",
  stopRecording: "Stop recording",
  recording: "Recording",
  rec: "Rec",
  recStopped: "Rec stopped",
  screen: "Screen",
  pointer: "Agent's pointer"
};
var VIDEO = /\.(mp4|webm|ogv|mov|m4v)(\?|#|$)/i;
var fit = "block size-full object-contain";
var clock = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1e3));
  const two = (n) => String(n).padStart(2, "0");
  return `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ""}${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
};
function Elapsed({ from }) {
  const ref = useRef(null);
  useEffect(() => {
    const write = () => {
      if (ref.current) ref.current.textContent = clock(Date.now() - from);
    };
    write();
    const timer = setInterval(write, 500);
    return () => clearInterval(timer);
  }, [from]);
  return /* @__PURE__ */ jsx("span", { ref, className: "tabular-nums", children: clock(Date.now() - from) });
}
var DOT = {
  connecting: "bg-muted-foreground",
  live: "bg-(--success)",
  paused: "bg-(--warning)",
  ended: "bg-muted-foreground",
  failed: "bg-(--error)"
};
function Word({ dot, children }) {
  return /* @__PURE__ */ jsxs("span", { className: "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-soft", children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("size-1.5 rounded-full", dot) }),
    children
  ] });
}
function AgentScreen({
  status,
  title,
  address,
  src,
  mediaType,
  children,
  aspectRatio,
  pointer,
  controlledBy = "agent",
  onTakeOver,
  onHandBack,
  recording = false,
  recordingStartedAt,
  onRecordingChange,
  onRetry,
  message,
  actions,
  open,
  defaultOpen = false,
  onOpenChange,
  labels,
  className,
  ...props
}) {
  const text = mergeLabels(LABELS, labels);
  const [own, setOwn] = useState(defaultOpen);
  const shown = open ?? own;
  const setShown = (next) => {
    if (open === void 0) setOwn(next);
    onOpenChange?.(next);
  };
  const built = useLatch(shown);
  const opener = useRef(null);
  const since = useRef(null);
  if (!recording) since.current = null;
  else if (since.current === null) since.current = Date.now();
  const from = recordingStartedAt ?? since.current;
  const over = status === "failed" || status === "ended";
  const stopped = useRef(null);
  if (!over) stopped.current = null;
  else if (recording && from !== null && stopped.current === null) stopped.current = Date.now() - from;
  const tell = useRef(onRecordingChange);
  tell.current = onRecordingChange;
  const told = useRef(false);
  useEffect(() => {
    if (!over) told.current = false;
    else if (recording && !told.current) {
      told.current = true;
      tell.current?.(false);
    }
  }, [over, recording]);
  const [natural, setNatural] = useState();
  const ratio = aspectRatio ?? (natural && natural.src === src ? natural.ratio : 1.6);
  const measure = (width, height) => {
    if (src && width && height) setNatural({ src, ratio: width / height });
  };
  const [holder, setHolder] = useState(null);
  useIsomorphicLayoutEffect(() => {
    const element = document.createElement("div");
    element.className = "absolute inset-0";
    setHolder(element);
    return () => element.remove();
  }, []);
  const card = useRef(null);
  const viewer = useRef(null);
  const place = useCallback(() => {
    const to = viewer.current ?? card.current;
    if (holder && to && holder.parentElement !== to) to.appendChild(holder);
  }, [holder]);
  useIsomorphicLayoutEffect(place);
  const cardSlot = useCallback((node) => {
    card.current = node;
  }, []);
  const viewerSlot = useCallback((node) => {
    viewer.current = node;
    place();
  }, [place]);
  const seeing = status === "live" || status === "paused" || status === "ended";
  const hasMedia = Boolean(children) || Boolean(src);
  const video = mediaType ? mediaType === "video" : Boolean(src && VIDEO.test(src));
  const media = children ?? (src ? video ? /* @__PURE__ */ jsx("video", { src, autoPlay: true, muted: true, loop: true, playsInline: true, "aria-label": `${text.screen}: ${title}`, className: fit, onLoadedMetadata: (e) => measure(e.currentTarget.videoWidth, e.currentTarget.videoHeight) }) : /* @__PURE__ */ jsx("img", { src, alt: `${text.screen}: ${title}`, draggable: false, className: fit, ref: (node) => {
    if (node?.complete) queueMicrotask(() => measure(node.naturalWidth, node.naturalHeight));
  }, onLoad: (e) => measure(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight) }) : null);
  const words = status === "connecting" ? text.connecting : status === "failed" ? text.failed : status === "ended" ? text.ended : null;
  const covered = status === "connecting" || status === "failed" || status === "ended" || !hasMedia;
  const screen = /* @__PURE__ */ jsxs("div", { "data-status": status, className: "relative size-full overflow-hidden bg-muted", children: [
    media != null && /* @__PURE__ */ jsx("div", { className: cn("flex size-full items-center justify-center [&>canvas]:size-full [&>canvas]:object-contain [&>iframe]:size-full [&>iframe]:border-0 [&>video]:size-full [&>video]:object-contain", !seeing && "invisible"), children: media }),
    pointer && status === "live" && /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: "pointer-events-none absolute inset-0 transition-transform duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none", style: { transform: `translate(${pointer.x * 100}%, ${pointer.y * 100}%)` }, children: /* @__PURE__ */ jsx("svg", { width: "20", height: "20", viewBox: "0 0 24 24", "data-pointer": text.pointer, className: "absolute -left-1 -top-1 fill-foreground stroke-background", strokeWidth: "1.5", strokeLinejoin: "round", children: /* @__PURE__ */ jsx("path", { d: "M4.04 4.69a.5.5 0 0 1 .65-.65l16 6.5a.5.5 0 0 1-.06.95l-6.13 1.58a2 2 0 0 0-1.44 1.43l-1.57 6.13a.5.5 0 0 1-.95.06z" }) }) }),
    (covered || status === "paused") && (words || status === "paused") ? /* @__PURE__ */ jsx("div", { className: cn("absolute inset-0 flex items-center justify-center", status === "ended" && hasMedia ? "bg-background/85" : status === "paused" ? "pointer-events-none items-end justify-start p-2" : "bg-muted"), children: status === "paused" ? /* @__PURE__ */ jsx("span", { className: "rounded-full border border-border bg-popover px-2.5 py-1 text-xs text-soft shadow-raised", children: text.paused }) : /* @__PURE__ */ jsx(StateMessage, { size: "panel", className: status === "failed" ? "relative z-20" : void 0, status: status === "connecting" ? "loading" : status === "failed" ? "error" : "empty", title: words, description: status === "connecting" ? void 0 : message, onRetry: status === "failed" ? onRetry : void 0, retryLabel: text.retry }) }) : null
  ] });
  const box = { aspectRatio: String(ratio) };
  const statusWords = /* @__PURE__ */ jsxs(Fragment, { children: [
    stopped.current !== null ? /* @__PURE__ */ jsxs(Word, { dot: "bg-muted-foreground", children: [
      /* @__PURE__ */ jsx("span", { children: text.recStopped }),
      /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: clock(stopped.current) })
    ] }) : recording && from !== null ? /* @__PURE__ */ jsxs(Word, { dot: "bg-(--error)", children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: text.rec }),
      /* @__PURE__ */ jsx("span", { className: "sr-only", children: text.recording }),
      /* @__PURE__ */ jsx(Elapsed, { from })
    ] }) : null,
    words ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: words }) : /* @__PURE__ */ jsx(Word, { dot: DOT[status], children: controlledBy === "user" && status === "live" ? text.inControl : text[status] })
  ] });
  const names = (heading) => /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
    heading,
    address ? /* @__PURE__ */ jsx("div", { title: address, dir: "ltr", className: "truncate text-left text-xs text-muted-foreground rtl:text-right", children: address }) : null
  ] });
  const active = status === "live" || status === "paused";
  const drive = controlledBy === "user" ? onHandBack : onTakeOver;
  const controls = active && (drive || onRecordingChange || actions) || recording && !over && onRecordingChange;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("div", { "data-yunui": "agent-screen", className: cn("card flex min-w-0 flex-col p-1.5", className), ...props, children: [
      /* @__PURE__ */ jsxs("div", { className: "group/screen relative w-full overflow-hidden rounded-xl", style: box, children: [
        /* @__PURE__ */ jsx("div", { ref: cardSlot, className: "absolute inset-0" }),
        /* @__PURE__ */ jsx("button", { type: "button", tabIndex: -1, "aria-hidden": "true", onClick: () => setShown(true), className: "focus-ring-inset absolute inset-0 z-10 flex cursor-pointer rounded-xl items-center justify-center", children: seeing && hasMedia ? /* @__PURE__ */ jsxs("span", { className: "inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-popover px-3 text-xs font-medium text-foreground opacity-0 shadow-raised transition-opacity duration-(--dur-fast) group-hover/screen:opacity-100", children: [
          /* @__PURE__ */ jsx(Maximize2, { className: "size-3.5" }),
          text.open
        ] }) : null })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-3 pb-0.5 pe-0.5 ps-2 pt-1.5", children: [
        names(/* @__PURE__ */ jsx("div", { title, className: "truncate text-ui font-medium text-foreground", children: title })),
        /* @__PURE__ */ jsx("div", { role: "status", className: "flex shrink-0 items-center gap-3", children: statusWords }),
        /* @__PURE__ */ jsx(IconAction, { ref: opener, size: "md", label: `${text.open}: ${title}`, className: "hit-area", "aria-haspopup": "dialog", "aria-expanded": shown, onPointerEnter: () => void viewerModule(), onFocus: () => void viewerModule(), onClick: () => setShown(true), children: /* @__PURE__ */ jsx(Maximize2, { "aria-hidden": true }) })
      ] })
    ] }),
    holder ? createPortal(screen, holder) : null,
    built ? /* @__PURE__ */ jsx(React.Suspense, { fallback: null, children: /* @__PURE__ */ jsx(
      Viewer,
      {
        open: shown,
        onOpenChange: setShown,
        opener,
        screen: holder,
        ratio,
        closeLabel: text.close,
        heading: names,
        title,
        status: statusWords,
        slot: viewerSlot,
        children: controls ? /* @__PURE__ */ jsxs(Fragment, { children: [
          actions,
          onRecordingChange ? /* @__PURE__ */ jsxs(Button, { type: "button", size: "sm", variant: "secondary", onClick: () => onRecordingChange(!recording), children: [
            recording ? /* @__PURE__ */ jsx(Square, { "aria-hidden": true, className: "size-3 fill-(--error) text-error" }) : /* @__PURE__ */ jsx(Circle, { "aria-hidden": true, className: "size-3 fill-(--error) text-error" }),
            recording ? text.stopRecording : text.record
          ] }) : null,
          active && drive ? /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "primary", onClick: drive, children: controlledBy === "user" ? text.handBack : text.takeOver }) : null
        ] }) : null
      }
    ) }) : null
  ] });
}

export { AgentScreen };
//# sourceMappingURL=chunk-U7C625KU.js.map
//# sourceMappingURL=chunk-U7C625KU.js.map