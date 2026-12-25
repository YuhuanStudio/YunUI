"use client";

import * as React from "react";
import { AlertCircle, FileText, Loader2 } from "lucide-react";
import { cn } from "../lib/cn";

export type ChatAttachmentStatus = "idle" | "loading" | "error";

export interface ChatAttachmentProps extends React.HTMLAttributes<HTMLDivElement> {
  name: React.ReactNode;
  meta?: React.ReactNode;
  icon?: React.ReactNode;
  preview?: React.ReactNode;
  status?: ChatAttachmentStatus;
  progress?: number;
  actions?: React.ReactNode;
  /** `lg` is a 64px thumbnail for a picture: the name is its tooltip and is read out (give the image `alt=""`), status and actions sit over its corners. @defaultValue "sm" */
  size?: "sm" | "lg";
  /** Opens the picture or file: the preview becomes a button. */
  onOpen?: () => void;
  /** Accessible name of that button. @defaultValue "Open " followed by the name */
  openLabel?: string;
}

/**
 * Compact attachment surface shared by composers and sent messages.
 * The host supplies localized labels and actions; YunUI owns the visual
 * hierarchy, progress treatment and status affordances.
 */
export function ChatAttachment({
  name,
  meta,
  icon,
  preview,
  status = "idle",
  progress,
  actions,
  size = "sm",
  onOpen,
  openLabel,
  className,
  ...props
}: ChatAttachmentProps) {
  const title = typeof name === "string" ? name : undefined;
  const openName = openLabel ?? `Open ${title ?? ""}`.trim();
  const boundedProgress =
    typeof progress === "number" && Number.isFinite(progress) ? Math.max(0, Math.min(100, progress)) : undefined;

  if (size === "lg") {
    return (
      <div data-size="lg" title={title} className={cn("group relative size-16 shrink-0 text-foreground", className)} {...props}>
        <div className={cn("flex size-full items-center justify-center overflow-hidden rounded-xl border text-muted-foreground [&>img]:size-full [&>img]:object-cover", status === "error" ? "surface-error" : "border-border bg-muted")}>
          {preview ?? icon ?? <FileText aria-hidden className="size-5" />}
        </div>
        <span className="sr-only">{name}{meta != null && <>, {meta}</>}</span>
        {onOpen ? <button type="button" aria-label={openName} onClick={onOpen} className="absolute inset-0 rounded-xl focus-ring" /> : null}
        {status === "loading" ? (
          <span className="pointer-events-none absolute bottom-1 left-1 flex size-5 items-center justify-center rounded-full bg-popover">
            <Loader2 aria-hidden className="size-3.5 animate-spin text-muted-foreground motion-reduce:animate-none" />
          </span>
        ) : status === "error" ? (
          <span className="pointer-events-none absolute bottom-1 left-1 flex size-5 items-center justify-center rounded-full bg-popover">
            <AlertCircle aria-hidden className="size-3.5 text-error" />
          </span>
        ) : null}
        {status === "loading" && boundedProgress !== undefined ? (
          <div role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={boundedProgress} className="absolute inset-x-2 bottom-0.5 h-0.5 overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-primary transition-[width] duration-(--dur-fast)" style={{ width: `${boundedProgress}%` }} />
          </div>
        ) : null}
        {actions ? (
          // On the picture, so it needs a ground of its own.
          <div className="absolute right-1 top-1 flex rounded-full bg-black/60 [&_button]:hit-area [&_button]:size-5 [&_button]:text-white [&_button:hover]:bg-white/20 [&_svg]:size-3">{actions}</div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group relative flex min-h-8 min-w-0 items-center gap-2 rounded-xl border px-2 py-1 text-foreground",
        // Was a bare `error` colour name with an alpha modifier, which emits
        // nothing: `error` is a CSS custom property, not a registered Tailwind
        // palette colour, so the tint was invisible. The `-soft` helpers are real.
        status === "error" ? "surface-error" : "border-border bg-card",
        className,
      )}
      {...props}
    >
      {onOpen ? (
        <button type="button" aria-label={openName} onClick={onOpen} className="hit-area flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md text-muted-foreground focus-ring">
          {preview ?? icon ?? <FileText aria-hidden className="h-4 w-4" />}
        </button>
      ) : (
        <div className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md text-muted-foreground">
          {preview ?? icon ?? <FileText aria-hidden className="h-4 w-4" />}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div title={typeof name === "string" ? name : undefined} className="truncate text-xs font-medium leading-4 text-foreground">{name}</div>
        {meta != null ? (
          <div className={cn("truncate text-2xs leading-4 text-muted-foreground", status === "error" && "text-error")}>
            {meta}
          </div>
        ) : null}
        {status === "loading" && boundedProgress !== undefined ? (
          <div
            className="mt-1 h-0.5 overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-label={typeof name === "string" ? name : undefined}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={boundedProgress}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-(--dur-fast)"
              style={{ width: `${boundedProgress}%` }}
            />
          </div>
        ) : null}
      </div>

      {/* the bar already shows the wait when there is a figure for it */}
      {status === "loading" && boundedProgress === undefined ? (
        <Loader2 aria-hidden className="size-3.5 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none" />
      ) : null}
      {status === "error" ? (
        <AlertCircle aria-hidden className="size-3.5 shrink-0 text-error" />
      ) : null}
      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
    </div>
  );
}

export interface ChatAttachmentListProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Accessible name of the list ("Files to send"). */
  label: string;
  /** One `ChatAttachment` per child; each is wrapped in a list item. */
  children?: React.ReactNode;
}

/**
 * Several attachments in one wrapping row: a labelled list with even gaps, for the composer's queued files or a sent
 * message's files. Renders nothing when it has no children.
 */
export function ChatAttachmentList({ label, children, className, ...props }: ChatAttachmentListProps) {
  const items = React.Children.toArray(children);
  if (items.length === 0) return null;
  return (
    <ul data-yunui="chat-attachment-list" aria-label={label} className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)} {...props}>
      {items.map((item, i) => (
        <li key={React.isValidElement(item) && item.key != null ? item.key : i} className="min-w-0 max-w-full">
          {item}
        </li>
      ))}
    </ul>
  );
}
