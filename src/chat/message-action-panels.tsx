"use client";

/** What `MessageActions` shows only on demand: the rows of its two menus and the question after a thumbs down. */
import * as React from "react";
import { FileText, GitBranch, Share, Square, ThumbsDown, ThumbsUp, Volume2 } from "lucide-react";
import { cn } from "../lib/cn";
import { copyToClipboard } from "../lib/clipboard";
import { isComposingKey } from "../lib/composing";
import { Button } from "../primitives/button";
import { Chip } from "../primitives/chip";
import { DropdownMenuItem, DropdownMenuLabel } from "../primitives/dropdown-menu";
import { Input } from "../primitives/input";
import { Popover, PopoverAnchor, PopoverContent } from "../primitives/popover";
import type { MessageActionsLabels, MessageActionsProps, MessageRating } from "./message-actions";

export function RetryRows({ onRetry, models, onBranch, labels }: {
  onRetry: (modelId?: string) => void;
  models: MessageActionsProps["retryModels"];
  onBranch?: () => void;
  labels?: MessageActionsLabels;
}) {
  return (
    <>
      <DropdownMenuItem onSelect={() => onRetry()}>{labels?.retry ?? "Try again"}</DropdownMenuItem>
      {models?.length ? (
        <>
          <DropdownMenuLabel>{labels?.retryWith ?? "Try again with"}</DropdownMenuLabel>
          {models.map((model) => (
            <DropdownMenuItem key={model.id} onSelect={() => onRetry(model.id)}>
              <span className="min-w-0 flex-1 truncate">{model.label}</span>
              {model.hint ? <span className="shrink-0 pl-4 text-2xs text-muted-foreground">{model.hint}</span> : null}
            </DropdownMenuItem>
          ))}
        </>
      ) : null}
      {onBranch ? (
        <>
          <DropdownMenuItem onSelect={onBranch} className="mt-2">{labels?.branch ?? "Branch from here"}</DropdownMenuItem>
        </>
      ) : null}
    </>
  );
}

export function MoreRows({ plain, rated, onRate, speaking, onReadAloud, onShare, onBranch, disabled, more, labels }: {
  plain?: string;
  rated: MessageRating | null;
  onRate?: (rating: MessageRating) => void;
  speaking: boolean;
  onReadAloud?: () => void;
  onShare?: () => void;
  onBranch?: () => void;
  disabled: boolean;
  more: MessageActionsProps["more"];
  labels?: MessageActionsLabels;
}) {
  const row = (key: string, icon: React.ReactNode, words: string, onSelect: () => void, extra?: { className?: string; disabled?: boolean }) => (
    <DropdownMenuItem key={key} disabled={extra?.disabled} onSelect={onSelect} className={cn("[&_svg]:size-3.5", extra?.className)}>
      {/* every row has a glyph's room, so that their words begin in one line */}
      {icon ?? <span aria-hidden className="size-3.5 shrink-0" />}{words}
    </DropdownMenuItem>
  );
  return (
    <>
      {/* the thumbs of a wide bar */}
      {onRate ? row("up", <ThumbsUp aria-hidden />, labels?.up ?? "Good response", () => onRate("up"), { className: cn("sm:hidden", rated === "up" && "active") }) : null}
      {onRate ? row("down", <ThumbsDown aria-hidden />, labels?.down ?? "Bad response", () => onRate("down"), { className: cn("sm:hidden", rated === "down" && "active") }) : null}
      {onReadAloud ? row("read", speaking ? <Square aria-hidden /> : <Volume2 aria-hidden />, speaking ? labels?.stopReading ?? "Stop reading" : labels?.readAloud ?? "Read aloud", onReadAloud) : null}
      {onShare ? row("share", <Share aria-hidden />, labels?.share ?? "Share", onShare) : null}
      {plain !== undefined ? row("text", <FileText aria-hidden />, labels?.copyText ?? "Copy as plain text", () => void copyToClipboard(plain)) : null}
      {onBranch ? row("branch", <GitBranch aria-hidden />, labels?.branch ?? "Branch from here", onBranch, { disabled }) : null}
      {more?.map((item) => row(item.id, item.icon, item.label, item.onSelect, { disabled: item.disabled, className: item.danger ? "text-error" : undefined }))}
    </>
  );
}

export function Reasons({ anchor, reasons, onSend, onClose, labels }: {
  anchor: React.RefObject<HTMLDivElement | null>;
  reasons: readonly string[];
  onSend: (detail: { reason?: string; comment?: string }) => void;
  onClose: () => void;
  labels?: MessageActionsLabels;
}) {
  const [reason, setReason] = React.useState<string>();
  const [comment, setComment] = React.useState("");
  const send = () => onSend({ reason, comment: comment.trim() || undefined });
  const title = labels?.reasonTitle ?? "What went wrong?";
  return (
    <Popover open onOpenChange={(open) => { if (!open) onClose(); }}>
      <PopoverAnchor virtualRef={anchor as React.RefObject<HTMLDivElement>} />
      <PopoverContent
        align="start"
        aria-label={title}
        className="w-72 max-w-[calc(100vw-2rem)] p-3"
        // a menu shutting behind it moves the focus; only a press outside or Escape closes the question
        onFocusOutside={(event) => event.preventDefault()}
        // back to the thumb, or on a phone to the menu it was chosen from
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const down = anchor.current?.querySelector<HTMLElement>('[data-rate="down"]');
          (down?.offsetParent ? down : anchor.current?.querySelector<HTMLElement>("[data-more]"))?.focus();
        }}
      >
        <div data-yunui="message-reasons" className="flex flex-col gap-2">
          <p className="text-ui font-medium text-foreground">{title}</p>
          <div className="flex flex-wrap gap-1.5">
            {reasons.map((each) => (
              <Chip key={each} pressed={reason === each} onClick={() => setReason(reason === each ? undefined : each)}>{each}</Chip>
            ))}
          </div>
          <Input
            value={comment}
            aria-label={labels?.comment ?? "Tell us more (optional)"}
            placeholder={labels?.comment ?? "Tell us more (optional)"}
            onChange={(event) => setComment(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !isComposingKey(event) && (reason || comment.trim())) { event.preventDefault(); send(); }
            }}
          />
          <Button size="sm" variant="secondary" className="self-end" disabled={!reason && !comment.trim()} onClick={send}>{labels?.send ?? "Send"}</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
