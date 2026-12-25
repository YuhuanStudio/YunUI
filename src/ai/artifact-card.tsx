"use client";

import * as React from "react";
import {
  AppWindow, AudioLines, BookMarked, ChartColumn, ClipboardCheck, Database, File, FileCode, FileDiff, FileText, Film, Globe,
  Image as ImageIcon, NotebookPen,
} from "lucide-react";
import { cn } from "../lib/cn";
import { CodeLines, type CodeLine } from "../patterns/code-block";
import { IconTile } from "../primitives/icon-tile";
import { TextAction } from "../primitives/parts";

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

/** The mark of an artifact kind in YunUI's rounded-square tile. */
export function ArtifactKindTile({ kind, size = 36, className }: { kind: ArtifactKind; size?: number; className?: string }) {
  return (
    <IconTile size={size} className={className}>
      <ArtifactKindIcon kind={kind} />
    </IconTile>
  );
}

/** One file of a change, as lines the host has marked `add`, `remove` or `context` (see `CodeBlock` `lines`). */
export interface ArtifactChange {
  name: string;
  lines: readonly CodeLine[];
}

export interface ArtifactCardProps {
  title: React.ReactNode;
  /** What it is (document, code, web, data, image…): its default mark. `icon` wins when both are given. */
  kind?: ArtifactKind;
  /** `card` (default) is a bordered card; `row` is a borderless line for a list, with a smaller mark and a hover tint. */
  variant?: "card" | "row";
  /** "Report · 12 sections" */
  meta?: React.ReactNode;
  /** A look inside, under the title: a thumbnail or a few lines. Clipped to a short block; `card` only. */
  preview?: React.ReactNode;
  /** The changed files, for `kind="diff"`: each with its counts, line numbers and marked lines. `card` only. */
  changes?: readonly ArtifactChange[];
  /** What a screen reader hears before a changed line. @defaultValue "Added:" and "Removed:" */
  changeLabels?: { added?: string; removed?: string; showAll?: (lines: number) => string };
  /** The leading mark (an icon); a document icon by default. */
  icon?: React.ReactNode;
  /** Host actions (open, export…). */
  actions?: React.ReactNode;
  onOpen?: () => void;
  openLabel?: string;
  className?: string;
}

/** A compact card for something an assistant produced or used: a document, a change, a page, a data set, an image. */
/** Lines of a change drawn before "Show all": a generated file can bring thousands. */
const LINES_SHOWN = 200;

export function ArtifactCard({ title, kind, variant = "card", meta, preview, changes, changeLabels, icon, actions, onOpen, openLabel, className }: ArtifactCardProps) {
  const row = variant === "row";
  const [all, setAll] = React.useState(false);
  const total = changes?.reduce((sum, file) => sum + file.lines.length, 0) ?? 0;
  let room = all ? Infinity : LINES_SHOWN;
  const name = typeof title === "string" ? title : undefined;
  const words = (
    <>
      <span title={name} className={cn("block truncate", row ? "text-ui font-medium" : "text-sm font-semibold")}>{title}</span>
      {meta != null && <span className="block truncate text-xs text-muted-foreground">{meta}</span>}
    </>
  );
  const head = (
    <div className={cn("flex items-center gap-3", row ? "min-h-11 px-2 py-1.5" : "p-3")}>
      <IconTile size={row ? 32 : 36}>{icon ?? (kind ? <ArtifactKindIcon kind={kind} /> : <FileText />)}</IconTile>
      {onOpen ? (
        <button type="button" onClick={onOpen} aria-label={openLabel} className="flex min-h-6 min-w-0 flex-1 flex-col justify-center rounded-md text-left focus-ring">
          {words}
        </button>
      ) : (
        <div className="min-w-0 flex-1">{words}</div>
      )}
      {actions != null && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  );
  return (
    <div
      className={cn("group min-w-0 text-foreground", row ? "rounded-xl transition-colors duration-(--dur-fast) hover:bg-hover" : "overflow-hidden rounded-2xl border border-border bg-card", className)}
      data-yunui="artifact-card"
      data-variant={variant}
    >
      {head}
      {!row && changes && changes.length > 0 && (
        <div data-yunui="artifact-changes" className="max-h-80 overflow-y-auto border-t border-hairline">
          {changes.map((file) => {
            // counts are the whole file's, the lines drawn are what is left of the card's share
            let added = 0;
            let removed = 0;
            for (const line of file.lines) {
              if (line.kind === "add") added += 1;
              else if (line.kind === "remove") removed += 1;
            }
            const shown = file.lines.length <= room ? file.lines : file.lines.slice(0, room);
            room -= shown.length;
            return (
              <section key={file.name} aria-label={file.name} className="[&+&]:border-t [&+&]:border-hairline">
                <div className="sticky top-0 z-10 flex h-8 items-center gap-3 bg-card px-3 text-xs">
                  <span title={file.name} className="min-w-0 flex-1 truncate font-mono text-soft">{file.name}</span>
                  <span className="flex shrink-0 gap-1.5 tabular-nums">
                    {added > 0 && <span className="text-success">+{added}</span>}
                    {removed > 0 && <span className="text-error">−{removed}</span>}
                  </span>
                </div>
                <pre tabIndex={0} aria-label={file.name} className="m-0 overflow-x-auto px-3 pb-2 text-xs leading-5 focus-ring-inset">
                  <CodeLines lines={shown} showLineNumbers marks={{ add: changeLabels?.added ?? "Added:", remove: changeLabels?.removed ?? "Removed:", highlight: "" }} />
                </pre>
              </section>
            );
          })}
          {!all && total > LINES_SHOWN ? (
            <div className="border-t border-hairline px-3 py-1">
              <TextAction onClick={() => setAll(true)}>{changeLabels?.showAll?.(total) ?? `Show all ${total} lines`}</TextAction>
            </div>
          ) : null}
        </div>
      )}
      {!row && preview != null && (
        <div data-yunui="artifact-preview" className="max-h-40 overflow-hidden border-t border-hairline p-3 text-xs text-muted-foreground [&_img]:w-full [&_img]:rounded-lg">
          {preview}
        </div>
      )}
    </div>
  );
}
