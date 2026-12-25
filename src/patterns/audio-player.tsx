"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Download } from "lucide-react";
import { cn } from "../lib/cn";
import { IconAction } from "../primitives/parts";
import { Slider } from "../primitives/slider";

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

export interface AudioPlayerProps {
  /** Audio source URL or object URL. */
  src: string;
  /** Optional title shown above the controls. */
  title?: string;
  /** Show a download button linking to `src`; the value is the download filename. */
  downloadName?: string;
  /** Begin playing as soon as the source is ready. */
  autoPlay?: boolean;
  /** Localized `aria-label`s for the controls (defaults are English). */
  labels?: AudioPlayerLabels;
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
export function AudioPlayer({ src, title, downloadName, autoPlay = false, labels, className }: AudioPlayerProps) {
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

  const playLabel = playing ? (labels?.pause ?? "Pause") : (labels?.play ?? "Play");

  return (
    <div className={cn("flex flex-col gap-2 rounded-2xl border border-border bg-card p-3", className)}>
      {title && <div title={title} className="truncate text-ui font-medium">{title}</div>}
      <div className="flex items-center gap-2">
        <IconAction size="md" label={playLabel} onClick={toggle} className="rounded-full bg-hover text-foreground hover:bg-selected">
          {playing ? <Pause /> : <Play className="translate-x-px" />}
        </IconAction>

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

        <span className="shrink-0 whitespace-nowrap text-2xs tabular-nums text-muted-foreground">
          {fmtTime(current)} / {fmtTime(duration)}
        </span>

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
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => setPlaying(false)}
        onError={() => setFailed(true)}
        className="hidden"
      />
    </div>
  );
}
