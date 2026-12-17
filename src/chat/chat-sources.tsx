"use client";

import * as React from "react";
import { useId, useState } from "react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";
import { getSafeChatHref } from "./chat-context-cards";
import { SourceImage, type StreamingSource } from "./chat-streaming-text";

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
  className,
  ...props
}: ChatSourcesProps & Omit<React.HTMLAttributes<HTMLDivElement>, "children">) {
  const baseId = useId();
  const { Image, Link } = useYunUI();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  if (sources.length === 0) return null;
  const controlled = open !== undefined;
  const isOpen = controlled ? open : internalOpen;
  const canChange = !controlled || Boolean(onOpenChange);
  const unit = labels?.sources ?? (sources.length === 1 ? "source" : "sources");
  const summary = labels?.summary ?? `${sources.length} ${unit}`;
  const toggleId = `${baseId}-toggle`;
  const listId = `${baseId}-list`;
  const toggle = () => {
    if (!canChange) return;
    if (!controlled) setInternalOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };

  return (
    <div data-yunui="chat-sources" className={cn("w-full", className)} {...props}>
      <button
        id={toggleId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        disabled={!canChange}
        onClick={toggle}
        className="flex min-h-7 items-center gap-1.5 rounded-md px-1.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="flex -space-x-1">
          {sources.slice(0, 4).map((source) => (
            <SourceImage key={source.id} Image={Image} source={source} compact />
          ))}
        </span>
        <span>{summary}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("transition-transform", isOpen && "rotate-180")}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div
        id={listId}
        role="region"
        aria-labelledby={toggleId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className="grid transition-[grid-template-rows,opacity] duration-(--dur-slow)"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0, transitionTimingFunction: "var(--ease-standard)" }}
      >
        <div className="overflow-hidden">
          <ol className="mt-1.5 flex flex-col rounded-lg border border-border bg-muted/40 p-1">
            {sources.map((source, index) => {
              const safeHref = getSafeChatHref(source.href);
              const row = (
                <>
                  <span aria-hidden="true" className="w-4 shrink-0 text-right font-mono text-[10.5px] tabular-nums text-muted-foreground">{index + 1}</span>
                  <SourceImage Image={Image} source={source} />
                  <span className="min-w-0 truncate">{source.name}</span>
                  {source.domain ? <span className="ml-auto min-w-0 shrink-0 truncate font-mono text-[10.5px] text-muted-foreground">{source.domain}</span> : null}
                </>
              );
              const rowClass = "flex min-h-8 items-center gap-2 rounded-md px-1.5 py-1 text-[12px] text-muted-foreground transition-colors";
              return (
                <li key={source.id}>
                  {safeHref ? (
                    <Link href={safeHref.href} target={safeHref.external ? "_blank" : undefined} rel={safeHref.external ? "noopener noreferrer" : undefined} className={cn(rowClass, "hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}>{row}</Link>
                  ) : (
                    <div className={rowClass}>{row}</div>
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
