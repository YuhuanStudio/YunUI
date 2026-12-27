"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { useCalendarLocale } from "../primitives/calendar-locale";
import { Chevron, TextAction } from "../primitives/parts";
import { ChatLocaleContext, formatAt } from "./chat-time";

export type ChatMarkerKind = "date" | "model" | "compacted" | "checkpoint" | "unread" | "note";

export interface ChatMarkerLabels {
  /** The words of the line, per kind. @defaultValue "Model changed" */
  model?: string;
  /** @defaultValue "Context compacted" */
  compacted?: string;
  /** @defaultValue "Checkpoint" */
  checkpoint?: string;
  /** @defaultValue "New messages" */
  unread?: string;
  /** Opens `summary`. @defaultValue "Summary" */
  summary?: string;
  /** @defaultValue "Restore" */
  restore?: string;
}

export interface ChatMarkerProps {
  /** What the line marks. `note` is anything else, in the words of `label`. */
  kind: ChatMarkerKind;
  /** The words, instead of the default for `kind`. */
  label?: React.ReactNode;
  /** `error`: it says that something failed, with a red dot. */
  tone?: "error";
  /** `date` only: written as a day in the page's language. */
  date?: Date | number | string;
  /** `compacted` only: what was kept of the earlier messages, opened from the line. */
  summary?: React.ReactNode;
  /** `checkpoint` only: go back to here. The host restores. */
  onRestore?: () => void;
  labels?: ChatMarkerLabels;
  /** The language of `date`. Defaults to the page's `lang`. */
  locale?: string;
  /** Written as `data-message-id` on its words, so that a list can scroll to a marker that shares a line. */
  id?: string;
  /**
   * Other things that happened at the same point: they share the line, so that several do not stack up. `AgentChat`
   * does this for model, compacted and checkpoint markers that follow one another.
   */
  also?: readonly Omit<ChatMarkerProps, "also" | "className">[];
  className?: string;
}

function Day({ date, locale: given }: { date: Date | number | string; locale?: string }) {
  // a day written outside a chat reads the page's language itself
  const locale = useCalendarLocale(given ?? React.useContext(ChatLocaleContext));
  const day = new Date(date);
  if (Number.isNaN(day.getTime())) return null;
  const year = day.getFullYear() !== new Date().getFullYear();
  return (
    <time dateTime={day.toISOString()} suppressHydrationWarning>
      {formatAt(locale, year ? "dayyear" : "day", { weekday: "short", month: "long", day: "numeric", ...(year ? { year: "numeric" } : null) }, day)}
    </time>
  );
}

type One = Omit<ChatMarkerProps, "also" | "className">;

/** One thing that happened: its words and, where it has one, what can be done about it. */
function Words({ marker: { kind, label, tone, date, summary, onRestore, labels, locale }, open, onToggle, controls }: { marker: One; open: boolean; onToggle: () => void; controls: string }) {
  const words = label ?? (kind === "date" ? (date !== undefined ? <Day date={date} locale={locale} /> : null)
    : kind === "model" ? labels?.model ?? "Model changed"
      : kind === "compacted" ? labels?.compacted ?? "Context compacted"
        : kind === "checkpoint" ? labels?.checkpoint ?? "Checkpoint"
          : kind === "unread" ? labels?.unread ?? "New messages" : null);
  return (
    <>
      {tone === "error" || kind === "unread" ? <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", tone === "error" ? "bg-(--error)" : "bg-primary")} /> : null}
      <span className={cn("min-w-0 [overflow-wrap:anywhere]", kind === "unread" ? "font-medium text-foreground" : tone === "error" && "text-soft")}>{words}</span>
      {kind === "compacted" && summary != null ? (
        <TextAction aria-expanded={open} aria-controls={controls} onClick={onToggle}>
          {labels?.summary ?? "Summary"}
          <Chevron open={open} />
        </TextAction>
      ) : null}
      {kind === "checkpoint" && onRestore ? <TextAction className="text-foreground" onClick={onRestore}>{labels?.restore ?? "Restore"}</TextAction> : null}
    </>
  );
}

/**
 * A quiet centred line between messages: a new day, another model, the context compacted, a checkpoint, the first
 * unread message. `AgentChat` draws it for a `{ role: "marker" }` entry of `messages`.
 */
export function ChatMarker({ also, className, ...first }: ChatMarkerProps) {
  const [open, setOpen] = React.useState<number | null>(null);
  const id = React.useId();
  const all: One[] = also?.length ? [first, ...also] : [first];
  return (
    <div data-yunui="chat-marker" data-kind={first.kind} className={cn("mx-auto w-full max-w-[820px] py-2 text-xs text-muted-foreground", className)}>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
        {all.map((marker, i) => (
          <span key={marker.id ?? i} data-kind={marker.kind} data-tone={marker.tone} data-message-id={i ? marker.id : undefined} className="flex min-h-6 min-w-0 items-center justify-center gap-1.5 text-center">
            <Words marker={marker} open={open === i} onToggle={() => setOpen(open === i ? null : i)} controls={`${id}-${i}`} />
          </span>
        ))}
      </div>
      {all.map((marker, i) => marker.kind === "compacted" && marker.summary != null ? (
        <div key={i} id={`${id}-${i}`} hidden={open !== i} className="mt-2 rounded-xl border border-border bg-muted-soft p-3 text-ui leading-relaxed text-foreground [overflow-wrap:anywhere]">
          {marker.summary}
        </div>
      ) : null)}
    </div>
  );
}
