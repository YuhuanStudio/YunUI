"use client";

import * as React from "react";
import { useDirection } from "@radix-ui/react-direction";
import { Download, Maximize2, Minimize2, X } from "lucide-react";
import { cn } from "../lib/cn";
import { downloadText, fileName } from "../lib/download";
import { useClientWidth } from "../lib/hooks";
import { fetched } from "../chat/fetched";
import { mergeLabels } from "../lib/merge-labels";
import { revealHidden } from "../lib/reveal-hidden";
import { SplitHandle } from "../lib/split-handle";
import { TableActions } from "../lib/table-actions";
import { mirrorKey, rovingIndex } from "../lib/roving";
import { MessageVersions } from "../chat/message-edit";
import { CopyButton } from "../primitives/copy-button";
import { IconAction } from "../primitives/parts";
import { ScrollFade } from "../primitives/scroll-fade";
import { Segmented } from "../primitives/segmented";
import { ArtifactKindIcon, type ArtifactKind } from "./artifact-card";
import type { ArtifactSheetProps } from "./artifact-sheet";

// only a phone or a narrow column needs it
const ArtifactSheet = fetched<ArtifactSheetProps>(() => import("./artifact-sheet").then((m) => m.ArtifactSheet));

export interface ArtifactVersion {
  id: string;
  /** The text of it: shown as source, copied and downloaded. */
  source?: string;
  /** What it looks like (rendered Markdown, a page, a picture). With both, the reader switches between them. */
  preview?: React.ReactNode;
  /** What changed, in a few words ("Shorter introduction"). */
  note?: React.ReactNode;
  /** The name a download gets; the panel's `filename` otherwise. */
  filename?: string;
  /** Still being written: its line breathes. */
  streaming?: boolean;
}

export type ArtifactView = "preview" | "source";

export interface ArtifactPanelLabels {
  /** Name of the panel for a screen reader where the title is not a string. @defaultValue "Artifact" */
  panel?: string;
  preview?: string;
  source?: string;
  view?: string;
  versions?: string;
  /** What a screen reader hears, and each line's tooltip. @defaultValue "Version 3 of 3" */
  version?: (at: number, count: number) => string;
  /** The words beside the lines. @defaultValue "Version 3" */
  versionName?: (at: number) => string;
  previousVersion?: string;
  nextVersion?: string;
  copy?: string;
  copied?: string;
  copyFailed?: string;
  download?: string;
  expand?: string;
  collapse?: string;
  close?: string;
  /** Name of the handle that changes the width. */
  resize?: string;
}

const DEFAULT_LABELS: Required<ArtifactPanelLabels> = {
  panel: "Artifact",
  preview: "Preview",
  source: "Source",
  view: "View",
  versions: "Versions",
  version: (at, count) => `Version ${at} of ${count}`,
  versionName: (at) => `Version ${at}`,
  previousVersion: "Previous version",
  nextVersion: "Next version",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  download: "Download",
  expand: "Full width",
  collapse: "Back to side by side",
  close: "Close",
  resize: "Resize panel",
};

export interface ArtifactPanelProps {
  /**
   * Open from the start, it stands beside the thread; where it would be a sheet over everything it stays away and
   * `onOpenChange(false)` says so, until the reader asks for it. @defaultValue true
   */
  open?: boolean;
  /** With it the panel has a close button, and Escape inside it closes. */
  onOpenChange?: (open: boolean) => void;
  title: React.ReactNode;
  /** Quiet words after the title ("Document"). */
  meta?: React.ReactNode;
  kind?: ArtifactKind;
  icon?: React.ReactNode;
  /** Oldest first. */
  versions: readonly ArtifactVersion[];
  /** Left out, the newest is shown, and so is each newer one as it comes, until the reader goes back. */
  version?: string;
  defaultVersion?: string;
  onVersionChange?: (id: string) => void;
  view?: ArtifactView;
  defaultView?: ArtifactView;
  onViewChange?: (view: ArtifactView) => void;
  /** Width beside the thread, in px. The thread always keeps 320. @defaultValue 480 */
  width?: number;
  defaultWidth?: number;
  onWidthChange?: (width: number) => void;
  /** Over the whole space, thread included. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  filename?: string;
  /** Instead of the download of `source` as a file. */
  onDownload?: (version: ArtifactVersion) => void;
  /** The host's own actions, before copy and download. */
  actions?: React.ReactNode;
  labels?: ArtifactPanelLabels;
  /**
   * The thread. The panel then opens beside it, or over it as a sheet where the space is under 660px. Without it the
   * panel is the whole thing.
   */
  children?: React.ReactNode;
  className?: string;
}

const MIN_PANEL = 320;
const MIN_THREAD = 320;
const GAP = 12;
const STEP = 16;
/** Up to this many versions each has a line of its own; past it they are stepped through. */
const LINES = 12;

/* ---------- source ---------- */

const RUN = 200;
const wide = /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]/g;

/** The text with its line numbers. Two text nodes for two hundred lines, and runs out of sight are not drawn. */
const Source = React.memo(function Source({ text, label }: { text: string; label: string }) {
  const lines = React.useMemo(() => revealHidden(text.replace(/\t/g, "  ").replace(/\r\n?/g, "\n").replace(/\n$/, "")).split("\n"), [text]);
  const longest = React.useMemo(() => lines.reduce((most, line) => (line.length * 2 <= most ? most : Math.max(most, line.length + (line.match(wide)?.length ?? 0))), 0), [lines]);
  const digits = Math.max(2, String(lines.length).length);
  const parts: React.ReactNode[] = [];
  for (let at = 0; at < lines.length; at += RUN) {
    const some = lines.slice(at, at + RUN);
    parts.push(
      <div key={at} className="flex" style={{ contentVisibility: "auto", containIntrinsicBlockSize: `auto ${some.length * 20}px` }}>
        <pre aria-hidden className="m-0 shrink-0 select-none pe-4 text-right text-muted-foreground" style={{ width: `calc(${digits}ch + 1rem)` }}>{some.map((_, i) => at + i + 1).join("\n")}</pre>
        <pre className="m-0 text-foreground">{some.join("\n")}</pre>
      </div>,
    );
  }
  return (
    <div dir="ltr" role="group" aria-label={label} className="px-4 pb-4 pt-1 font-mono text-xs leading-5 [&_pre]:text-xs [&_pre]:leading-5" style={{ minWidth: `calc(${longest + digits}ch + 3rem)` }}>
      {parts}
    </div>
  );
});

/* ---------- versions ---------- */

/**
 * One short line a version, the one on screen in ink: how many there are and which this is, without a number to read.
 * Lines are radios, stepped through with the arrows.
 */
function VersionLines({ versions, at, onChange, labels }: { versions: readonly ArtifactVersion[]; at: number; onChange: (at: number) => void; labels: Required<ArtifactPanelLabels> }) {
  const direction = useDirection();
  return (
    <div
      role="radiogroup"
      aria-label={labels.versions}
      className="flex shrink-0 items-center"
      onKeyDown={(event) => {
        const next = rovingIndex(mirrorKey(event.key, direction), at, versions.length, "both");
        if (next === null) return;
        event.preventDefault();
        onChange(next);
        event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
      }}
    >
      {versions.map((each, i) => (
        <button
          key={each.id}
          type="button"
          role="radio"
          aria-checked={i === at}
          aria-label={labels.version(i + 1, versions.length)}
          title={typeof each.note === "string" ? `${labels.version(i + 1, versions.length)}: ${each.note}` : labels.version(i + 1, versions.length)}
          tabIndex={i === at ? 0 : -1}
          onClick={() => onChange(i)}
          className="group/line flex h-6 w-6 items-center justify-center rounded-full focus-ring-inset"
        >
          <span
            aria-hidden
            className={cn(
              "h-(--line) w-3.5 rounded-(--line-end) transition-opacity duration-(--dur-fast) motion-reduce:transition-none",
              // the others are neutral: a faint brand colour is lost on black
              i === at ? "bg-(--line-ink)" : "bg-muted-foreground opacity-40 group-hover/line:opacity-80",
              each.streaming && "motion-safe:animate-pulse",
            )}
          />
        </button>
      ))}
    </div>
  );
}

/* ---------- the panel ---------- */

function useHeld<T>(given: T | undefined, first: T, onChange: ((value: T) => void) | undefined) {
  const [own, setOwn] = React.useState(first);
  return [
    given ?? own,
    (next: T) => {
      setOwn(next);
      onChange?.(next);
    },
  ] as const;
}

/**
 * What an assistant made, opened beside the thread that made it: its versions, preview or source, copy, download,
 * full width and close. The thread is not rebuilt and keeps its place when the panel opens, closes or is dragged.
 */
export function ArtifactPanel({ open = true, onOpenChange, title, meta, kind, icon, versions, version, defaultVersion, onVersionChange, view: givenView, defaultView = "preview", onViewChange, width: givenWidth, defaultWidth = 480, onWidthChange, expanded: givenExpanded, defaultExpanded = false, onExpandedChange, filename, onDownload, actions, labels, children, className }: ArtifactPanelProps) {
  const words = mergeLabels(DEFAULT_LABELS, labels);
  const [view, setView] = useHeld<ArtifactView>(givenView, defaultView, onViewChange);
  const [width, setWidth] = useHeld(givenWidth, defaultWidth, onWidthChange);
  const [expanded, setExpanded] = useHeld(givenExpanded, defaultExpanded, onExpandedChange);

  // `null` follows the newest; going to the newest by hand takes it up again
  const [picked, setPicked] = React.useState(defaultVersion ?? null);
  const wanted = version ?? picked;
  const found = wanted === null ? -1 : versions.findIndex((each) => each.id === wanted);
  const at = found < 0 ? versions.length - 1 : found;
  const shown = versions[at];
  const show = (next: number) => {
    const chosen = versions[next];
    if (!chosen) return;
    setPicked(next === versions.length - 1 ? null : chosen.id);
    onVersionChange?.(chosen.id);
  };

  const box = React.useRef<HTMLDivElement>(null);
  const beside = children !== undefined;
  const room = useClientWidth(box, beside);
  const sheet = beside && room > 0 && room < MIN_PANEL + MIN_THREAD + GAP;
  const most = Math.max(MIN_PANEL, (room || MIN_THREAD + GAP + width) - MIN_THREAD - GAP);
  const held = Math.round(Math.min(most, Math.max(MIN_PANEL, width)));
  const full = beside && !sheet && open && expanded;
  // a page that begins under a sheet nobody asked for is a page one cannot use
  const [unasked, setUnasked] = React.useState(open && onOpenChange !== undefined);
  React.useEffect(() => {
    if (!unasked || !room) return;
    if (sheet && open) onOpenChange?.(false);
    setUnasked(false);
  });

  const panel = React.useRef<HTMLElement>(null);
  const slot = React.useRef<HTMLDivElement>(null);
  const opener = React.useRef<HTMLElement | null>(null);
  // inside a shadow root the document only knows the root's host
  const focused = () => (box.current?.getRootNode() as Document | ShadowRoot | undefined)?.activeElement as HTMLElement | null | undefined;
  React.useEffect(() => {
    if (open && !sheet) opener.current = focused() ?? null;
  }, [open, sheet]);
  /** Focus that was in the panel goes back to the card that is open in it, not to the top of the page. */
  const close = () => {
    if (panel.current?.contains(focused() ?? null)) {
      // a press does not focus a button in Safari, so the card that says it is open comes first
      (box.current?.querySelector<HTMLElement>('[data-yunui="artifact-card"] [aria-current="true"]') ?? opener.current)?.focus({ preventScroll: true });
    }
    onOpenChange?.(false);
  };


  const views = shown?.preview != null && shown.source !== undefined;
  const showing: ArtifactView = !views ? (shown?.preview != null ? "preview" : "source") : view;
  const name = typeof title === "string" ? title : words.panel;
  const many = versions.length > 1;

  const content = shown === undefined ? null : showing === "source" && shown.source !== undefined ? (
    <Source text={shown.source} label={words.source} />
  ) : (
    // the panel has its own copy and download: a table in it offers none
    <TableActions.Provider value={false}>
      <div className="px-4 pb-4 pt-1 text-sm text-foreground [&_img]:max-w-full [&_img]:rounded-xl">{shown.preview}</div>
    </TableActions.Provider>
  );

  const tools = shown === undefined ? null : (
    <>
      {actions}
      {shown.source !== undefined && <CopyButton iconOnly size="md" value={shown.source} labels={{ copy: words.copy, copied: words.copied, failed: words.copyFailed }} />}
      {(onDownload || shown.source !== undefined) && (
        <IconAction size="md" label={words.download} onClick={() => (onDownload ? onDownload(shown) : downloadText(shown.source ?? "", shown.filename ?? filename ?? fileName(name, "txt")))}>
          <Download aria-hidden />
        </IconAction>
      )}
    </>
  );

  const switcher = views ? (
    <Segmented<ArtifactView> aria-label={words.view} value={view} onChange={setView} options={[{ value: "preview", label: words.preview }, { value: "source", label: words.source }]} className="shrink-0" />
  ) : null;

  const history = many ? (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      {versions.length <= LINES ? (
        <VersionLines versions={versions} at={at} onChange={show} labels={words} />
      ) : (
        <MessageVersions index={at} count={versions.length} onChange={show} labels={{ group: words.versions, previous: words.previousVersion, next: words.nextVersion }} />
      )}
      {/* the words change in place: which one, and quietly what it changed */}
      <span aria-live="polite" aria-atomic="true" className="flex min-w-0 text-xs" title={typeof shown?.note === "string" ? shown.note : undefined}>
        <span key={shown?.id} className="yunui-swap-in flex min-w-0 items-baseline gap-1.5">
          <span aria-hidden className="shrink-0 font-medium tabular-nums text-soft">{words.versionName(at + 1)}</span>
          <span className="sr-only">{words.version(at + 1, versions.length)}</span>
          {shown?.note != null && <span className="min-w-0 truncate text-muted-foreground">{shown.note}</span>}
        </span>
      </span>
    </div>
  ) : null;

  const scroll = (
    // a new version or view starts at its top; a version still being written keeps its place
    <ScrollFade key={`${shown?.id}:${showing}`} role="group" aria-label={name} className="min-h-0 flex-1 overflow-x-auto">
      {content}
    </ScrollFade>
  );

  const head = (
    <>
      <div className="flex items-start gap-2 py-2 ps-4 pe-2">
        <span aria-hidden className="mt-1 flex h-5 w-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4">{icon ?? <ArtifactKindIcon kind={kind ?? "document"} />}</span>
        <div className="mt-1 flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
          <h2 title={typeof title === "string" ? title : undefined} className="m-0 max-w-full truncate text-sm font-semibold leading-5 text-foreground">{title}</h2>
          {meta != null && <span className="max-w-full truncate text-xs text-muted-foreground">{meta}</span>}
        </div>
        <div className="flex shrink-0 items-center">
          {tools}
          {beside && (
            <IconAction size="md" label={full ? words.collapse : words.expand} aria-pressed={full} onClick={() => setExpanded(!expanded)}>
              {full ? <Minimize2 aria-hidden /> : <Maximize2 aria-hidden />}
            </IconAction>
          )}
          {onOpenChange && (
            <IconAction size="md" label={words.close} onClick={close}>
              <X aria-hidden />
            </IconAction>
          )}
        </div>
      </div>
      {(history || switcher) && (
        <div className="flex min-h-9 items-center justify-between gap-3 pb-2 ps-3 pe-4">
          {history ?? <span />}
          {switcher}
        </div>
      )}
    </>
  );

  const card = (
    <section
      ref={panel}
      aria-label={name}
      data-yunui="artifact-panel"
      data-expanded={full || undefined}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !onOpenChange || event.defaultPrevented) return;
        event.stopPropagation();
        close();
      }}
      className={cn("flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-foreground", full ? "absolute inset-0 z-20" : "h-full w-full", !beside && className)}
    >
      {head}
      {scroll}
    </section>
  );

  if (!beside) return open ? card : null;

  return (
    <div ref={box} data-yunui="artifact-workspace" data-open={open || undefined} className={cn("relative flex h-full min-h-0 w-full min-w-0", className)}>
      {/* under a full width panel it keeps its width, so nothing in it is set anew */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col" inert={full || undefined}>{children}</div>
      {open && !sheet && (
        <>
          <SplitHandle
            label={words.resize}
            value={held}
            min={MIN_PANEL}
            max={most}
            grow={-1}
            rest={defaultWidth}
            onLive={(next) => {
              slot.current?.removeAttribute("data-glide");
              if (slot.current) slot.current.style.width = `${next}px`;
            }}
            // a key or a double press moves it; what a hand has dragged is already there
            onCommit={(next) => { if (next !== held) slot.current?.setAttribute("data-glide", ""); setWidth(next); }}
            onReset={() => { slot.current?.setAttribute("data-glide", ""); setWidth(defaultWidth); }}
            disabled={full}
            style={{ width: GAP }}
          />
          <div ref={slot} onTransitionEnd={(event) => event.currentTarget.removeAttribute("data-glide")} className="min-h-0 shrink-0 animate-in fade-in-0 duration-(--dur-base) motion-reduce:animate-none transition-none motion-safe:data-glide:transition-[width] motion-safe:data-glide:ease-(--ease-standard)" style={{ width: held }}>
            {card}
          </div>
        </>
      )}
      {sheet && (
        <ArtifactSheet
          open={open && !unasked}
          onClose={() => onOpenChange?.(false)}
          title={name}
          description={typeof meta === "string" ? meta : undefined}
          closeLabel={words.close}
          history={history}
          switcher={switcher}
          tools={tools}
        >
          {content}
        </ArtifactSheet>
      )}
    </div>
  );
}
