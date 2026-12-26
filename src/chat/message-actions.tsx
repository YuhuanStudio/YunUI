"use client";

import * as React from "react";
import { Ellipsis, RotateCcw, Square, ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "../lib/cn";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../primitives/dropdown-menu";
import { CopyButton } from "../primitives/copy-button";
import { IconAction } from "../primitives/parts";
import { onDemand } from "../lib/on-demand";
import { MessageActionsContext } from "./message-actions-context";

export type MessageRating = "up" | "down";

export interface MessageActionsLabels {
  /** Accessible name of the whole bar. @defaultValue "Message actions" */
  group?: string;
  /** @defaultValue "Copy" */
  copy?: string;
  /** @defaultValue "Copied" */
  copied?: string;
  /** @defaultValue "Copy failed" */
  copyFailed?: string;
  /** In the "more" menu when `copy.text` is given. @defaultValue "Copy as plain text" */
  copyText?: string;
  /** @defaultValue "Try again" */
  retry?: string;
  /** Heading over `retryModels`. @defaultValue "Try again with" */
  retryWith?: string;
  /** @defaultValue "Branch from here" */
  branch?: string;
  /** @defaultValue "Good response" */
  up?: string;
  /** @defaultValue "Bad response" */
  down?: string;
  /** Heading of the reasons under a thumbs down. @defaultValue "What went wrong?" */
  reasonTitle?: string;
  /** @defaultValue "Tell us more (optional)" */
  comment?: string;
  /** @defaultValue "Send" */
  send?: string;
  /** @defaultValue "Read aloud" */
  readAloud?: string;
  /** @defaultValue "Stop reading" */
  stopReading?: string;
  /** @defaultValue "Share" */
  share?: string;
  /** @defaultValue "More" */
  more?: string;
}

export interface MessageActionsItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  /** Drawn in the error colour: delete, report. */
  danger?: boolean;
}

export interface MessageActionsProps {
  /**
   * The message as text. A string is what the button copies (the Markdown of a reply); with `text` the "more" menu
   * also offers the plain form.
   */
  copy?: string | { markdown: string; text?: string };
  /** Ask for another answer. `modelId` is set when one of `retryModels` was chosen. */
  onRetry?: (modelId?: string) => void;
  /** Models to try again with: the retry button then opens a menu. */
  retryModels?: readonly { id: string; label: string; hint?: string }[];
  /** Start a new thread from this message. */
  onBranch?: () => void;
  /** Controlled rating; `null` is none. */
  rating?: MessageRating | null;
  defaultRating?: MessageRating | null;
  /**
   * The thumbs are drawn when given. Called with `null` when a rating is taken back, and again with a `reason` and
   * `comment` if the reader adds them after a thumbs down.
   */
  onRate?: (rating: MessageRating | null, detail?: { reason?: string; comment?: string }) => void;
  /** Reasons offered after a thumbs down. Without them no question is asked. */
  reasons?: readonly string[];
  /** The host is reading this message aloud. */
  speaking?: boolean;
  /** Start or stop reading aloud; the host does the speaking and sets `speaking`. */
  onReadAloud?: () => void;
  onShare?: () => void;
  /** Rows of the "more" menu. */
  more?: readonly MessageActionsItem[];
  /** Stop retry and branch, e.g. while a reply streams. */
  disabled?: boolean;
  /**
   * Out of sight until the message is pointed at or has the focus; always shown where there is no hover. It keeps its
   * place, so nothing moves. In `AgentChat` every reply but the last is quiet by default.
   */
  quiet?: boolean;
  labels?: MessageActionsLabels;
  /** The host's own buttons, at the end of the bar. */
  children?: React.ReactNode;
  className?: string;
}

// The rows of the two menus and the question after a thumbs down arrive when the bar is first reached.
const panels = onDemand(() => import("./message-action-panels"));
type Panels = typeof import("./message-action-panels");

function Panel({ draw }: { draw: (loaded: Panels) => React.ReactNode }) {
  const loaded = React.use(panels());
  return loaded ? <>{draw(loaded)}</> : null;
}

const later = (draw: (loaded: Panels) => React.ReactNode) => (
  <React.Suspense fallback={null}>
    <Panel draw={draw} />
  </React.Suspense>
);

/** On a phone the bar is copy, try again and more: the rest is in the menu. */
const WIDE = "max-sm:hidden";

/**
 * The row of things to do with a message: copy, try again, rate, and more (read aloud, share, the host's rows). Each
 * control is drawn only when the host gives what it needs, and the host does the work. `AgentChat` draws it from a
 * row's `actionBar`.
 */
export function MessageActions({
  copy, onRetry, retryModels, onBranch, rating, defaultRating = null, onRate, reasons, speaking = false, onReadAloud, onShare,
  more, disabled = false, quiet, labels, children, className,
}: MessageActionsProps) {
  const row = React.useContext(MessageActionsContext);
  const bar = React.useRef<HTMLDivElement>(null);
  const [own, setOwn] = React.useState<MessageRating | null>(defaultRating);
  const [asking, setAsking] = React.useState(false);
  const rated = rating !== undefined ? rating : own;
  const toAsk = React.useRef(false);
  const rate = (next: MessageRating) => {
    const value = rated === next ? null : next;
    setOwn(value);
    toAsk.current = value === "down" && Boolean(reasons?.length);
    setAsking(toAsk.current);
    onRate?.(value);
  };
  const markdown = typeof copy === "string" ? copy : copy?.markdown;
  const plain = typeof copy === "object" ? copy.text : undefined;
  const retryMenu = Boolean(onRetry && (retryModels?.length || onBranch));
  const inMenu = plain !== undefined || Boolean(onReadAloud || onShare || more?.length || (onBranch && !onRetry));
  if (markdown === undefined && !onRetry && !onRate && !inMenu && !children) return null;
  const thumb = (value: MessageRating, name: string, Glyph: typeof ThumbsUp, extra?: string) => (
    <IconAction
      label={name}
      data-rate={value}
      aria-pressed={rated === value}
      // a rating that was given stays in the bar on a phone too: it says what was chosen
      className={cn(rated === value ? "text-foreground [&_svg]:fill-current" : WIDE, extra)}
      onClick={() => rate(value)}
    >
      <Glyph aria-hidden />
    </IconAction>
  );
  return (
    <div
      ref={bar}
      role="group"
      aria-label={labels?.group ?? "Message actions"}
      data-yunui="message-actions"
      data-quiet={(quiet ?? row.quiet) && !speaking && !asking ? "" : undefined}
      onPointerEnter={() => void panels()}
      onFocus={() => void panels()}
      className={cn(
        "inline-flex items-center gap-0.5 text-muted-foreground transition-opacity duration-(--dur-fast) motion-reduce:transition-none",
        "[@media(hover:hover)]:data-quiet:opacity-0 [@media(hover:hover)]:data-quiet:group-hover:opacity-100 data-quiet:group-focus-within:opacity-100 data-quiet:has-[[aria-expanded=true]]:opacity-100",
        // a reply still arriving keeps the line free, so that nothing jumps when it ends
        row.hidden && "invisible",
        className,
      )}
    >
      {markdown !== undefined ? (
        <CopyButton iconOnly value={markdown} labels={{ copy: labels?.copy, copied: labels?.copied, failed: labels?.copyFailed }} />
      ) : null}
      {onRetry && !retryMenu ? (
        <IconAction label={labels?.retry ?? "Try again"} disabled={disabled} onClick={() => onRetry()}>
          <RotateCcw aria-hidden />
        </IconAction>
      ) : null}
      {retryMenu && onRetry ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild disabled={disabled}>
            <IconAction label={labels?.retry ?? "Try again"}>
              <RotateCcw aria-hidden />
            </IconAction>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-52">
            {later(({ RetryRows }) => <RetryRows onRetry={onRetry} models={retryModels} onBranch={onBranch} labels={labels} />)}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {onRate ? (
        <>
          {thumb("up", labels?.up ?? "Good response", ThumbsUp, "ml-2 max-sm:ml-0")}
          {thumb("down", labels?.down ?? "Bad response", ThumbsDown)}
        </>
      ) : null}
      {speaking && onReadAloud ? (
        <IconAction label={labels?.stopReading ?? "Stop reading"} aria-pressed className="ml-2 bg-selected text-foreground max-sm:ml-0" onClick={onReadAloud}>
          <Square aria-hidden className="fill-current" />
        </IconAction>
      ) : null}
      {inMenu || onRate ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            {/* with only the thumbs to hold, the menu is a phone's */}
            <IconAction label={labels?.more ?? "More"} data-more="" className={cn(!inMenu && "sm:hidden", inMenu && onRate && "ml-2 max-sm:ml-0")}>
              <Ellipsis aria-hidden />
            </IconAction>
          </DropdownMenuTrigger>
          {/* a menu that led to the question does not take the focus back from it */}
          <DropdownMenuContent align="start" className="min-w-48" onCloseAutoFocus={(event) => { if (toAsk.current) event.preventDefault(); toAsk.current = false; }}>
            {later(({ MoreRows }) => (
              <MoreRows
                plain={plain}
                rated={rated}
                onRate={onRate ? rate : undefined}
                speaking={speaking}
                onReadAloud={onReadAloud}
                onShare={onShare}
                onBranch={onRetry ? undefined : onBranch}
                disabled={disabled}
                more={more}
                labels={labels}
              />
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {children}
      {asking && reasons?.length ? later(({ Reasons }) => (
        <Reasons
          anchor={bar}
          reasons={reasons}
          labels={labels}
          onClose={() => setAsking(false)}
          onSend={(detail) => { setAsking(false); onRate?.("down", detail); }}
        />
      )) : null}
    </div>
  );
}
