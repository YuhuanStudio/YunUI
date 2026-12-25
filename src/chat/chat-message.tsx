"use client";

import * as React from "react";
import { User, Sparkles } from "lucide-react";
import { cn } from "../lib/cn";

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessageProps {
  /** Who sent the message. Drives the default avatar and name. */
  role: ChatRole;
  /** Display name in the header. Defaults to a role label. */
  name?: React.ReactNode;
  /** Avatar node. Defaults to a role icon in a themed circle. */
  avatar?: React.ReactNode;
  /** Right-aligned timestamp (or any node) in the header. */
  timestamp?: React.ReactNode;
  /** Inline chips next to the name (model, latency, mode, …). */
  badges?: React.ReactNode;
  /** Actions in normal flow below the content (copy, regenerate, …). */
  actions?: React.ReactNode;
  /** Extra content below the body — reasoning steps, tool details, JSON, … */
  footer?: React.ReactNode;
  className?: string;
  /** The message body (plain text, or a rendered <MarkdownRenderer/>). */
  children?: React.ReactNode;
  /** Vertical rhythm for dense transcripts and more spacious assistants. */
  density?: "compact" | "comfortable";
  /**
   * `default` is a full message row. For non-user roles, `inline` is one quiet line
   * (the `avatar` slot is its leading glyph) for things like a local command's
   * result; `note` is a bordered card (glyph + `badges`, body, `actions`) for an
   * inline notice such as a nudge from the assistant.
   */
  variant?: "default" | "inline" | "note";
}

const roleDefaults: Record<ChatRole, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  user: { label: "You", icon: User },
  assistant: { label: "Assistant", icon: Sparkles },
  system: { label: "System", icon: Sparkles },
};

/**
 * A single chat message row: avatar, header (name + badges + timestamp), body,
 * optional footer (reasoning/tools/details) and persistent action slots.
 *
 * Fully presentational — no data/model types. Feed the body as children
 * (e.g. `<MarkdownRenderer content={…} />` from `@yuhuanowo/yunui/content`) and
 * pass badges/actions/footer as your app sees fit.
 */
export function ChatMessage({
  role,
  name,
  avatar,
  timestamp,
  badges,
  actions,
  footer,
  className,
  children,
  density = "comfortable",
  variant = "default",
}: ChatMessageProps) {
  const cfg = roleDefaults[role] ?? roleDefaults.assistant;
  const Icon = cfg.icon;
  const isUser = role === "user";

  if (!isUser && variant === "inline") {
    return (
      <div data-yunui="chat-message" data-role={role} data-variant="inline" className={cn("yunui-chat-row mx-auto flex w-full max-w-[820px] items-center gap-1.5 py-1 pl-10 text-xs text-muted-foreground", className)}>
        {avatar !== null && <span className="flex shrink-0 items-center">{avatar ?? <Icon aria-hidden className="size-3.5" />}</span>}
        <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>
      </div>
    );
  }
  if (!isUser && variant === "note") {
    return (
      <div data-yunui="chat-message" data-role={role} data-variant="note" className={cn("yunui-chat-row mx-auto my-2 flex w-full max-w-[820px] flex-col gap-2 rounded-2xl border border-border bg-muted-soft p-3 text-ui", className)}>
        {(avatar !== null || badges || timestamp != null) && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {avatar !== null && <span className="flex shrink-0 items-center">{avatar ?? <Icon aria-hidden className="size-3.5" />}</span>}
            {badges}
            {timestamp != null && <span className="ml-auto shrink-0 whitespace-nowrap text-2xs">{timestamp}</span>}
          </div>
        )}
        {children != null && <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>}
        {footer}
        {actions && <div className="flex flex-wrap items-center gap-1">{actions}</div>}
      </div>
    );
  }

  return (
    <div
      data-yunui="chat-message"
      data-role={role}
      className={cn(
        "yunui-chat-row group min-w-0",
        isUser
          ? density === "compact" ? "mx-auto flex w-full max-w-[820px] justify-end py-1.5" : "mx-auto flex w-full max-w-[820px] justify-end py-2.5"
          : density === "compact" ? "mx-auto flex w-full max-w-[820px] gap-2.5 py-3" : "mx-auto flex w-full max-w-[820px] gap-3 py-5",
        className,
      )}
    >
      {isUser ? (
        <>
          <div className="flex min-w-0 max-w-[560px] flex-col items-end gap-1.5">
            {/* a border as well as the fill: on a card or a tinted page the fill alone disappears */}
            <div className="min-w-0 max-w-full rounded-2xl border border-border bg-muted px-3 py-2 text-sm leading-relaxed text-foreground has-[[data-yunui=message-editor]_textarea:focus]:border-ring">
              {(name != null || badges || timestamp != null) && (
                <div className="mb-1 flex min-w-0 items-center justify-end gap-2 text-2xs leading-4 text-muted-foreground">
                  {name != null && <span className="truncate font-medium">{name}</span>}
                  {badges && <span className="flex min-w-0 items-center gap-1">{badges}</span>}
                  {timestamp != null && <span className="shrink-0 whitespace-nowrap">{timestamp}</span>}
                </div>
              )}
              {children != null && <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>}
              {footer}
            </div>
            {actions && <div className="flex flex-wrap items-center justify-end gap-1 text-xs text-muted-foreground">{actions}</div>}
          </div>
          {avatar != null && <div className="mt-1 shrink-0">{avatar}</div>}
        </>
      ) : (
        <>
          <div className="mt-0.5 shrink-0">
            {avatar ?? (
              <div className={cn("flex size-7 items-center justify-center rounded-lg", role === "assistant" ? "bg-foreground text-background" : "bg-tile text-muted-foreground")}>
                <Icon aria-hidden className="size-3.5" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2 text-sm leading-relaxed text-foreground">
            <div className="flex min-h-6 items-start justify-between gap-2">
              {/* The name keeps its line; the badges start beside it and wrap among themselves, so a long run of stats
                  does not jump below the name as one block on a narrow screen. */}
              <div className="flex min-w-0 items-start gap-x-2">
                <div className="shrink-0 text-ui font-semibold leading-6 text-foreground">{name ?? cfg.label}</div>
                {badges && <div className="flex min-h-6 min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-xs">{badges}</div>}
              </div>
              {timestamp != null && <span className="shrink-0 whitespace-nowrap text-2xs leading-6 text-muted-foreground">{timestamp}</span>}
            </div>

            {children != null && <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>}
            {footer}
            {actions && <div className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">{actions}</div>}
          </div>
        </>
      )}
    </div>
  );
}
