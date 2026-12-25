"use client";

import * as React from "react";
import { useId, useState } from "react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";
import { getSafeChatHref } from "./chat-context-cards";
import { Globe } from "lucide-react";
import { type StreamingSource } from "./chat-streaming-text";
import { getSafeChatImage } from "./chat-context-cards";

export interface SourceFaviconProps {
  /** Icon URL (http/https or same-origin). Without one, or when it fails to load, a neutral globe tile shows. */
  src?: string;
  /** Pixel size of the square tile. */
  size?: number;
  /** Round the tile (stacked in the disclosure) instead of a soft square. */
  round?: boolean;
  className?: string;
}

/** A source's favicon, or a neutral globe tile when none is known; shared by `ChatSources` and host citation chips. */
export function SourceFavicon({ src, size = 16, round = false, className }: SourceFaviconProps) {
  const { Image } = useYunUI();
  const [failed, setFailed] = useState<string>();
  const image = getSafeChatImage(src);
  const tile = cn("shrink-0 bg-muted", round ? "rounded-full" : "rounded-[4px]", className);
  return image && failed !== image ? (
    <Image src={image} alt="" width={size} height={size} className={cn("source-avatar", tile)} style={{ width: size, height: size }} onError={() => setFailed(image)} />
  ) : (
    <span aria-hidden="true" className={cn("inline-flex items-center justify-center text-muted-foreground", tile)} style={{ width: size, height: size }}>
      <Globe style={{ width: size * 0.7, height: size * 0.7 }} />
    </span>
  );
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
  className,
  ...props
}: ChatSourcesProps & Omit<React.HTMLAttributes<HTMLDivElement>, "children">) {
  const baseId = useId();
  const { Link } = useYunUI();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  if (sources.length === 0) return null;
  const controlled = open !== undefined;
  const isOpen = controlled ? open : internalOpen;
  const canChange = !controlled || Boolean(onOpenChange);
  const unit = labels?.sources ?? (sources.length === 1 ? "source" : "sources");
  const summary = labels?.summary ?? `${sources.length} ${unit}`;
  // Overlapping tiles only read when each has its own icon; without icons one neutral globe stands for them all.
  const iconed = sources.filter((source) => getSafeChatImage(source.image)).slice(0, 4);
  const toggleId = `${baseId}-toggle`;
  const listId = `${baseId}-list`;
  const toggle = () => {
    if (!canChange) return;
    if (!controlled) setInternalOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };

  return (
    <div data-yunui="chat-sources" className={cn("w-full", className)} {...props}>
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        {leading}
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
          {iconed.length > 0 ? (
            iconed.map((source) => <SourceFavicon key={source.id} src={source.image} size={16} round className="ring-2 ring-background" />)
          ) : (
            <SourceFavicon round size={16} />
          )}
        </span>
        <span>{summary}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("transition-transform", isOpen && "rotate-180")}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      </div>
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
          <ol className="mt-1 flex flex-col">
            {sources.map((source) => {
              const safeHref = getSafeChatHref(source.href);
              const row = (
                <>
                  <SourceFavicon src={source.image} size={16} />
                  <span className="min-w-0 truncate text-[13px] text-foreground">{source.name}</span>
                  {source.domain ? <span className="ml-auto shrink-0 pl-3 text-[12px] text-muted-foreground">{source.domain}</span> : null}
                </>
              );
              const rowClass = "flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors";
              return (
                <li key={source.id}>
                  {safeHref ? (
                    <Link href={safeHref.href} target={safeHref.external ? "_blank" : undefined} rel={safeHref.external ? "noopener noreferrer" : undefined} className={cn(rowClass, "hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}>{row}</Link>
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
