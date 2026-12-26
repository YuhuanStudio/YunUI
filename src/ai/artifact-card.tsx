"use client";

import * as React from "react";
import {
  AppWindow, AudioLines, BookMarked, ChartColumn, ClipboardCheck, Database, File, FileCode, FileDiff, FileText, Film, Globe,
  Image as ImageIcon, NotebookPen,
} from "lucide-react";
import { cn } from "../lib/cn";
import { CodeLines, type CodeLine } from "../patterns/code-block";
import { IconTile } from "../primitives/icon-tile";
import { MiddleCut } from "../primitives/middle-cut";
import { Chevron, TextAction } from "../primitives/parts";

/** What an assistant produced or used; picks its default mark. A kind the component does not know gets the document mark. */
export type ArtifactKind =
  | "document" | "code" | "web" | "data" | "image" | "video" | "audio" | "chart" | "file" | "diff" | "source"
  | "note" | "pack" | "quiz";

const KIND_ICON: Record<ArtifactKind, React.ComponentType> = {
  document: FileText,
  code: FileCode,
  web: AppWindow,
  data: Database,
  image: ImageIcon,
  video: Film,
  audio: AudioLines,
  chart: ChartColumn,
  file: File,
  diff: FileDiff,
  source: Globe,
  note: NotebookPen,
  pack: BookMarked,
  quiz: ClipboardCheck,
};

/** The mark of an artifact kind (a bare icon), for places that bring their own tile. */
export function ArtifactKindIcon({ kind }: { kind: ArtifactKind }) {
  // hasOwn: a kind that arrives from a server may be any string, including "constructor".
  const Icon = Object.prototype.hasOwnProperty.call(KIND_ICON, kind) ? KIND_ICON[kind] : FileText;
  return <Icon />;
}

/** The mark of an artifact kind on a ground of its own, for a grid of covers. In a row or a card an icon stands bare. */
export function ArtifactKindTile({ kind, size = 36, className }: { kind: ArtifactKind; size?: number; className?: string }) {
  return (
    // design-ok: a cover in a grid is a picture of its own, so it has a ground
    <IconTile size={size} className={className}>
      <ArtifactKindIcon kind={kind} />
    </IconTile>
  );
}

/** One file of a change. */
export interface ArtifactChange {
  /** Its path: the folder is drawn quieter than the file's own name. */
  name: string;
  /** Lines the host has marked `add`, `remove` or `context` (see `CodeBlock` `lines`). With them the file opens. */
  lines?: readonly CodeLine[];
  /** Counts, where the lines are not given or are only a part. */
  added?: number;
  removed?: number;
  /** A word beside the counts: "New", "Renamed", "Deleted". */
  tag?: React.ReactNode;
  /** Opens the file in the host instead of its lines here. */
  onOpen?: () => void;
  /** Whether its lines are drawn at first. Default: when it is the only file, or the whole change is short (60 lines). */
  defaultOpen?: boolean;
  /** Controls of this file's own, at the end of its row (open, undo…). */
  actions?: React.ReactNode;
  /** Said when the row is pointed at or focused: the full path, why it changed. */
  hint?: React.ReactNode;
}

export interface ArtifactCardProps {
  title: React.ReactNode;
  /** What it is (document, code, web, data, image…): its default mark. `icon` wins when both are given. */
  kind?: ArtifactKind;
  /** `card` (default) is a bordered card; `row` is a borderless line for a list. */
  variant?: "card" | "row";
  /** "Report · 12 sections". Stands after the title, and under it where there is no room. */
  meta?: React.ReactNode;
  /** A look inside, under the title: a thumbnail or a few lines. Clipped to a short block; `card` only. */
  preview?: React.ReactNode;
  /** The changed files, for `kind="diff"`: a row each with its counts, which opens on its lines. `card` only. */
  changes?: readonly ArtifactChange[];
  /** Files shown before "Show more". @defaultValue 5 */
  maxFiles?: number;
  /** What a screen reader hears before a changed line. @defaultValue "Added:" and "Removed:" */
  changeLabels?: { added?: string; removed?: string; showAll?: (lines: number) => string; moreFiles?: (files: number) => string; fewerFiles?: string };
  /** The leading mark (an icon); a document icon by default. */
  icon?: React.ReactNode;
  /** Host actions (open, export…). */
  actions?: React.ReactNode;
  onOpen?: () => void;
  openLabel?: string;
  className?: string;
}

// A file's hint is rare: its tooltip is fetched when a hinted row is first pointed at or focused.
const RowTip = React.lazy(() => import("../primitives/picker-tip"));

/** Lines of a change drawn before "Show all": a generated file can bring thousands. */
const LINES_SHOWN = 200;
/** A change of at most this many lines is drawn open. */
const SHORT = 60;

function counts(file: ArtifactChange) {
  let added = 0;
  let removed = 0;
  for (const line of file.lines ?? []) {
    if (line.kind === "add") added += 1;
    else if (line.kind === "remove") removed += 1;
  }
  return { added: file.added ?? added, removed: file.removed ?? removed };
}

function Counts({ added, removed }: { added: number; removed: number }) {
  if (!added && !removed) return null;
  return (
    <span className="flex shrink-0 gap-1.5 text-xs tabular-nums">
      {added > 0 && <span className="text-success">+{added}</span>}
      {removed > 0 && <span className="text-error">−{removed}</span>}
    </span>
  );
}

function ChangedFile({ file, short, labels }: { file: ArtifactChange; short: boolean; labels: ArtifactCardProps["changeLabels"] }) {
  const lines = file.lines ?? [];
  const [open, setOpen] = React.useState(file.defaultOpen ?? short);
  const [all, setAll] = React.useState(false);
  const id = React.useId();
  const folds = lines.length > 0 && !file.onOpen;
  const shown = open && folds;
  const cut = file.name.lastIndexOf("/") + 1;
  const row = (
    <>
      <span aria-hidden className="flex w-4 shrink-0 justify-center text-muted-foreground">{folds ? <Chevron open={open} /> : <File className="size-3.5" />}</span>
      {/* one string, cut in the folder: the name stays whole and the two meet at the ellipsis */}
      <MiddleCut text={file.name} tail={cut ? file.name.length - cut + 1 : 6} quietUpTo="/" className="flex-1 font-mono text-xs text-foreground" />
      {file.tag != null && <span className="shrink-0 text-xs text-muted-foreground">{file.tag}</span>}
      {/* with buttons of its own the counts stand after them, so they stay in one column with the other rows' */}
      {file.actions == null && <Counts {...counts(file)} />}
    </>
  );
  const look = "flex h-8 w-full min-w-0 items-center gap-2 rounded-xl px-3 text-left";
  const anchor = React.useRef<HTMLElement>(null);
  const [wanted, setWanted] = React.useState(false);
  const want = file.hint != null ? () => setWanted(true) : undefined;
  const said = typeof file.hint === "string" ? file.hint : undefined;
  const control = folds || file.onOpen ? (
    <button ref={anchor as React.Ref<HTMLButtonElement>} type="button" onClick={file.onOpen ?? (() => setOpen(!open))} onPointerEnter={want} onFocus={want} aria-description={said} aria-expanded={folds ? open : undefined} aria-controls={shown ? id : undefined} className={cn(look, "transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset")}>{row}</button>
  ) : <div ref={anchor as React.Ref<HTMLDivElement>} className={look} tabIndex={file.hint != null ? 0 : undefined} onPointerEnter={want} onFocus={want} aria-description={said}>{row}</div>;
  const hinted = (
    <>
      {wanted ? (
        <React.Suspense fallback={null}>
          <RowTip anchor={anchor as React.RefObject<HTMLButtonElement | null>} content={file.hint} open={false} />
        </React.Suspense>
      ) : null}
      {control}
    </>
  );
  return (
    <section aria-label={file.name}>
      {/* a file's own controls stand beside its row, never inside it */}
      {file.actions != null ? (
        <div className="flex min-w-0 items-center gap-2 pr-3">
          <div className="min-w-0 flex-1">{hinted}</div>
          <div data-yunui="artifact-file-actions" className="flex shrink-0 items-center gap-1">{file.actions}</div>
          <Counts {...counts(file)} />
        </div>
      ) : hinted}
      {shown && (
        <div id={id} className="mx-3 mb-2 mt-0.5 overflow-hidden rounded-xl bg-muted-soft">
          <pre tabIndex={0} aria-label={file.name} className="m-0 max-h-72 overflow-auto px-3 py-2 text-xs leading-5 focus-ring-inset">
            <CodeLines lines={all ? lines : lines.slice(0, LINES_SHOWN)} showLineNumbers marks={{ add: labels?.added ?? "Added:", remove: labels?.removed ?? "Removed:", highlight: "" }} />
          </pre>
          {!all && lines.length > LINES_SHOWN && <TextAction onClick={() => setAll(true)} className="mx-3 mb-1">{labels?.showAll?.(lines.length) ?? `Show all ${lines.length} lines`}</TextAction>}
        </div>
      )}
    </section>
  );
}

/** A compact card for something an assistant produced or used: a document, a change, a page, a data set, an image. */
export function ArtifactCard({ title, kind, variant = "card", meta, preview, changes, maxFiles = 5, changeLabels, icon, actions, onOpen, openLabel, className }: ArtifactCardProps) {
  const row = variant === "row";
  const files = row ? [] : changes ?? [];
  const [everyFile, setEveryFile] = React.useState(false);
  // "Show 1 more" takes the room of the one it hides
  const listed = everyFile || files.length <= maxFiles + 1 ? files : files.slice(0, maxFiles);
  const short = files.length === 1 || files.reduce((sum, file) => sum + (file.lines?.length ?? 0), 0) <= SHORT;
  const sum = files.map(counts).reduce((a, b) => ({ added: a.added + b.added, removed: a.removed + b.removed }), { added: 0, removed: 0 });
  const name = typeof title === "string" ? title : undefined;
  const words = (
    // the note stands after the title, or under it where the card is narrow
    <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
      <span title={name} className={cn("max-w-full truncate", row ? "text-ui font-medium" : "text-sm font-semibold")}>{title}</span>
      {meta != null && <span className="max-w-full truncate text-xs text-muted-foreground">{meta}</span>}
    </span>
  );
  return (
    <div
      className={cn("group min-w-0 text-foreground", row ? "rounded-xl transition-colors duration-(--dur-fast) hover:bg-hover" : "overflow-hidden rounded-2xl border border-border bg-card", className)}
      data-yunui="artifact-card"
      data-variant={variant}
    >
      <div className={cn("flex items-start gap-2", row ? "min-h-8 px-3 py-1.5" : "px-4", !row && (files.length > 0 ? "pb-1 pt-3" : "py-3"))}>
        <span aria-hidden className="flex h-5 w-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4">{icon ?? (kind ? <ArtifactKindIcon kind={kind} /> : <FileText />)}</span>
        {onOpen ? (
          <button type="button" onClick={onOpen} aria-label={openLabel} className="flex min-w-0 flex-1 rounded-md text-left focus-ring">{words}</button>
        ) : words}
        {files.length > 1 && <span className="flex h-5 items-center"><Counts {...sum} /></span>}
        {actions != null && <div className="-my-1 flex shrink-0 items-center gap-1">{actions}</div>}
      </div>
      {files.length > 0 && (
        <div data-yunui="artifact-changes" className="px-1 pb-1">
          {listed.map((file) => <ChangedFile key={file.name} file={file} short={short} labels={changeLabels} />)}
          {files.length > maxFiles + 1 && (
            // design-ok: a row of the list, set in like the files above it
            <button type="button" onClick={() => setEveryFile(!everyFile)} aria-expanded={everyFile} className="flex h-8 w-full items-center rounded-xl pl-9 pr-3 text-left text-xs text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-hover hover:text-foreground focus-ring-inset">
              {everyFile ? changeLabels?.fewerFiles ?? "Show less" : changeLabels?.moreFiles?.(files.length - listed.length) ?? `Show ${files.length - listed.length} more`}
            </button>
          )}
        </div>
      )}
      {!row && preview != null && (
        <div data-yunui="artifact-preview" className="max-h-40 overflow-hidden px-4 pb-4 pl-10 text-xs text-muted-foreground [&_img]:w-full [&_img]:rounded-xl">
          {preview}
        </div>
      )}
    </div>
  );
}
