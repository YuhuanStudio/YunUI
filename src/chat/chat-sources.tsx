"use client";

import * as React from "react";
import { useId, useState } from "react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";
import { Chevron, TextAction } from "../primitives/parts";
import { getSafeChatHref, getSafeChatImage, SourceMark, sourceMarkName } from "./source-parts";
import type { StreamingSource } from "./chat-streaming-text";

export interface SourceFaviconProps {
  /** Icon URL (http/https or same-origin). Without one, or when it fails to load, a neutral globe tile shows. */
  src?: string;
  /** Pixel size of the square tile. */
  size?: number;
  /** Round the tile (stacked in the disclosure) instead of a soft square. */
  round?: boolean;
  className?: string;
}

/** A source's favicon, or a neutral globe tile when none is known; for host citation chips. */
export function SourceFavicon({ src, size = 16, round = false, className }: SourceFaviconProps) {
  return <SourceMark src={src} size={size} round={round} className={className} sized />;
}

export interface ChatSourcesLabels {
  /** The unit after the count: "sources". The count is prefixed by YunUI. */
  sources?: string;
  /** Full text of the disclosure button; overrides `${count} ${sources}`. */
  summary?: string;
}

export interface ChatSourcesProps {
  /** Cited pages, in citation order. Reuses the `StreamingText` source shape. */
  sources: readonly StreamingSource[];
  /** Controlled disclosure. Without `onOpenChange` it is read-only. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: ChatSourcesLabels;
  /** Answer actions (copy, retry, feedback) shown on the same row, before the sources control. */
  leading?: React.ReactNode;
  /**
   * A source was chosen: a plain press on its link, which is still followed, so a dialog the chat is in can close. A
   * press that opens it elsewhere (with a modifier key or the middle button) is not reported. With it a source
   * without a link is a button.
   */
  onSelect?: (source: StreamingSource) => void;
  /** The same after the sources control: actions that are out of sight most of the time leave no gap before it. */
  trailing?: React.ReactNode;
  className?: string;
}

/**
 * The answer's sources as one collapsed "N sources" control (stacked favicons + count) that opens a
 * compact list of favicon, title and domain, the way ChatGPT and Claude.ai show them. Pair it with
 * numbered `InlineCitation` markers in a `MarkdownRenderer` answer; `StreamingText` has the same
 * disclosure built in for token answers.
 */
export function ChatSources({
  sources,
  open,
  defaultOpen = false,
  onOpenChange,
  labels,
  leading,
  trailing,
  onSelect,
  className,
  ...props
}: ChatSourcesProps & Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onSelect">) {
  const baseId = useId();
  const { Link } = useYunUI();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  if (sources.length === 0) return null;
  const controlled = open !== undefined;
  const isOpen = controlled ? open : internalOpen;
  const canChange = !controlled || Boolean(onOpenChange);
  const unit = labels?.sources ?? (sources.length === 1 ? "source" : "sources");
  const summary = labels?.summary ?? `${sources.length} ${unit}`;
  // One favicon per site, up to three. Without any it is one globe: letters in a row read as a word ("DAN 3 sources"),
  // so they are kept for the opened list.
  const stack = sources.filter((source, i, all) => getSafeChatImage(source.image) && all.findIndex((other) => siteKey(other) === siteKey(source)) === i).slice(0, 3);
  const toggleId = `${baseId}-toggle`;
  const listId = `${baseId}-list`;
  const toggle = () => {
    if (!canChange) return;
    if (!controlled) setInternalOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };

  return (
    <div data-yunui="chat-sources" className={cn("w-full", className)} {...props}>
      {/* 5px out: a 24px button around a 14px glyph, and it is the glyph that lines up with the answer. */}
      <div className="-ml-[5px] flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        {leading}
        <TextAction id={toggleId} size="md" aria-expanded={isOpen} aria-controls={listId} disabled={!canChange} onClick={toggle} className="gap-1.5">
          <span className="flex">
            {stack.length
              ? stack.map((source) => <SourceMark key={source.id} src={source.image} className="ring-1 ring-background not-last:-me-1" />)
              : <SourceMark />}
          </span>
          <span className="tabular-nums">{summary}</span>
          <Chevron open={isOpen} />
        </TextAction>
        {trailing}
      </div>
      <div
        id={listId}
        role="region"
        aria-labelledby={toggleId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className="grid transition-[grid-template-rows,opacity] duration-(--dur-base) motion-reduce:transition-none"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0, transitionTimingFunction: "var(--ease-standard)" }}
      >
        <div className="min-w-0 overflow-hidden">
          <ol className="mt-1 flex flex-col">
            {sources.map((source) => {
              const safeHref = getSafeChatHref(source.href);
              const row = (
                <>
                  <SourceMark src={source.image} name={sourceMarkName(source)} />
                  <span title={source.name} className="min-w-0 flex-1 truncate">{source.name}</span>
                  {source.domain ? <span className="min-w-0 max-w-[38%] truncate text-xs font-normal text-muted-foreground">{source.domain}</span> : null}
                </>
              );
              return (
                <li key={source.id} className="min-w-0">
                  {safeHref ? (
                    <Link href={safeHref.href} target={safeHref.external ? "_blank" : undefined} rel={safeHref.external ? "noopener noreferrer" : undefined} onClick={onSelect && ((event) => {
                      if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onSelect(source);
                    })} className="dropdown-item h-8 w-full min-w-0 focus-ring-inset">{row}</Link>
                  ) : onSelect ? (
                    <button type="button" onClick={() => onSelect(source)} className="dropdown-item h-8 w-full min-w-0 text-left focus-ring-inset">{row}</button>
                  ) : (
                    <div className="flex h-8 min-w-0 items-center gap-2.5 pl-(--row-x) pr-(--row-x) text-ui text-soft">{row}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}

const siteKey = (source: StreamingSource) => (source.domain ? sourceMarkName(source) || source.domain : source.name);
