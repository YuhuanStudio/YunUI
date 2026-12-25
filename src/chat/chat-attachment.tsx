"use client";

import * as React from "react";
import { AlertCircle, FileText } from "lucide-react";
import { cn } from "../lib/cn";
import { Progress } from "../primitives/progress";
import { SpinnerGlyph } from "../primitives/spinner";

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
  // A second line that only says the extension again ("notes.pdf" over "PDF") says nothing.
  const repeats = typeof meta === "string" && title !== undefined && title.toLowerCase().endsWith(`.${meta.trim().toLowerCase()}`);
  const note = repeats ? null : meta;

  // A failed file wears the red mark in the place of its file glyph; a picture keeps its preview under it.
  const mark = status === "error"
    ? <AlertCircle aria-hidden className="h-4 w-4 text-error" />
    : preview ?? icon ?? <FileText aria-hidden className="h-4 w-4" />;

  if (size === "lg") {
    return (
      <div data-size="lg" title={title} className={cn("group relative size-16 shrink-0 text-foreground", className)} {...props}>
        <div className="flex size-full items-center justify-center overflow-hidden rounded-xl border border-border bg-muted text-muted-foreground [&>img]:size-full [&>img]:object-cover">
          {preview ?? icon ?? <FileText aria-hidden className="size-5" />}
        </div>
        <span className="sr-only">{name}{note != null && <>, {note}</>}</span>
        {onOpen ? <button type="button" aria-label={openName} onClick={onOpen} className="absolute inset-0 rounded-xl focus-ring" /> : null}
        {status === "loading" ? (
          <span className="pointer-events-none absolute bottom-1 left-1 flex size-5 items-center justify-center rounded-full bg-popover">
            <SpinnerGlyph className="size-3.5 text-muted-foreground" />
          </span>
        ) : status === "error" ? (
          <span className="pointer-events-none absolute bottom-1 left-1 flex size-5 items-center justify-center rounded-full bg-popover">
            <AlertCircle aria-hidden className="size-3.5 text-error" />
          </span>
        ) : null}
        {status === "loading" && boundedProgress !== undefined ? (
          <Progress value={boundedProgress} label={title} indicatorClassName="bg-primary" className="absolute inset-x-2 bottom-0.5 w-auto bg-border" style={{ height: 2 }} />
        ) : null}
        {actions ? (
          // On the picture, so it needs a ground of its own.
          <div className="absolute right-1 top-1 flex rounded-full bg-black/60 [&_button]:relative [&_button]:after:absolute [&_button]:after:-inset-0.5 [&_button]:after:content-[''] [&_button]:size-5 [&_button]:text-white [&_button:hover]:bg-white/20 [&_svg]:size-3">{actions}</div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group relative flex min-h-8 min-w-0 items-center gap-2 rounded-xl border px-2 py-1 text-foreground",
        // An error is an ordinary box: the mark is red and the words say what happened.
        "border-border bg-card",
        className,
      )}
      {...props}
    >
      {onOpen ? (
        <button type="button" aria-label={openName} onClick={onOpen} className="hit-area flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md text-muted-foreground focus-ring">
          {mark}
        </button>
      ) : (
        <div className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-md text-muted-foreground">
          {mark}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div title={typeof name === "string" ? name : undefined} className="truncate text-xs font-medium leading-4 text-foreground">{name}</div>
        {note != null ? (
          <div className={cn("truncate text-2xs leading-4", status === "error" ? "text-soft" : "text-muted-foreground")}>
            {note}
          </div>
        ) : null}
        {status === "loading" && boundedProgress !== undefined ? (
          <Progress value={boundedProgress} label={title} indicatorClassName="bg-primary" className="mt-1 bg-border" style={{ height: 2 }} />
        ) : null}
      </div>

      {/* the bar already shows the wait when there is a figure for it */}
      {status === "loading" && boundedProgress === undefined ? (
        <SpinnerGlyph className="size-3.5 shrink-0 text-muted-foreground" />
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
