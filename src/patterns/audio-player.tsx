"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { onScreen } from "../live/ticker";
import { audioPeaks } from "../lib/audio-peaks";
import { Waveform } from "./waveform";
import { Play, Pause, Download } from "lucide-react";
import { cn } from "../lib/cn";
import { IconAction } from "../primitives/parts";
import { Slider } from "../primitives/slider";
import { MediaActions, type MediaAction } from "../lib/media-action";

// =====================================================
// AUDIO PLAYER
// A compact controls bar around an HTML5 <audio> element: play/pause, a
// seekable progress track, elapsed/total time, and an optional download button.
// Give it a `src` (a URL or object URL); the host owns the blob lifecycle.
// =====================================================

/** Localized accessible labels for the audio controls. */
export interface AudioPlayerLabels {
  play?: string;
  pause?: string;
  seek?: string;
  download?: string;
  /** Shown when the source cannot be loaded. */
  error?: string;
}

/** What a `ref` on the player gives. */
export interface AudioPlayerHandle {
  /** Moves to this many seconds from the start, held inside the sound once its length is known. */
  seek: (seconds: number) => void;
}

export interface AudioPlayerProps {
  /** `ref.current.seek(seconds)`, as when a line of a transcript is pressed. */
  ref?: Ref<AudioPlayerHandle>;
  /** The position in seconds, as the sound reports it: about four times a second while it plays, and after a seek. */
  onTimeUpdate?: (seconds: number) => void;
  /** Audio source URL or object URL. */
  src: string;
  /** Optional title shown above the controls. */
  title?: string;
  /** Show a download button linking to `src`; the value is the download filename. */
  downloadName?: string;
  /** The host's own buttons, after the time and before the download. */
  actions?: readonly MediaAction[];
  /** Begin playing as soon as the source is ready. */
  autoPlay?: boolean;
  /** Localized `aria-label`s for the controls (defaults are English). */
  labels?: AudioPlayerLabels;
  /** Loudness 0..1 along the sound: the seek bar becomes its waveform. */
  peaks?: readonly number[];
  /**
   * Without `peaks`: work them out from the file once the player is in view. The file is fetched a second time, so its
   * address has to allow that; where it cannot be read the plain seek bar stays.
   */
  waveform?: boolean;
  className?: string;
}

const fmtTime = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
};

/**
 * A styled wrapper over `<audio>`: play/pause, a seekable progress bar, time
 * readout, and an optional download button. Presentation only — no fetching.
 */
export function AudioPlayer({ ref, onTimeUpdate, src, title, downloadName, actions, autoPlay = false, labels, peaks, waveform = false, className }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);

  // Reset transport state whenever the source changes.
  useEffect(() => {
    setPlaying(false);
    setCurrent(0);
    setDuration(0);
    setFailed(false);
  }, [src]);

  // kept with its source, so that a new one never shows the last one's shape
  const [read, setRead] = useState<{ src: string; peaks: number[] }>();
  const box = useRef<HTMLDivElement>(null);
  const wanted = waveform && !peaks && read?.src !== src;
  useEffect(() => {
    if (!wanted || !box.current) return;
    let live = true;
    let asked = false;
    const load = () => {
      if (asked) return;
      asked = true;
      audioPeaks(src).then((found) => { if (live) setRead({ src, peaks: found }); }, () => { if (live) setRead({ src, peaks: [] }); });
    };
    if (typeof IntersectionObserver === "undefined") load();
    const unwatch = onScreen(box.current, (seen) => { if (seen) load(); });
    return () => {
      live = false;
      unwatch();
    };
  }, [wanted, src]);
  const shape = peaks ?? (waveform && read?.src === src && read.peaks.length ? read.peaks : undefined);

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      // A refused or broken source rejects; `onError` is what tells the reader.
      void Promise.resolve(el.play()).catch(() => {});
    } else {
      el.pause();
    }
  };

  const seek = ([t]: number[]) => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = t;
    setCurrent(t);
  };

  useImperativeHandle(ref, () => ({
    seek: (seconds) => {
      const length = audioRef.current?.duration;
      seek([Math.max(0, length && Number.isFinite(length) ? Math.min(seconds, length) : seconds)]);
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `seek` only reads refs and sets state
  }), []);

  const playLabel = playing ? (labels?.pause ?? "Pause") : (labels?.play ?? "Play");

  return (
    <div ref={box} className={cn("flex flex-col gap-2 rounded-2xl border border-border bg-card p-3", className)}>
      {title && <div title={title} className="truncate text-ui font-medium">{title}</div>}
      <div className="flex items-center gap-2">
        <IconAction size="md" label={playLabel} onClick={toggle} className="rounded-full bg-hover text-foreground hover:bg-selected">
          {playing ? <Pause /> : <Play className="translate-x-px" />}
        </IconAction>

        {shape ? (
          <Waveform
            className="h-7 flex-1"
            peaks={shape}
            progress={duration ? current / duration : 0}
            label={labels?.seek ?? "Seek"}
            valueText={(at) => `${fmtTime(at * duration)} / ${fmtTime(duration)}`}
            // five seconds an arrow, as media players step
            step={duration ? Math.min(0.2, 5 / duration) : 0.05}
            onSeek={duration ? (at) => seek([at * duration]) : undefined}
          />
        ) : (
          <Slider
            size="sm"
            label={labels?.seek ?? "Seek"}
            min={0}
            max={duration || 1}
            step={Math.min(1, duration / 100) || 1}
            value={[current]}
            onValueChange={seek}
            disabled={!duration}
            className="h-6 min-w-0 flex-1 cursor-pointer data-disabled:cursor-default data-disabled:opacity-50"
          />
        )}

        <span className="shrink-0 whitespace-nowrap text-2xs tabular-nums text-muted-foreground">
          {fmtTime(current)} / {fmtTime(duration)}
        </span>

        {actions && <MediaActions actions={actions} size="md" />}

        {downloadName && (
          <a
            href={src}
            download={downloadName}
            aria-label={labels?.download ?? "Download audio"}
            title={labels?.download ?? "Download audio"}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-hover hover:text-foreground focus-ring"
          >
            <Download size={14} aria-hidden />
          </a>
        )}
      </div>
      {failed && <p role="alert" className="m-0 text-xs text-error">{labels?.error ?? "Could not load audio"}</p>}

      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        autoPlay={autoPlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          setCurrent(e.currentTarget.currentTime);
          onTimeUpdate?.(e.currentTarget.currentTime);
        }}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => setPlaying(false)}
        onError={() => setFailed(true)}
        className="hidden"
      />
    </div>
  );
}
