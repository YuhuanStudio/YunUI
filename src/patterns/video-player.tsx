"use client";

import { useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from "react";
import { Captions, CaptionsOff, Check, Maximize, Minimize, Pause, PictureInPicture2, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "../lib/cn";
import { MediaActions, MediaDownload, mediaTime, type MediaAction } from "../lib/media-action";
import { useMenu } from "../lib/use-menu";
import { IconAction, TextAction } from "../primitives/parts";
import { Slider } from "../primitives/slider";
import { SpinnerGlyph } from "../primitives/spinner";
import type { AudioPlayerHandle, AudioPlayerLabels } from "./audio-player";

// =====================================================
// VIDEO PLAYER
// The brother of AudioPlayer: a <video> with our controls over the foot of the picture, on a soft shade. White on the
// shade in both themes, since what is under it is a picture and not the page.
// =====================================================

/** Localized names for the controls: `AudioPlayer`'s, and the ones only a picture has. */
export interface VideoPlayerLabels extends AudioPlayerLabels {
  /** The player as a whole, when it has no `title`. @defaultValue "Video player" */
  player?: string;
  mute?: string;
  unmute?: string;
  volume?: string;
  speed?: string;
  captions?: string;
  captionsOff?: string;
  pictureInPicture?: string;
  exitPictureInPicture?: string;
  fullScreen?: string;
  exitFullScreen?: string;
  loading?: string;
  retry?: string;
}

/** What a `ref` on the player gives: `seek(seconds)`, as `AudioPlayer`'s. */
export type VideoPlayerHandle = AudioPlayerHandle;

/** One track of words over the picture, a WebVTT file. */
export interface VideoTrack {
  src: string;
  /** Its language, such as `en` or `zh-TW`. */
  srcLang: string;
  /** Its name in the menu. */
  label: string;
  /** @defaultValue "captions" */
  kind?: "captions" | "subtitles";
  /** Shown from the start. */
  default?: boolean;
}

export interface VideoPlayerProps {
  /** `ref.current.seek(seconds)`. */
  ref?: Ref<VideoPlayerHandle>;
  /** The position in seconds, as the video reports it. */
  onTimeUpdate?: (seconds: number) => void;
  /** Video source URL or object URL. */
  src: string;
  /** The picture shown before it plays. */
  poster?: string;
  /** Shown in the bar, above the controls, and the player's name to a screen reader. */
  title?: string;
  /** Caption and subtitle files. */
  tracks?: readonly VideoTrack[];
  /** Show a download button linking to `src`; the value is the download filename. */
  downloadName?: string;
  /** The host's own buttons, before the download. */
  actions?: readonly MediaAction[];
  /** Begin playing as soon as it can. Browsers allow this only with `muted`. */
  autoPlay?: boolean;
  /** Start without sound. */
  muted?: boolean;
  loop?: boolean;
  /** The speeds offered; an empty list takes the button away. @defaultValue [0.5, 0.75, 1, 1.25, 1.5, 2] */
  rates?: readonly number[];
  /** Width over height, held before the video is known, as `16 / 9` or `"4 / 3"`. @defaultValue the video's own, 16 / 9 until it is known */
  aspectRatio?: number | string;
  /** For tracks or a file on another origin. */
  crossOrigin?: "anonymous" | "use-credentials";
  /** Localized names of the controls (defaults are English). */
  labels?: VideoPlayerLabels;
  className?: string;
}

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];
/** How long the bar stays while it plays and nothing moves. */
const REST = 2500;
/** 36 px, and 44 px for a finger; white on the shade. */
const BUTTON = "size-9 rounded-full pointer-coarse:size-11 bg-transparent text-white hover:bg-white/20 hover:text-white focus-visible:outline-white [&_svg]:size-4";

type AnyElement = HTMLElement & { webkitRequestFullscreen?: () => void; webkitEnterFullscreen?: () => void };
type AnyDocument = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };

/** A small menu inside the player: in the player's own tree, so that it is still there in full screen. */
function PlayerMenu({ menu, label, trigger, options, chosen, onChoose }: {
  menu: ReturnType<typeof useMenu>;
  label: string;
  trigger: ReactNode;
  options: readonly { value: number; label: string }[];
  chosen: number;
  onChoose: (value: number) => void;
}) {
  return (
    <div ref={menu.rootRef} className="relative shrink-0">
      <IconAction ref={menu.triggerRef} size="lg" label={label} aria-haspopup="menu" aria-expanded={menu.open} onClick={() => menu.setOpen(!menu.open)} className={BUTTON}>
        {trigger}
      </IconAction>
      {menu.open && (
        <div ref={menu.panelRef} role="menu" aria-label={label} className="absolute bottom-full end-0 z-20 mb-1 flex max-h-[min(18rem,60vh)] min-w-28 flex-col overflow-y-auto rounded-2xl border border-border bg-popover p-1 text-foreground shadow-raised">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={option.value === chosen}
              onClick={() => { menu.close(); onChoose(option.value); }}
              className="dropdown-item flex h-8 shrink-0 items-center justify-between gap-3 whitespace-nowrap rounded-full px-3 text-start text-xs tabular-nums hover:bg-hover focus-ring-inset pointer-coarse:h-11"
            >
              {option.label}
              <Check aria-hidden className={cn("size-3.5", option.value !== chosen && "invisible")} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * A `<video>` with the library's own controls: play, time, seeking with what has arrived, volume, speed, captions,
 * picture in picture, full screen and download. The bar lies over the foot of the picture and goes after a short rest
 * while it plays; it stays while paused, while the keyboard is in it and while a menu is open. Keys, only while the
 * player has the focus: Space or K, arrows (5 s, volume), J and L (10 s), M, F, C, and 0 to 9. Presentation only.
 */
export function VideoPlayer({ ref, onTimeUpdate, src, poster, title, tracks, downloadName, actions, autoPlay = false, muted = false, loop, rates = RATES, aspectRatio, crossOrigin, labels, className }: VideoPlayerProps) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [ratio, setRatio] = useState<number>();
  const [arrived, setArrived] = useState<[number, number][]>([]);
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

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wake = () => {
    setAwake(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAwake(false), REST);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const readArrived = (el: HTMLVideoElement) => {
    const ranges: [number, number][] = [];
    for (let i = 0; i < (el.buffered?.length ?? 0); i += 1) ranges.push([el.buffered.start(i), el.buffered.end(i)]);
    setArrived(ranges);
  };
  const readShape = (el: HTMLVideoElement) => {
    if (Number.isFinite(el.duration)) setDuration(el.duration);
    if (el.videoWidth && el.videoHeight) setRatio(el.videoWidth / el.videoHeight);
  };

  // A new source starts over. Read from the element: a page drawn on the server may have loaded before React arrived.
  useEffect(() => {
    const el = video.current!;
    setPlaying(el.paused === false);
    setCurrent(el.currentTime || 0);
    setDuration(0);
    setRatio(undefined);
    setArrived([]);
    setFailed(!!el.error);
    setLoading(false);
    setCaption(fallbackTrack());
    if (el.readyState >= 1) readShape(el);
    el.playbackRate = rate;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new source starts over
  }, [src]);

  useEffect(() => {
    const list = video.current?.textTracks;
    if (!list) return;
    for (let i = 0; i < list.length; i += 1) list[i].mode = i === caption ? "showing" : "disabled";
  }, [caption, tracks, src]);

  useEffect(() => {
    const el = box.current as AnyElement;
    const inside = video.current as unknown as AnyElement;
    const doc = document as AnyDocument;
    setCan({
      pip: !!document.pictureInPictureEnabled,
      full: !!(el.requestFullscreen || el.webkitRequestFullscreen || inside.webkitEnterFullscreen),
    });
    const change = () => setFull((doc.fullscreenElement ?? doc.webkitFullscreenElement) === el);
    const enter = () => setPip(true);
    const leave = () => setPip(false);
    const picture = video.current!;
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
    const el = video.current!;
    wake();
    if (el.paused) void Promise.resolve(el.play()).catch(() => {});
    else el.pause();
  };
  const seek = (seconds: number) => {
    const el = video.current!;
    const length = el.duration;
    const to = Math.max(0, length && Number.isFinite(length) ? Math.min(seconds, length) : seconds);
    el.currentTime = to;
    setCurrent(to);
  };
  const setSound = (to: number) => {
    const el = video.current!;
    const next = Math.min(1, Math.max(0, Math.round(to * 100) / 100));
    el.volume = next;
    el.muted = next === 0;
    setVolume(next);
    setSilent(next === 0);
  };
  const toggleMute = () => {
    const el = video.current!;
    const next = !(el.muted || el.volume === 0);
    el.muted = next;
    if (!next && el.volume === 0) el.volume = 0.5;
    setVolume(el.volume);
    setSilent(next);
  };
  const changeRate = (next: number) => {
    video.current!.playbackRate = next;
    setRate(next);
  };
  const toggleFull = () => {
    const el = box.current as AnyElement;
    const doc = document as AnyDocument;
    if ((doc.fullscreenElement ?? doc.webkitFullscreenElement) === el) {
      if (doc.exitFullscreen) void doc.exitFullscreen();
      else doc.webkitExitFullscreen?.();
    } else if (el.requestFullscreen) void Promise.resolve(el.requestFullscreen()).catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    // iPhone gives full screen to the video element alone, with the system's controls
    else (video.current as unknown as AnyElement).webkitEnterFullscreen?.();
  };
  const togglePip = () => {
    const el = video.current!;
    const asked = document.pictureInPictureElement === el ? document.exitPictureInPicture() : el.requestPictureInPicture?.();
    void Promise.resolve(asked).catch(() => {});
  };
  const toggleCaptions = () => {
    if (tracks?.length) setCaption((now) => (now >= 0 ? -1 : Math.max(0, fallbackTrack())));
  };

  useImperativeHandle(ref, () => ({
    seek,
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `seek` only reads refs and sets state
  }), []);

  // Before the slider and the buttons hear a key, so that the arrows mean the same everywhere in the player.
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    wake();
    setKeyed(true);
    const target = event.target as HTMLElement;
    if (event.ctrlKey || event.metaKey || event.altKey || target.closest('[role="menu"]')) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    // a button answers its own Space
    if (key === " " && target.closest("button, a")) return;
    // and the volume slider its own arrows
    if (key.startsWith("Arrow") && target.closest("[data-volume]")) return;
    const el = video.current!;
    const act = ({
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
      c: toggleCaptions,
    } as Record<string, () => void>)[key] ?? (/^[0-9]$/.test(key) && duration ? () => seek((duration * Number(key)) / 10) : undefined);
    if (!act) return;
    event.preventDefault();
    event.stopPropagation();
    act();
  };

  // whether the bar was there when the picture was pressed: a finger's first tap only brings it
  const tapped = useRef(false);
  const pressPicture = (event: PointerEvent) => {
    tapped.current = event.pointerType === "touch" && !shown;
  };

  const share = (seconds: number) => `${duration ? Math.min(100, (seconds / duration) * 100) : 0}%`;
  const playLabel = playing ? (labels?.pause ?? "Pause") : (labels?.play ?? "Play");
  const quiet = silent || volume === 0;
  const captionsLabel = labels?.captions ?? "Captions";
  const speedLabel = labels?.speed ?? "Playback speed";

  return (
    <div
      ref={box}
      role="group"
      tabIndex={0}
      aria-label={title ?? labels?.player ?? "Video player"}
      data-yunui="video-player"
      data-bar={shown ? "shown" : "hidden"}
      onKeyDownCapture={onKey}
      onPointerMove={wake}
      onPointerDown={() => { setKeyed(false); wake(); }}
      // only the keyboard holds the bar: a pressed button keeps the focus too, and would hold it for ever
      onFocus={(event) => { if (focusSeen(event.target)) setKeyed(true); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyed(false); }}
      className={cn(
        // no clipping: a menu may stand taller than a small picture
        "@container relative w-full min-w-0 rounded-2xl bg-black text-white focus-ring",
        full && "flex h-full items-center rounded-none",
        !shown && "cursor-none",
        className,
      )}
      // how far the captions go up: the bar is taller with a title
      style={{ ["--yunui-video-bar" as string]: title ? "6.5rem" : "4.5rem", ...(!full && { aspectRatio: aspectRatio ?? ratio ?? 16 / 9 }) }}
    >
      <video
        ref={video}
        src={src}
        poster={poster}
        preload="metadata"
        playsInline
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        crossOrigin={crossOrigin}
        onPointerDown={pressPicture}
        onClick={() => {
          if (tapped.current) tapped.current = false;
          else toggle();
        }}
        onPlay={() => { setPlaying(true); wake(); }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          setCurrent(e.currentTarget.currentTime);
          readArrived(e.currentTarget);
          onTimeUpdate?.(e.currentTarget.currentTime);
        }}
        onProgress={(e) => readArrived(e.currentTarget)}
        onLoadStart={() => { setFailed(false); setLoading(true); }}
        onWaiting={() => setLoading(true)}
        onSuspend={() => setLoading(false)}
        onCanPlay={() => setLoading(false)}
        onPlaying={() => setLoading(false)}
        onSeeked={() => setLoading(false)}
        onLoadedMetadata={(e) => { setLoading(false); readShape(e.currentTarget); }}
        onDurationChange={(e) => readShape(e.currentTarget)}
        onVolumeChange={(e) => { setVolume(e.currentTarget.volume); setSilent(e.currentTarget.muted); }}
        onRateChange={(e) => setRate(e.currentTarget.playbackRate)}
        onError={() => { setFailed(true); setLoading(false); }}
        className={cn("absolute inset-0 size-full rounded-[inherit] object-contain", shown && "yunui-video-raised")}
      >
        {tracks?.map((track) => <track key={track.src} src={track.src} srcLang={track.srcLang} label={track.label} kind={track.kind ?? "captions"} />)}
      </video>

      {loading && !failed && (
        <span role="status" className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3">
          <SpinnerGlyph size={20} />
          <span className="sr-only">{labels?.loading ?? "Loading"}</span>
        </span>
      )}
      {failed && (
        <div className="absolute inset-x-3 top-1/3 flex -translate-y-1/2 flex-col items-center gap-2 text-center text-ui">
          <p role="alert" className="m-0">{labels?.error ?? "Could not load video"}</p>
          <TextAction size="md" onClick={() => { setFailed(false); video.current!.load(); }} className="bg-white/15 text-white hover:bg-white/25 hover:text-white">{labels?.retry ?? "Retry"}</TextAction>
        </div>
      )}

      {/* faded, not removed: Tab still reaches it, and reaching it brings it back */}
      <div
        data-yunui="video-bar"
        className={cn(
          "absolute inset-x-0 bottom-0 rounded-b-[inherit] bg-linear-to-t from-black/80 via-black/60 to-transparent px-2 pb-1 pt-10 transition-opacity duration-(--dur-base) motion-reduce:transition-none",
          !shown && "pointer-events-none opacity-0",
        )}
      >
        {title && <div title={title} className="truncate px-1.5 text-ui font-medium">{title}</div>}
        <div className="flex items-center gap-2 px-1.5">
          {/* time runs left to right in every language, as on every player */}
          <div dir="ltr" data-seek className="relative min-w-0 flex-1">
            {/* design-ok: what has arrived lies under the slider's own track, which Progress cannot be */}
            <span aria-hidden className="absolute inset-x-1.5 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/25">
              {arrived.map(([from, to]) => <span key={from} data-arrived className="absolute inset-y-0 bg-white/40" style={{ left: share(from), width: share(to - from) }} />)}
            </span>
            <Slider
              size="sm"
              label={labels?.seek ?? "Seek"}
              min={0}
              max={duration || 1}
              step={Math.min(1, duration / 100) || 1}
              value={[current]}
              onValueChange={([to]) => seek(to)}
              disabled={!duration}
              className="h-6 min-w-0 cursor-pointer data-disabled:cursor-default data-disabled:opacity-60 [&>span:first-child]:bg-transparent [&_[role=slider]]:bg-white [&_[role=slider]]:focus-visible:outline-white"
              style={{ ["--fill-ink" as string]: "white" }}
            />
          </div>
          <span dir="ltr" className="shrink-0 whitespace-nowrap text-2xs tabular-nums">{mediaTime(current)} / {mediaTime(duration)}</span>
        </div>
        <div className="flex flex-wrap items-center">
          <IconAction size="lg" label={playLabel} onClick={toggle} className={BUTTON}>
            {playing ? <Pause aria-hidden /> : <Play aria-hidden className="translate-x-px" />}
          </IconAction>
          <IconAction size="lg" label={quiet ? (labels?.unmute ?? "Unmute") : (labels?.mute ?? "Mute")} onClick={toggleMute} className={BUTTON}>
            {quiet ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
          </IconAction>
          {/* a phone has its own volume keys, and iOS does not let a page set it */}
          <div dir="ltr" data-volume className="w-20 @max-[28rem]:hidden pointer-coarse:hidden">
            <Slider
              size="sm"
              label={labels?.volume ?? "Volume"}
              min={0}
              max={1}
              step={0.1}
              value={[quiet ? 0 : volume]}
              onValueChange={([to]) => setSound(to)}
              className="h-6 cursor-pointer [&>span:first-child]:bg-white/25 [&_[role=slider]]:bg-white [&_[role=slider]]:focus-visible:outline-white"
              style={{ ["--fill-ink" as string]: "white" }}
            />
          </div>
          <span className="flex-1" />
          {tracks && tracks.length > 1 ? (
            <PlayerMenu
              menu={captionMenu}
              label={captionsLabel}
              trigger={caption >= 0 ? <Captions aria-hidden /> : <CaptionsOff aria-hidden />}
              options={[{ value: -1, label: labels?.captionsOff ?? "Off" }, ...tracks.map((track, value) => ({ value, label: track.label }))]}
              chosen={caption}
              onChoose={setCaption}
            />
          ) : tracks?.length ? (
            <IconAction size="lg" label={captionsLabel} aria-pressed={caption >= 0} onClick={toggleCaptions} className={BUTTON}>
              {caption >= 0 ? <Captions aria-hidden /> : <CaptionsOff aria-hidden />}
            </IconAction>
          ) : null}
          {rates.length > 0 && (
            <PlayerMenu
              menu={speedMenu}
              label={speedLabel}
              trigger={<span className="text-xs font-medium tabular-nums">{rate}×</span>}
              options={rates.map((value) => ({ value, label: `${value}×` }))}
              chosen={rate}
              onChoose={changeRate}
            />
          )}
          {actions && <MediaActions actions={actions} size="lg" tone="onDark" className={BUTTON} />}
          {downloadName && (
            <MediaDownload href={src} name={downloadName} label={labels?.download ?? "Download video"} className={cn("inline-flex shrink-0 items-center justify-center transition-colors focus-ring-inset", BUTTON)} />
          )}
          {can.pip && (
            <IconAction size="lg" label={pip ? (labels?.exitPictureInPicture ?? "Leave picture in picture") : (labels?.pictureInPicture ?? "Picture in picture")} onClick={togglePip} className={cn(BUTTON, "@max-[28rem]:hidden")}>
              <PictureInPicture2 aria-hidden />
            </IconAction>
          )}
          {can.full && (
            <IconAction size="lg" label={full ? (labels?.exitFullScreen ?? "Leave full screen") : (labels?.fullScreen ?? "Full screen")} onClick={toggleFull} className={BUTTON}>
              {full ? <Minimize aria-hidden /> : <Maximize aria-hidden />}
            </IconAction>
          )}
        </div>
      </div>
    </div>
  );
}

/** Focus that came by keyboard. An engine that cannot say counts it as one: better a bar that stays. */
function focusSeen(target: EventTarget) {
  try {
    return (target as HTMLElement).matches(":focus-visible");
  } catch {
    return true;
  }
}
