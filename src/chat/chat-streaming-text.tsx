"use client";

import * as React from "react";
import { useEffect, useId, useRef, useState } from "react";
import { Copy, RotateCw, ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { useYunUI } from "../adapters/context";
import { SuggestionList } from "./suggestion-list";
import { encodeChatId } from "./chat-context-cards";
import { ChatSources } from "./chat-sources";
import { IconAction } from "../primitives/parts";
import { getSafeChatHref, siteName, sourceChipActionClass, sourceChipClass, SourceMark, sourceMarkName } from "./source-parts";

/** A host-supplied piece of answer text. Text is rendered verbatim, including whitespace. */
export interface StreamingToken {
  id?: string;
  text: string;
  /** Render a source chip at this position. Resolve it with `sourceId`. */
  cite?: boolean;
  sourceId?: string;
}

/** A host-supplied citation source. `id` is a stable key referenced by citation tokens. */
export interface StreamingSource {
  id: string;
  name: string;
  domain?: string;
  href?: string;
  image?: string;
}

export type StreamingAction = "copy" | "retry" | "positive" | "negative";
export type StreamingTextState = "streaming" | "complete" | "error" | "cancelled" | "empty";

export interface StreamingTextLabels {
  sources?: string;
  followUps?: string;
  actions?: string;
  copyAnswer?: string;
  /** The retry action. @defaultValue "Regenerate", or "Retry" after a failed or stopped answer */
  retryAnswer?: string;
  positiveFeedback?: string;
  negativeFeedback?: string;
  streaming?: string;
  error?: string;
  cancelled?: string;
  empty?: string;
}

export interface StreamingTextProps {
  /** Exact host-provided token sequence. YunUI does not insert or normalize whitespace. */
  content: readonly StreamingToken[];
  sources?: readonly StreamingSource[];
  followUps?: readonly string[];
  state?: StreamingTextState;
  /** Optional host-controlled prefix length while streaming. */
  visibleCount?: number;
  /** Controlled source disclosure. Without `onSourcesOpenChange`, it is read-only. */
  sourcesOpen?: boolean;
  defaultSourcesOpen?: boolean;
  onSourcesOpenChange?: (open: boolean) => void;
  labels?: StreamingTextLabels;
  onAction?: (action: StreamingAction) => void;
  onFollowUp?: (text: string, index: number) => void;
  /**
   * Render the visible answer text yourself (e.g. with `MarkdownRenderer` from
   * `@yuhuanowo/yunui/content`). Receives the visible tokens' text joined in
   * order. A citation token whose `sourceId` resolves is written into that text
   * as a fragment link `[label](#yunui-cite-<id>)` (see `citationHref` /
   * `parseCitationHref`), so a Markdown renderer can draw it as an
   * `InlineCitation` through `renderLink`. Defaults to plain pre-wrapped text.
   */
  renderContent?: (text: string) => React.ReactNode;
  /**
   * `hover` keeps the action row out of the way until the pointer is over the
   * message (or focus is inside it); touch screens always show it. @defaultValue "always"
   */
  revealActions?: "always" | "hover";
  /** Extra host controls at the end of the action row (e.g. a details popover). */
  extraActions?: React.ReactNode;
  /** Controls under the message when `state` is `error` or `cancelled` (e.g. a retry button). */
  errorActions?: React.ReactNode;
  className?: string;
}

/** The fragment href a citation token takes in `renderContent` mode. */
export const citationHref = (sourceId: string) => `#yunui-cite-${encodeURIComponent(sourceId)}`;
/** The source id inside a `citationHref`, or `undefined` for any other href. */
export function parseCitationHref(href?: string): string | undefined {
  if (!href?.startsWith("#yunui-cite-")) return undefined;
  try {
    return decodeURIComponent(href.slice("#yunui-cite-".length));
  } catch {
    return undefined;
  }
}

const DEFAULT_LABELS: Required<StreamingTextLabels> = {
  sources: "sources",
  followUps: "Follow-ups",
  actions: "Answer actions",
  copyAnswer: "Copy answer",
  retryAnswer: "Regenerate",
  positiveFeedback: "Helpful",
  negativeFeedback: "Not helpful",
  streaming: "Answer is streaming",
  error: "This answer could not be completed.",
  cancelled: "Generation cancelled.",
  empty: "No answer was returned.",
};

const ACTIONS = [
  { action: "copy", label: "copyAnswer", Icon: Copy },
  { action: "retry", label: "retryAnswer", Icon: RotateCw },
  { action: "positive", label: "positiveFeedback", Icon: ThumbsUp },
  { action: "negative", label: "negativeFeedback", Icon: ThumbsDown },
] as const;

/**
 * Host-controlled adaptation of Beautiful UI's `StreamingText` primitive
 * (`reference/beautiful-ui/components/primitives/StreamingText.tsx`, MIT,
 * commit 44a274e598395ab61e7c96c26fda2758780253b7). It retains the source
 * citation, action, source-list and follow-up layout; the host owns content,
 * state, source identities and every action callback. It has no timers.
 */
export function StreamingText({
  content,
  sources = [],
  followUps = [],
  state = "complete",
  visibleCount,
  sourcesOpen,
  defaultSourcesOpen = false,
  onSourcesOpenChange,
  labels,
  onAction,
  onFollowUp,
  renderContent,
  revealActions = "always",
  extraActions,
  errorActions,
  className,
}: StreamingTextProps) {
  const baseId = useId();
  const { Link } = useYunUI();
  const sourceUnit = labels?.sources ?? (sources.length === 1 ? "source" : "sources");
  // the same action everywhere: "Regenerate", and "Retry" only when there was a failure to retry
  const label = mergeLabels(DEFAULT_LABELS, { ...labels, retryAnswer: labels?.retryAnswer ?? (state === "error" || state === "cancelled" ? "Retry" : undefined), sources: sourceUnit });
  const isComplete = state === "complete";
  const count = state === "error" || state === "cancelled"
    ? content.length
    : Math.max(0, Math.min(Number.isFinite(visibleCount) ? Math.floor(visibleCount!) : content.length, content.length));
  const visibleContent = content.slice(0, count);
  // Chunks that arrive while streaming fade in (opacity + 1.5px blur, 160 ms); what was already on
  // screen, and a stream that is mounted late, never replays. Keys stay stable so nothing remounts.
  const settledRef = useRef(count);
  const settled = settledRef.current;
  useEffect(() => {
    settledRef.current = count;
  });
  const fadeFrom = state === "streaming" ? settled : Number.POSITIVE_INFINITY;
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  /** A citation, or a token still fading in. */
  const piece = (token: (typeof content)[number], index: number) => {
    if (token.cite || token.sourceId) {
      const source = token.sourceId ? sourceById.get(token.sourceId) : undefined;
      const tokenKey = token.id ? `${baseId}-token-id-${encodeChatId(token.id)}` : `${baseId}-token-index-${index}`;
      if (!source) return token.text ? <span key={tokenKey}>{token.text}</span> : null;
      const safeHref = getSafeChatHref(source.href);
      const sourceLabel = source.domain || source.name;
      const mark = <SourceMark src={source.image} name={sourceMarkName(source)} />;
      const chipClass = cn(sourceChipClass, "mx-1 align-middle");
      return safeHref ? (
        <Link key={tokenKey} href={safeHref.href} target={safeHref.external ? "_blank" : undefined} rel={safeHref.external ? "noopener noreferrer" : undefined} aria-label={`${source.name} (${sourceLabel})`} className={cn(chipClass, sourceChipActionClass)}>{token.text ? <span>{token.text}</span> : null}{mark}<span className="max-w-40 truncate">{sourceLabel}</span></Link>
      ) : (
        <span key={tokenKey} className={chipClass}>{token.text ? <span>{token.text}</span> : null}{mark}<span className="sr-only">{source.name}</span><span className="max-w-40 truncate">{sourceLabel}</span></span>
      );
    }
    return <span key={token.id ? `${baseId}-token-id-${encodeChatId(token.id)}` : `${baseId}-token-index-${index}`} className={index >= fadeFrom ? "yunui-chunk-in" : undefined}>{token.text}</span>;
  };
  const stateMessage = state === "error" ? label.error : state === "cancelled" ? label.cancelled : undefined;
  const isEmpty = state === "empty" && visibleContent.length === 0;
  const actions = (
    <div className={cn("flex items-center gap-0.5", revealActions === "hover" && "opacity-0 transition-opacity duration-(--dur-fast) ease-(--ease-standard) focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100")} data-reveal={revealActions} role="group" aria-label={label.actions}>
      {ACTIONS.map(({ action, label: labelKey, Icon }) => (
        <IconAction key={action} label={label[labelKey]} disabled={!onAction} onClick={() => onAction?.(action)}>
          <Icon aria-hidden />
        </IconAction>
      ))}
      {extraActions}
    </div>
  );

  return (
    <div data-yunui="streaming-text" data-state={state} className={cn("w-full", className)}>
      {isEmpty ? <p role="status" className="text-ui leading-relaxed text-muted-foreground">{label.empty}</p> : renderContent ? (
        <div className="min-w-0 break-words text-ui leading-relaxed text-foreground">
          {renderContent(visibleContent.map((token) => (token.cite || token.sourceId) && token.sourceId && sourceById.has(token.sourceId) ? `[${token.text.replace(/[\[\]]/g, "")}](${citationHref(token.sourceId)})` : token.text).join(""))}
          {state === "streaming" ? <span role="status" className="sr-only">{label.streaming}</span> : null}
          {state === "streaming" ? <span aria-hidden="true" data-yunui="streaming-caret" className="ml-0.5 inline-block [[data-yunui-streaming]~&]:hidden h-3 w-[3px] translate-y-0.5 rounded-[2px] bg-foreground streaming-cursor motion-reduce:animate-none" /> : null}
        </div>
      ) : (
        <p className="whitespace-pre-wrap break-words text-ui leading-relaxed text-foreground">
          {(() => {
            // What has faded in is plain text again, one node for each run between citations, so a long answer ends as a
            // few nodes and not one element per token.
            const nodes: React.ReactNode[] = [];
            let run = "";
            let from = 0;
            const flush = () => {
              if (run) nodes.push(<React.Fragment key={`${baseId}-run-${from}`}>{run}</React.Fragment>);
              run = "";
            };
            visibleContent.forEach((token, index) => {
              if (!token.cite && !token.sourceId && index < fadeFrom) {
                if (!run) from = index;
                run += token.text;
                return;
              }
              flush();
              nodes.push(piece(token, index));
            });
            flush();
            return nodes;
          })()}
          {state === "streaming" ? <span role="status" className="sr-only">{label.streaming}</span> : null}
          {state === "streaming" ? <span aria-hidden="true" className="ml-0.5 inline-block h-3 w-[3px] translate-y-0.5 rounded-[2px] bg-foreground streaming-cursor motion-reduce:animate-none" /> : null}
        </p>
      )}
      {stateMessage ? <p role="status" className="mt-1 text-xs leading-relaxed text-muted-foreground">{stateMessage}</p> : null}
      {stateMessage && errorActions ? <div data-yunui="streaming-error-actions" className="mt-2 flex flex-wrap items-center gap-2">{errorActions}</div> : null}

      {isComplete ? (
        <>
          {sources.length > 0 ? (
            <ChatSources
              className="mt-2"
              sources={sources}
              open={sourcesOpen}
              defaultOpen={defaultSourcesOpen}
              onOpenChange={onSourcesOpenChange}
              labels={{ sources: sourceUnit }}
              leading={actions}
            />
          ) : <div className="mt-2 flex items-center">{actions}</div>}

          {followUps.length > 0 ? (
            <div className="mt-3">
              <p className="text-xs font-medium text-muted-foreground">{label.followUps}</p>
              <SuggestionList className="mt-1" items={followUps} onPick={onFollowUp} idBase={`${baseId}-follow-up`} />
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

export { siteName };
