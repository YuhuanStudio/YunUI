"use client";
import { Waveform } from './chunk-C5JLP6ZR.js';
import { audioPeaks } from './chunk-ORGEQDKF.js';
import { MediaActions } from './chunk-5BIOJQHA.js';
import { Slider } from './chunk-3SSKTYHK.js';
import { onScreen } from './chunk-W2SXYN5U.js';
import { IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useState, useEffect, useImperativeHandle } from 'react';
import { Pause, Play, Download } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var fmtTime = (s) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};
function AudioPlayer({ ref, onTimeUpdate, src, title, downloadName, actions, autoPlay = false, labels, peaks, waveform = false, className }) {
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
  const [read, setRead] = useState();
  const box = useRef(null);
  const wanted = waveform && !peaks && read?.src !== src;
  useEffect(() => {
    if (!wanted || !box.current) return;
    let live = true;
    let asked = false;
    const load = () => {
      if (asked) return;
      asked = true;
      audioPeaks(src).then((found) => {
        if (live) setRead({ src, peaks: found });
      }, () => {
        if (live) setRead({ src, peaks: [] });
      });
    };
    if (typeof IntersectionObserver === "undefined") load();
    const unwatch = onScreen(box.current, (seen) => {
      if (seen) load();
    });
    return () => {
      live = false;
      unwatch();
    };
  }, [wanted, src]);
  const shape = peaks ?? (waveform && read?.src === src && read.peaks.length ? read.peaks : void 0);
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
  useImperativeHandle(ref, () => ({
    seek: (seconds) => {
      const length = audioRef.current?.duration;
      seek([Math.max(0, length && Number.isFinite(length) ? Math.min(seconds, length) : seconds)]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `seek` only reads refs and sets state
  }), []);
  const playLabel = playing ? labels?.pause ?? "Pause" : labels?.play ?? "Play";
  return /* @__PURE__ */ jsxs("div", { ref: box, className: cn("flex flex-col gap-2 rounded-2xl border border-border bg-card p-3", className), children: [
    title && /* @__PURE__ */ jsx("div", { title, className: "truncate text-ui font-medium", children: title }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsx(IconAction, { size: "md", label: playLabel, onClick: toggle, className: "rounded-full bg-hover text-foreground hover:bg-selected", children: playing ? /* @__PURE__ */ jsx(Pause, {}) : /* @__PURE__ */ jsx(Play, { className: "translate-x-px" }) }),
      shape ? /* @__PURE__ */ jsx(
        Waveform,
        {
          className: "h-7 flex-1",
          peaks: shape,
          progress: duration ? current / duration : 0,
          label: labels?.seek ?? "Seek",
          valueText: (at) => `${fmtTime(at * duration)} / ${fmtTime(duration)}`,
          step: duration ? Math.min(0.2, 5 / duration) : 0.05,
          onSeek: duration ? (at) => seek([at * duration]) : void 0
        }
      ) : /* @__PURE__ */ jsx(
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
      actions && /* @__PURE__ */ jsx(MediaActions, { actions, size: "md" }),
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
        onTimeUpdate: (e) => {
          setCurrent(e.currentTarget.currentTime);
          onTimeUpdate?.(e.currentTarget.currentTime);
        },
        onLoadedMetadata: (e) => setDuration(e.currentTarget.duration),
        onEnded: () => setPlaying(false),
        onError: () => setFailed(true),
        className: "hidden"
      }
    )
  ] });
}

export { AudioPlayer };
//# sourceMappingURL=chunk-M334JNDY.js.map
//# sourceMappingURL=chunk-M334JNDY.js.map