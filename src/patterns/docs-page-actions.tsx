"use client";

import { ExternalLink, FileText } from "lucide-react";
import { useState, useCallback, useEffect, useRef } from "react";
import { useCopy } from "../lib/use-copy";
import { CopyAction } from "../primitives/copy-action";
import { TextAction } from "../primitives/parts";

// The look of `TextAction`, for the two of these that are links.
const linkClass =
  "inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 text-2xs font-medium text-muted-foreground no-underline transition-colors hover:bg-hover hover:text-foreground focus-ring";

export interface LLMCopyButtonProps {
  markdownUrl: string;
  /**
   * Every string this renders. The library ships no copy of its own — these
   * defaults exist only so the component is usable untranslated.
   */
  labels?: { copy?: string; copied?: string; title?: string };
}

export function LLMCopyButton({ markdownUrl, labels }: LLMCopyButtonProps) {
  const { state, copy } = useCopy();
  const copied = state === "copied";

  const handleCopy = useCallback(async () => {
    let text = window.location.origin + markdownUrl;
    try {
      const res = await fetch(markdownUrl);
      // A 404 page is not the document: copy the address instead.
      if (res.ok) text = await res.text();
    } catch {
      // Offline or blocked: the address still helps.
    }
    await copy(text);
  }, [markdownUrl, copy]);

  return (
    <CopyAction copied={copied} onClick={handleCopy} title={labels?.title ?? "Copy as Markdown for LLM"}>
      {copied ? (labels?.copied ?? "Copied") : (labels?.copy ?? "Copy")}
    </CopyAction>
  );
}

export interface ViewOptionsProps {
  markdownUrl: string;
  githubUrl?: string;
  /** Every string this renders; defaults keep it usable untranslated. */
  labels?: { markdown?: string; markdownTitle?: string; github?: string; githubTitle?: string };
}

export function ViewOptions({ markdownUrl, githubUrl, labels }: ViewOptionsProps) {
  return (
    <>
      <a
        href={markdownUrl}
        target="_blank"
        rel="noreferrer noopener"
        className={linkClass}
        title={labels?.markdownTitle ?? "View as Markdown"}
      >
        <FileText className="size-3" />
        {labels?.markdown ?? "Markdown"}
      </a>
      {githubUrl && (
        <a
          href={githubUrl}
          target="_blank"
          rel="noreferrer noopener"
          className={linkClass}
          title={labels?.githubTitle ?? "Edit on GitHub"}
        >
          <ExternalLink className="size-3" />
          {labels?.github ?? "GitHub"}
        </a>
      )}
    </>
  );
}
