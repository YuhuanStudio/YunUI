"use client";

import * as React from "react";
import { User, Sparkles } from "lucide-react";
import { cn } from "../lib/cn";
import { Chevron, TextAction } from "../primitives/parts";
import { fetched } from "./fetched";
import { mentionInner, type ChatMention } from "./mention-inner";

export type ChatRole = "user" | "assistant" | "system";

// until it is here the words stand alone, `@Label` in its place
const Marks = fetched<{ text: string; spans: ReturnType<typeof mentionInner>["spans"] }>(
  () => import("./mention-marks").then((m) => m.MentionMarks),
  ({ text }) => text,
);

/** What a user wrote, with its mentions as capsules where they stood. */
export function MentionedText({ text, mentions }: { text: string; mentions: readonly ChatMention[] }) {
  const inner = mentionInner(text, mentions);
  return <div className="whitespace-pre-wrap break-words"><Marks text={inner.text} spans={inner.spans} /></div>;
}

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
  /**
   * The speaker of the message above goes on: the avatar and the name are left out and the text stays in line with it.
   * Badges and the time are kept.
   */
  continued?: boolean;
  /**
   * A user message only: a text longer than this many lines is folded behind "Show more". It is left whole when
   * folding would hide no more than two lines.
   */
  foldLines?: number;
  /**
   * A user message whose `children` is its text, a string: the mentions, drawn in it as capsules at their `at`.
   * Copying gives `@Label` in their place.
   */
  mentions?: readonly ChatMention[];
  /** The words of the fold. @defaultValue { showMore: "Show more", showLess: "Show less" } */
  foldLabels?: { showMore?: string; showLess?: string };
}

/**
 * Folds what is taller than `lines`. The size comes from a ResizeObserver, so a thread of long messages is never
 * measured in a loop of its own.
 */
function Folded({ lines, labels, children }: { lines: number; labels?: ChatMessageProps["foldLabels"]; children: React.ReactNode }) {
  const inner = React.useRef<HTMLDivElement>(null);
  const [long, setLong] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  React.useEffect(() => {
    const el = inner.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let line = 0;
    const watch = new ResizeObserver(([entry]) => {
      const height = entry!.contentRect.height;
      // a row the list has stopped drawing reports nothing: what was known stands
      if (!height) return;
      line ||= parseFloat(getComputedStyle(el).lineHeight) || 20;
      setLong(height > (lines + 2) * line + 1);
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [lines]);
  const folded = long && !open;
  return (
    <>
      <div
        id={id}
        data-folded={folded || undefined}
        // what takes the focus below the fold opens it
        onFocus={folded ? () => setOpen(true) : undefined}
        className={cn("min-w-0 overflow-hidden", folded && "[mask-image:linear-gradient(to_bottom,black_calc(100%-2lh),transparent)]")}
        style={folded ? { maxHeight: `${lines}lh` } : undefined}
      >
        <div ref={inner} className="flow-root">{children}</div>
      </div>
      {long ? (
        <TextAction size="md" className="-ml-2.5 mt-1" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? labels?.showLess ?? "Show less" : labels?.showMore ?? "Show more"}
          <Chevron open={open} />
        </TextAction>
      ) : null}
    </>
  );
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
  foldLines,
  foldLabels,
  mentions,
  continued = false,
}: ChatMessageProps) {
  const cfg = roleDefaults[role] ?? roleDefaults.assistant;
  const Icon = cfg.icon;
  const isUser = role === "user";
  const body = isUser && mentions?.length && typeof children === "string" ? <MentionedText text={children} mentions={mentions} /> : children;

  if (!isUser && variant === "inline") {
    return (
      <div data-yunui="chat-message" data-role={role} data-variant="inline" className={cn("mx-auto flex w-full max-w-[820px] items-center gap-1.5 py-1 pl-10 text-xs text-muted-foreground", className)}>
        {avatar !== null && <span className="flex shrink-0 items-center">{avatar ?? <Icon aria-hidden className="size-3.5" />}</span>}
        <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>
      </div>
    );
  }
  if (!isUser && variant === "note") {
    return (
      <div data-yunui="chat-message" data-role={role} data-variant="note" className={cn("mx-auto my-2 flex w-full max-w-[820px] flex-col gap-2 rounded-2xl border border-border bg-muted-soft p-3 text-ui", className)}>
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
        "group min-w-0",
        continued && "pt-0!",
        isUser
          ? density === "compact" ? "mx-auto flex w-full max-w-[820px] justify-end gap-2.5 py-1.5" : "mx-auto flex w-full max-w-[820px] justify-end gap-3 py-2.5"
          : density === "compact" ? "mx-auto flex w-full max-w-[820px] gap-2.5 py-3" : "mx-auto flex w-full max-w-[820px] gap-3 py-5",
        className,
      )}
    >
      {isUser ? (
        <>
          <div className="flex min-w-0 max-w-[560px] flex-col items-end gap-1.5">
            {/* over the bubble, as a reply's are over its text: the bubble holds only what was said */}
            {continued && name != null && <span className="sr-only">{name}</span>}
            {((name != null && !continued) || badges || timestamp != null) && (
              <div className="flex max-w-full min-w-0 flex-wrap items-center justify-end gap-x-2 px-1 text-2xs leading-4 text-muted-foreground">
                {name != null && !continued && <span className="min-w-0 truncate text-xs font-semibold text-foreground">{name}</span>}
                {badges && <span className="flex min-w-0 flex-wrap items-center gap-1">{badges}</span>}
                {timestamp != null && <span className="shrink-0 whitespace-nowrap">{timestamp}</span>}
              </div>
            )}
            {/* a border as well as the fill: on a card or a tinted page the fill alone disappears */}
            <div className="min-w-0 max-w-full rounded-2xl border border-border bg-muted px-3 py-2 text-sm leading-relaxed text-foreground has-[[data-yunui=message-editor]_textarea:focus]:border-ring">
              {body != null && (
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  {foldLines ? <Folded lines={foldLines} labels={foldLabels}>{body}</Folded> : body}
                </div>
              )}
              {footer}
            </div>
            {actions && <div className="flex flex-wrap items-center justify-end gap-1 text-xs text-muted-foreground">{actions}</div>}
          </div>
          {/* unseen and of no height, the avatar still holds its width */}
          {avatar != null && <div aria-hidden={continued || undefined} className={cn("shrink-0", continued ? "invisible h-0 overflow-hidden" : "mt-1")}>{avatar}</div>}
        </>
      ) : (
        <>
          <div aria-hidden={continued || undefined} className={cn("shrink-0", /* 28px beside a 24px line: level with the name */ continued ? "invisible h-0 overflow-hidden" : "-mt-0.5")}>
            {avatar ?? (
              <div className={cn("flex size-7 items-center justify-center rounded-lg", role === "assistant" ? "bg-foreground text-background" : "text-muted-foreground")}>
                <Icon aria-hidden className="size-3.5" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2 text-sm leading-relaxed text-foreground">
            {continued && <span className="sr-only">{name ?? cfg.label}</span>}
            {(!continued || badges || timestamp != null) && (
            <div className="flex min-h-6 items-start justify-between gap-2">
              {/* The name keeps its line; the badges start beside it and wrap among themselves, so a long run of stats
                  does not jump below the name as one block on a narrow screen. */}
              <div className="flex min-w-0 items-start gap-x-2">
                {!continued && <div className="shrink-0 text-ui font-semibold leading-6 text-foreground">{name ?? cfg.label}</div>}
                {badges && <div className="flex min-h-6 min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 text-xs">{badges}</div>}
              </div>
              {timestamp != null && <span className="ml-auto shrink-0 whitespace-nowrap text-2xs leading-6 text-muted-foreground">{timestamp}</span>}
            </div>
            )}

            {children != null && <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>}
            {footer}
            {actions && <div className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">{actions}</div>}
          </div>
        </>
      )}
    </div>
  );
}
