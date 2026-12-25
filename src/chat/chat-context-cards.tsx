"use client";

import * as React from "react";
import { useId } from "react";
import { AlignLeft, ArrowUpRight } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { useYunUI } from "../adapters/context";
import { TextAction } from "../primitives/parts";
import { StateMessage } from "../primitives/state-message";
import { getSafeChatHref, siteName, sourceChipActionClass, sourceChipClass, SourceMark } from "./source-parts";

export { getSafeChatHref, getSafeChatImage, siteName } from "./source-parts";

/** One host-owned retrieval chunk shown beneath an answer or beside a conversation. */
export interface ContextChunk {
  id: string;
  title: string;
  body: React.ReactNode;
  source: string;
  /** A tiny tag before the source name ("PDF"). Leave it out for a page number or a plain site. */
  badge?: string;
  /** A web page's host. Without a `badge`, the source chip is marked with the site's initial (or a globe for an IP or localhost). */
  domain?: string;
  /** The card's leading mark, drawn in a rounded-square tile (a file-type icon, a globe). A generic text mark by default. */
  icon?: React.ReactNode;
  chars?: React.ReactNode;
  href?: string;
  badgeTone?: "neutral" | "info" | "success" | "warning" | "destructive";
  selected?: boolean;
  /** Host controls at the end of the card's footer (delete, pin…). */
  actions?: React.ReactNode;
}

export interface ContextCardsLabels {
  header?: React.ReactNode;
  count?: React.ReactNode;
  empty?: React.ReactNode;
  include?: string;
  exclude?: string;
  openSource?: (source: string) => string;
}

export interface ContextCardsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  chunks: readonly ContextChunk[];
  /** `compact` is for a dense list: tighter padding, no divider under the title, the body clamped to two lines. @defaultValue "comfortable" */
  density?: "comfortable" | "compact";
  /** Draw the "Retrieved context · N sources" header. Turn it off when the surrounding panel already says it. @defaultValue true */
  showHeader?: boolean;
  labels?: ContextCardsLabels;
  onSourceOpen?: (chunk: ContextChunk) => void;
  /** The host supplies the next selected value. Without this callback no Include/Exclude control is shown. */
  onSelectionChange?: (id: string, selected: boolean) => void;
}

const DEFAULT_LABELS: Required<Omit<ContextCardsLabels, "count" | "header">> & Pick<ContextCardsLabels, "header" | "count"> = {
  header: "Retrieved context",
  empty: "No retrieved context was supplied.",
  include: "Include",
  exclude: "Exclude",
  openSource: (source) => `Open ${source}`,
};

const BADGE_TONE: Record<NonNullable<ContextChunk["badgeTone"]>, string> = {
  neutral: "bg-muted text-muted-foreground",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  destructive: "bg-error-soft text-error",
};

/** Injective code-point encoding for host IDs used in DOM IDs. */
export function encodeChatId(value: string): string {
  const points = Array.from(value, (character) => character.codePointAt(0)!.toString(16));
  return points.length ? points.join("-") : "empty";
}

/**
 * Host-data adaptation of Beautiful UI's `ContextCards` primitive
 * (`reference/beautiful-ui/components/primitives/ContextCards.tsx`, MIT,
 * commit 44a274e598395ab61e7c96c26fda2758780253b7). It keeps the source
 * multi-card hierarchy while using YunUI semantic tokens and caller-owned data.
 */
export function ContextCards({
  chunks,
  density = "comfortable",
  showHeader = true,
  labels,
  className,
  onSourceOpen,
  onSelectionChange,
  ...props
}: ContextCardsProps) {
  const baseId = useId();
  const { Link } = useYunUI();
  const copy = mergeLabels(DEFAULT_LABELS, labels);
  const compact = density === "compact";
  const count = labels?.count ?? `${chunks.length} ${chunks.length === 1 ? "source" : "sources"}`;

  return (
    <div data-yunui="context-cards" className={cn("flex w-full max-w-[380px] flex-col gap-2", className)} {...props}>
      {showHeader ? (
        <div className="flex items-baseline gap-2">
          <h3 className="min-w-0 truncate text-ui font-semibold text-foreground">{copy.header}</h3>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{count}</span>
        </div>
      ) : null}

      {chunks.length === 0 ? (
        <StateMessage size="line" title={copy.empty} />
      ) : chunks.map((chunk) => {
        const titleId = `${baseId}-chunk-${encodeChatId(chunk.id)}`;
        const safeHref = getSafeChatHref(chunk.href);
        const badgeTone = BADGE_TONE[chunk.badgeTone ?? "neutral"];
        const mark = chunk.badge ? <span aria-hidden="true" className={cn("inline-flex h-3.5 min-w-3.5 shrink-0 items-center justify-center whitespace-nowrap rounded-sm px-0.5 text-2xs font-semibold leading-none", badgeTone)}>{chunk.badge}</span>
          : chunk.domain ? <SourceMark name={siteName(chunk.domain)} /> : null;
        const chip = <>{mark}<span className="max-w-[220px] truncate">{chunk.source}</span></>;
        const opens = Boolean(safeHref || onSourceOpen);
        const chipClass = cn(sourceChipClass, opens && sourceChipActionClass);
        const content = <>{chip}{opens ? <ArrowUpRight aria-hidden className="size-3 shrink-0 text-muted-foreground" /> : null}</>;

        return (
          <article key={chunk.id} aria-labelledby={titleId} data-selected={chunk.selected ? "true" : undefined} className={cn("flex min-w-0 flex-col rounded-2xl border border-border bg-card", compact ? "gap-1.5 p-3" : "gap-2 p-4", chunk.selected && "border-ring")}>
            <div className="flex min-w-0 items-center gap-2">
              <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-tile text-muted-foreground [&_svg]:size-3.5">{chunk.icon ?? <AlignLeft />}</span>
              <span id={titleId} title={chunk.title} className="min-w-0 truncate text-ui font-medium text-foreground">{chunk.title}</span>
              {chunk.chars != null ? <span className="ml-auto shrink-0 text-xs tabular-nums text-muted-foreground">{chunk.chars}</span> : null}
            </div>
            <div className="min-w-0 break-words text-ui leading-relaxed text-muted-foreground">{compact ? <div className="line-clamp-2">{chunk.body}</div> : chunk.body}</div>
            <div className="flex min-h-6 min-w-0 items-center gap-2">
              {safeHref ? (
                <Link href={safeHref.href} target={safeHref.external ? "_blank" : undefined} rel={safeHref.external ? "noopener noreferrer" : undefined} onClick={() => onSourceOpen?.(chunk)} aria-label={copy.openSource(chunk.source)} className={chipClass}>{content}</Link>
              ) : onSourceOpen ? (
                <button type="button" aria-label={copy.openSource(chunk.source)} onClick={() => onSourceOpen(chunk)} className={chipClass}>{content}</button>
              ) : (
                <span className={chipClass}>{content}</span>
              )}
              {onSelectionChange || chunk.actions ? (
                <div className="ml-auto flex shrink-0 items-center gap-1">
                  {onSelectionChange ? (
                    <TextAction aria-pressed={Boolean(chunk.selected)} aria-label={`${chunk.selected ? copy.exclude : copy.include} ${chunk.source}`} onClick={() => onSelectionChange(chunk.id, !chunk.selected)}>{chunk.selected ? copy.exclude : copy.include}</TextAction>
                  ) : null}
                  {chunk.actions}
                </div>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
