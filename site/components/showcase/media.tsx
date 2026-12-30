"use client";

import { AudioPlayerDemo, MediaGalleryDemo, WaveformDemo } from "@/components/docs/late-demos";
import { AudioPlayer } from "yunui/patterns";
import { Demo, Section } from "./parts";

export function MediaSection() {
  return (
      <Section id="media" title="Media">
        <Demo id="audioplayer" title="AudioPlayer" description="A controls bar around an HTML5 audio element — play/pause, seek, time, download. For TTS output and ASR inputs.">
          <AudioPlayerDemo />
        </Demo>
        <Demo id="waveform" title="Waveform" description="The seek bar as the shape of the sound, and live levels while recording; one path, not hundreds of elements.">
          <WaveformDemo />
        </Demo>
        <Demo id="media-gallery" title="Media Gallery" description="A unified grid/list of generated media results with per-item status, progress, expiry handling, and download/delete/preview controls.">
          <MediaGalleryDemo />
        </Demo>
      </Section>
  );
}
