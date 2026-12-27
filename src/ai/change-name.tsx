"use client";

// The start of a changed file's row, the same in a list of changes and under review. Not exported from the package.
import type { ReactNode } from "react";
import { File, FileInput, FileMinus, FilePlus } from "lucide-react";
import { cn } from "../lib/cn";
import { MiddleCut } from "../primitives/middle-cut";
import { Chevron } from "../primitives/parts";
import type { ArtifactChange } from "./artifact-card";

const MARK = { added: FilePlus, deleted: FileMinus, renamed: FileInput, modified: File } as const;

/** The mark, the name, the arrow behind it and the tag: one line at every width. The row's left edge is the line's. */
export function ChangeName({ file, open, beside }: { file: ArtifactChange; open?: boolean; beside?: ReactNode }) {
  // a host may hand on a word of its own ("conflicted"): a plain file, and the tag says it
  const known = file.status !== undefined && file.status !== "modified" && Object.keys(MARK).includes(file.status);
  const Mark = known ? MARK[file.status!] : File;
  const cut = file.name.lastIndexOf("/") + 1;
  return (
    <>
      <span aria-hidden className="flex w-4 shrink-0 justify-center text-muted-foreground"><Mark className="size-3.5" /></span>
      <span className="flex min-w-0 flex-1 items-center gap-1">
        {/* a path reads left to right; in a right-to-left card it still starts from the card's start */}
        <span dir="ltr" className="min-w-0">
          <MiddleCut text={file.name} tail={cut ? file.name.length - cut + 1 : 6} quietUpTo="/" className="font-mono text-xs text-foreground" />
        </span>
        {open !== undefined && <Chevron open={open} />}
      </span>
      {/* where the card is narrow the mark says it; without a mark for it the word stays and the name gives way */}
      {file.tag != null && <span className={cn("shrink-0 text-xs text-muted-foreground", known && "@max-[28rem]/card:sr-only")}>{file.tag}</span>}
      {beside}
    </>
  );
}

/** Lines added and taken away. */
export function Counts({ added, removed }: { added: number; removed: number }) {
  if (!added && !removed) return null;
  return (
    <span className="flex shrink-0 gap-1.5 text-xs tabular-nums">
      {added > 0 && <span className="text-success">+{added}</span>}
      {removed > 0 && <span className="text-error">−{removed}</span>}
    </span>
  );
}
