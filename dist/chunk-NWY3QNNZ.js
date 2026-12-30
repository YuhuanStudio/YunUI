"use client";
import { mediaTime, MediaActions, MediaDownload } from './chunk-GSFOSPGT.js';
import { Slider } from './chunk-V7J54Z2H.js';
import { useMenu } from './chunk-P2FXYBTW.js';
import { SpinnerGlyph } from './chunk-VPG4NJSG.js';
import { TextAction, IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useState, useEffect, useImperativeHandle } from 'react';
import { Pause, Play, VolumeX, Volume2, Captions, CaptionsOff, PictureInPicture2, Minimize, Maximize, Check } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];
var REST = 2500;
var BUTTON = "size-9 rounded-full pointer-coarse:size-11 bg-transparent text-white hover:bg-white/20 hover:text-white focus-visible:outline-white [&_svg]:size-4";
function PlayerMenu({ menu, label, trigger, options, chosen, onChoose }) {
  return /* @__PURE__ */ jsxs("div", { ref: menu.rootRef, className: "relative shrink-0", children: [
    /* @__PURE__ */ jsx(IconAction, { ref: menu.triggerRef, size: "lg", label, "aria-haspopup": "menu", "aria-expanded": menu.open, onClick: () => menu.setOpen(!menu.open), className: BUTTON, children: trigger }),
    menu.open && /* @__PURE__ */ jsx("div", { ref: menu.panelRef, role: "menu", "aria-label": label, className: "absolute bottom-full end-0 z-20 mb-1 flex max-h-[min(18rem,60vh)] min-w-28 flex-col overflow-y-auto rounded-2xl border border-border bg-popover p-1 text-foreground shadow-raised", children: options.map((option) => /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        role: "menuitemradio",
        "aria-checked": option.value === chosen,
        onClick: () => {
          menu.close();
          onChoose(option.value);
        },
        className: "dropdown-item flex h-8 shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-full px-3 text-start text-xs tabular-nums hover:bg-hover focus-ring-inset pointer-coarse:h-11",
        children: [
          option.label,
          /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: cn("size-3.5", option.value !== chosen && "invisible") })
        ]
      },
      option.value
    )) })
  ] });
}
function VideoPlayer({ ref, onTimeUpdate, src, poster, title, tracks, downloadName, actions, autoPlay = false, muted = false, loop, rates = RATES, aspectRatio, crossOrigin, labels, className }) {
  const box = useRef(null);
  const video = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [ratio, setRatio] = useState();
  const [arrived, setArrived] = useState([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [volume, setVolume] = useState(1);
  const [silent, setSilent] = useState(muted);
  const [rate, setRate] = useState(1);
  const fallbackTrack = () => tracks?.findIndex((track) => track.default) ?? -1;
  const [caption, setCaption] = useState(fallbackTrack);
  const [full, setFull] = useState(false);
  const [pip, setPip] = useState(false);
  const [can, setCan] = useState({ pip: false, full: true });
  const [awake, setAwake] = useState(true);
  const [keyed, setKeyed] = useState(false);
  const speedMenu = useMenu();
  const captionMenu = useMenu();
  const shown = !playing || awake || keyed || speedMenu.open || captionMenu.open || failed;
  const timer = useRef(void 0);
  const wake = () => {
    setAwake(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAwake(false), REST);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const readArrived = (el) => {
    const ranges = [];
    for (let i = 0; i < (el.buffered?.length ?? 0); i += 1) ranges.push([el.buffered.start(i), el.buffered.end(i)]);
    setArrived(ranges);
  };
  const readShape = (el) => {
    if (Number.isFinite(el.duration)) setDuration(el.duration);
    if (el.videoWidth && el.videoHeight) setRatio(el.videoWidth / el.videoHeight);
  };
  useEffect(() => {
    const el = video.current;
    setPlaying(el.paused === false);
    setCurrent(el.currentTime || 0);
    setDuration(0);
    setRatio(void 0);
    setArrived([]);
    setFailed(!!el.error);
    setLoading(false);
    setCaption(fallbackTrack());
    if (el.readyState >= 1) readShape(el);
    el.playbackRate = rate;
  }, [src]);
  useEffect(() => {
    const list = video.current?.textTracks;
    if (!list) return;
    for (let i = 0; i < list.length; i += 1) list[i].mode = i === caption ? "showing" : "disabled";
  }, [caption, tracks, src]);
  useEffect(() => {
    const el = box.current;
    const inside = video.current;
    const doc = document;
    setCan({
      pip: !!document.pictureInPictureEnabled,
      full: !!(el.requestFullscreen || el.webkitRequestFullscreen || inside.webkitEnterFullscreen)
    });
    const change = () => setFull((doc.fullscreenElement ?? doc.webkitFullscreenElement) === el);
    const enter = () => setPip(true);
    const leave = () => setPip(false);
    const picture = video.current;
    doc.addEventListener("fullscreenchange", change);
    doc.addEventListener("webkitfullscreenchange", change);
    picture.addEventListener("enterpictureinpicture", enter);
    picture.addEventListener("leavepictureinpicture", leave);
    return () => {
      doc.removeEventListener("fullscreenchange", change);
      doc.removeEventListener("webkitfullscreenchange", change);
      picture.removeEventListener("enterpictureinpicture", enter);
      picture.removeEventListener("leavepictureinpicture", leave);
    };
  }, []);
  const toggle = () => {
    const el = video.current;
    wake();
    if (el.paused) void Promise.resolve(el.play()).catch(() => {
    });
    else el.pause();
  };
  const seek = (seconds) => {
    const el = video.current;
    const length = el.duration;
    const to = Math.max(0, length && Number.isFinite(length) ? Math.min(seconds, length) : seconds);
    el.currentTime = to;
    setCurrent(to);
  };
  const setSound = (to) => {
    const el = video.current;
    const next = Math.min(1, Math.max(0, Math.round(to * 100) / 100));
    el.volume = next;
    el.muted = next === 0;
    setVolume(next);
    setSilent(next === 0);
  };
  const toggleMute = () => {
    const el = video.current;
    const next = !(el.muted || el.volume === 0);
    el.muted = next;
    if (!next && el.volume === 0) el.volume = 0.5;
    setVolume(el.volume);
    setSilent(next);
  };
  const changeRate = (next) => {
    video.current.playbackRate = next;
    setRate(next);
  };
  const toggleFull = () => {
    const el = box.current;
    const doc = document;
    if ((doc.fullscreenElement ?? doc.webkitFullscreenElement) === el) {
      if (doc.exitFullscreen) void doc.exitFullscreen();
      else doc.webkitExitFullscreen?.();
    } else if (el.requestFullscreen) void Promise.resolve(el.requestFullscreen()).catch(() => {
    });
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else video.current.webkitEnterFullscreen?.();
  };
  const togglePip = () => {
    const el = video.current;
    const asked = document.pictureInPictureElement === el ? document.exitPictureInPicture() : el.requestPictureInPicture?.();
    void Promise.resolve(asked).catch(() => {
    });
  };
  const toggleCaptions = () => {
    if (tracks?.length) setCaption((now) => now >= 0 ? -1 : Math.max(0, fallbackTrack()));
  };
  useImperativeHandle(ref, () => ({
    seek
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `seek` only reads refs and sets state
  }), []);
  const onKey = (event) => {
    wake();
    setKeyed(true);
    const target = event.target;
    if (event.ctrlKey || event.metaKey || event.altKey || target.closest('[role="menu"]')) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === " " && target.closest("button, a")) return;
    if (key.startsWith("Arrow") && target.closest("[data-volume]")) return;
    const el = video.current;
    const act = {
      " ": toggle,
      k: toggle,
      ArrowLeft: () => seek(el.currentTime - 5),
      ArrowRight: () => seek(el.currentTime + 5),
      j: () => seek(el.currentTime - 10),
      l: () => seek(el.currentTime + 10),
      ArrowUp: () => setSound((el.muted ? 0 : el.volume) + 0.1),
      ArrowDown: () => setSound((el.muted ? 0 : el.volume) - 0.1),
      m: toggleMute,
      f: toggleFull,
      c: toggleCaptions
    }[key] ?? (/^[0-9]$/.test(key) && duration ? () => seek(duration * Number(key) / 10) : void 0);
    if (!act) return;
    event.preventDefault();
    event.stopPropagation();
    act();
  };
  const tapped = useRef(false);
  const pressPicture = (event) => {
    tapped.current = event.pointerType === "touch" && !shown;
  };
  const share = (seconds) => `${duration ? Math.min(100, seconds / duration * 100) : 0}%`;
  const playLabel = playing ? labels?.pause ?? "Pause" : labels?.play ?? "Play";
  const quiet = silent || volume === 0;
  const captionsLabel = labels?.captions ?? "Captions";
  const speedLabel = labels?.speed ?? "Playback speed";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: box,
      role: "group",
      tabIndex: 0,
      "aria-label": title ?? labels?.player ?? "Video player",
      "data-yunui": "video-player",
      "data-bar": shown ? "shown" : "hidden",
      onKeyDownCapture: onKey,
      onPointerMove: wake,
      onPointerDown: () => {
        setKeyed(false);
        wake();
      },
      onFocus: (event) => {
        if (focusSeen(event.target)) setKeyed(true);
      },
      onBlur: (event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setKeyed(false);
      },
      className: cn(
        // no clipping: a menu may stand taller than a small picture
        "@container relative w-full min-w-0 rounded-2xl bg-black text-white focus-ring",
        full && "flex h-full items-center rounded-none",
        !shown && "cursor-none",
        className
      ),
      style: { ["--yunui-video-bar"]: title ? "6.5rem" : "4.5rem", ...!full && { aspectRatio: aspectRatio ?? ratio ?? 16 / 9 } },
      children: [
        /* @__PURE__ */ jsx(
          "video",
          {
            ref: video,
            src,
            poster,
            preload: "metadata",
            playsInline: true,
            autoPlay,
            muted,
            loop,
            crossOrigin,
            onPointerDown: pressPicture,
            onClick: () => {
              if (tapped.current) tapped.current = false;
              else toggle();
            },
            onPlay: () => {
              setPlaying(true);
              wake();
            },
            onPause: () => setPlaying(false),
            onEnded: () => setPlaying(false),
            onTimeUpdate: (e) => {
              setCurrent(e.currentTarget.currentTime);
              readArrived(e.currentTarget);
              onTimeUpdate?.(e.currentTarget.currentTime);
            },
            onProgress: (e) => readArrived(e.currentTarget),
            onLoadStart: () => {
              setFailed(false);
              setLoading(true);
            },
            onWaiting: () => setLoading(true),
            onSuspend: () => setLoading(false),
            onCanPlay: () => setLoading(false),
            onPlaying: () => setLoading(false),
            onSeeked: () => setLoading(false),
            onLoadedMetadata: (e) => {
              setLoading(false);
              readShape(e.currentTarget);
            },
            onDurationChange: (e) => readShape(e.currentTarget),
            onVolumeChange: (e) => {
              setVolume(e.currentTarget.volume);
              setSilent(e.currentTarget.muted);
            },
            onRateChange: (e) => setRate(e.currentTarget.playbackRate),
            onError: () => {
              setFailed(true);
              setLoading(false);
            },
            className: cn("absolute inset-0 size-full rounded-[inherit] object-contain", shown && "yunui-video-raised"),
            children: tracks?.map((track) => /* @__PURE__ */ jsx("track", { src: track.src, srcLang: track.srcLang, label: track.label, kind: track.kind ?? "captions" }, track.src))
          }
        ),
        loading && !failed && /* @__PURE__ */ jsxs("span", { role: "status", className: "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3", children: [
          /* @__PURE__ */ jsx(SpinnerGlyph, { size: 20 }),
          /* @__PURE__ */ jsx("span", { className: "sr-only", children: labels?.loading ?? "Loading" })
        ] }),
        failed && /* @__PURE__ */ jsxs("div", { className: "absolute inset-x-3 top-1/3 flex -translate-y-1/2 flex-col items-center gap-2 text-center text-ui", children: [
          /* @__PURE__ */ jsx("p", { role: "alert", className: "m-0", children: labels?.error ?? "Could not load video" }),
          /* @__PURE__ */ jsx(TextAction, { size: "md", onClick: () => {
            setFailed(false);
            video.current.load();
          }, className: "bg-white/15 text-white hover:bg-white/25 hover:text-white", children: labels?.retry ?? "Retry" })
        ] }),
        /* @__PURE__ */ jsxs(
          "div",
          {
            "data-yunui": "video-bar",
            className: cn(
              "absolute inset-x-0 bottom-0 rounded-b-[inherit] bg-linear-to-t from-black/80 via-black/60 to-transparent px-2 pb-1 pt-10 transition-opacity duration-(--dur-base) motion-reduce:transition-none",
              !shown && "pointer-events-none opacity-0"
            ),
            children: [
              title && /* @__PURE__ */ jsx("div", { title, className: "truncate px-1.5 text-ui font-medium", children: title }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 px-1.5", children: [
                /* @__PURE__ */ jsxs("div", { dir: "ltr", "data-seek": true, className: "relative min-w-0 flex-1", children: [
                  /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "absolute inset-x-1.5 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/25", children: arrived.map(([from, to]) => /* @__PURE__ */ jsx("span", { "data-arrived": true, className: "absolute inset-y-0 bg-white/40", style: { left: share(from), width: share(to - from) } }, from)) }),
                  /* @__PURE__ */ jsx(
                    Slider,
                    {
                      size: "sm",
                      label: labels?.seek ?? "Seek",
                      min: 0,
                      max: duration || 1,
                      step: Math.min(1, duration / 100) || 1,
                      value: [current],
                      onValueChange: ([to]) => seek(to),
                      disabled: !duration,
                      className: "h-6 min-w-0 cursor-pointer data-disabled:cursor-default data-disabled:opacity-60 [&>span:first-child]:bg-transparent [&_[role=slider]]:bg-white [&_[role=slider]]:focus-visible:outline-white",
                      style: { ["--fill-ink"]: "white" }
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("span", { dir: "ltr", className: "shrink-0 whitespace-nowrap text-2xs tabular-nums", children: [
                  mediaTime(current),
                  " / ",
                  mediaTime(duration)
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center", children: [
                /* @__PURE__ */ jsx(IconAction, { size: "lg", label: playLabel, onClick: toggle, className: BUTTON, children: playing ? /* @__PURE__ */ jsx(Pause, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Play, { "aria-hidden": true, className: "translate-x-px" }) }),
                /* @__PURE__ */ jsx(IconAction, { size: "lg", label: quiet ? labels?.unmute ?? "Unmute" : labels?.mute ?? "Mute", onClick: toggleMute, className: BUTTON, children: quiet ? /* @__PURE__ */ jsx(VolumeX, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Volume2, { "aria-hidden": true }) }),
                /* @__PURE__ */ jsx("div", { dir: "ltr", "data-volume": true, className: "w-20 @max-[28rem]:hidden pointer-coarse:hidden", children: /* @__PURE__ */ jsx(
                  Slider,
                  {
                    size: "sm",
                    label: labels?.volume ?? "Volume",
                    min: 0,
                    max: 1,
                    step: 0.1,
                    value: [quiet ? 0 : volume],
                    onValueChange: ([to]) => setSound(to),
                    className: "h-6 cursor-pointer [&>span:first-child]:bg-white/25 [&_[role=slider]]:bg-white [&_[role=slider]]:focus-visible:outline-white",
                    style: { ["--fill-ink"]: "white" }
                  }
                ) }),
                /* @__PURE__ */ jsx("span", { className: "flex-1" }),
                tracks && tracks.length > 1 ? /* @__PURE__ */ jsx(
                  PlayerMenu,
                  {
                    menu: captionMenu,
                    label: captionsLabel,
                    trigger: caption >= 0 ? /* @__PURE__ */ jsx(Captions, { "aria-hidden": true }) : /* @__PURE__ */ jsx(CaptionsOff, { "aria-hidden": true }),
                    options: [{ value: -1, label: labels?.captionsOff ?? "Off" }, ...tracks.map((track, value) => ({ value, label: track.label }))],
                    chosen: caption,
                    onChoose: setCaption
                  }
                ) : tracks?.length ? /* @__PURE__ */ jsx(IconAction, { size: "lg", label: captionsLabel, "aria-pressed": caption >= 0, onClick: toggleCaptions, className: BUTTON, children: caption >= 0 ? /* @__PURE__ */ jsx(Captions, { "aria-hidden": true }) : /* @__PURE__ */ jsx(CaptionsOff, { "aria-hidden": true }) }) : null,
                rates.length > 0 && /* @__PURE__ */ jsx(
                  PlayerMenu,
                  {
                    menu: speedMenu,
                    label: speedLabel,
                    trigger: /* @__PURE__ */ jsxs("span", { className: "text-xs font-medium tabular-nums", children: [
                      rate,
                      "\xD7"
                    ] }),
                    options: rates.map((value) => ({ value, label: `${value}\xD7` })),
                    chosen: rate,
                    onChoose: changeRate
                  }
                ),
                actions && /* @__PURE__ */ jsx(MediaActions, { actions, size: "lg", tone: "onDark", className: BUTTON }),
                downloadName && /* @__PURE__ */ jsx(MediaDownload, { href: src, name: downloadName, label: labels?.download ?? "Download video", className: cn("inline-flex shrink-0 items-center justify-center transition-colors focus-ring-inset", BUTTON) }),
                can.pip && /* @__PURE__ */ jsx(IconAction, { size: "lg", label: pip ? labels?.exitPictureInPicture ?? "Leave picture in picture" : labels?.pictureInPicture ?? "Picture in picture", onClick: togglePip, className: cn(BUTTON, "@max-[28rem]:hidden"), children: /* @__PURE__ */ jsx(PictureInPicture2, { "aria-hidden": true }) }),
                can.full && /* @__PURE__ */ jsx(IconAction, { size: "lg", label: full ? labels?.exitFullScreen ?? "Leave full screen" : labels?.fullScreen ?? "Full screen", onClick: toggleFull, className: BUTTON, children: full ? /* @__PURE__ */ jsx(Minimize, { "aria-hidden": true }) : /* @__PURE__ */ jsx(Maximize, { "aria-hidden": true }) })
              ] })
            ]
          }
        )
      ]
    }
  );
}
function focusSeen(target) {
  try {
    return target.matches(":focus-visible");
  } catch {
    return true;
  }
}

export { VideoPlayer };
//# sourceMappingURL=chunk-NWY3QNNZ.js.map
//# sourceMappingURL=chunk-NWY3QNNZ.js.map