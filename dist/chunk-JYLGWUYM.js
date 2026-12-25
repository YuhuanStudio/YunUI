"use client";
import { Slider } from './chunk-K2LASCT4.js';
import { IconAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useEffect } from 'react';
import { Pause, Play, Download } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var fmtTime = (s) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};
function AudioPlayer({ src, title, downloadName, autoPlay = false, labels, className }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setPlaying(false);
    setCurrent(0);
    setDuration(0);
    setFailed(false);
  }, [src]);
  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      void Promise.resolve(el.play()).catch(() => {
      });
    } else {
      el.pause();
    }
  };
  const seek = ([t]) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = t;
    setCurrent(t);
  };
  const playLabel = playing ? labels?.pause ?? "Pause" : labels?.play ?? "Play";
  return /* @__PURE__ */ jsxs("div", { className: cn("flex flex-col gap-2 rounded-2xl border border-border bg-card p-3", className), children: [
    title && /* @__PURE__ */ jsx("div", { title, className: "truncate text-ui font-medium", children: title }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsx(IconAction, { size: "md", label: playLabel, onClick: toggle, className: "rounded-full bg-hover text-foreground hover:bg-selected", children: playing ? /* @__PURE__ */ jsx(Pause, {}) : /* @__PURE__ */ jsx(Play, { className: "translate-x-px" }) }),
      /* @__PURE__ */ jsx(
        Slider,
        {
          size: "sm",
          label: labels?.seek ?? "Seek",
          min: 0,
          max: duration || 1,
          step: Math.min(1, duration / 100) || 1,
          value: [current],
          onValueChange: seek,
          disabled: !duration,
          className: "h-6 min-w-0 flex-1 cursor-pointer data-disabled:cursor-default data-disabled:opacity-50"
        }
      ),
      /* @__PURE__ */ jsxs("span", { className: "shrink-0 whitespace-nowrap text-2xs tabular-nums text-muted-foreground", children: [
        fmtTime(current),
        " / ",
        fmtTime(duration)
      ] }),
      downloadName && /* @__PURE__ */ jsx(
        "a",
        {
          href: src,
          download: downloadName,
          "aria-label": labels?.download ?? "Download audio",
          title: labels?.download ?? "Download audio",
          className: "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-ring",
          children: /* @__PURE__ */ jsx(Download, { size: 14, "aria-hidden": true })
        }
      )
    ] }),
    failed && /* @__PURE__ */ jsx("p", { role: "alert", className: "m-0 text-xs text-error", children: labels?.error ?? "Could not load audio" }),
    /* @__PURE__ */ jsx(
      "audio",
      {
        ref: audioRef,
        src,
        preload: "metadata",
        autoPlay,
        onPlay: () => setPlaying(true),
        onPause: () => setPlaying(false),
        onTimeUpdate: (e) => setCurrent(e.currentTarget.currentTime),
        onLoadedMetadata: (e) => setDuration(e.currentTarget.duration),
        onEnded: () => setPlaying(false),
        onError: () => setFailed(true),
        className: "hidden"
      }
    )
  ] });
}

export { AudioPlayer };
//# sourceMappingURL=chunk-JYLGWUYM.js.map
//# sourceMappingURL=chunk-JYLGWUYM.js.map