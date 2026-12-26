"use client";

import * as React from "react";
import {
  Info,
  Lightbulb,
  AlertTriangle,
  AlertCircle,
  XOctagon,
  CheckCircle2,
} from "lucide-react";
import { cn } from "../lib/cn";
import { useContentT } from "./use-content-t";

export type CalloutType =
  | "note"
  | "tip"
  | "important"
  | "warning"
  | "caution"
  | "success";

export interface CalloutBlockProps {
  type: CalloutType;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

// The kind is said by the glyph and the word, in its ink; the line at the side has the same colour.
const config: Record<CalloutType, { ink: string; line: string; icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }> }> = {
  note: { ink: "text-info", line: "bg-(--info)", icon: Info },
  tip: { ink: "text-success", line: "bg-(--success)", icon: Lightbulb },
  important: { ink: "text-[color:var(--accent-ink,var(--accent))]", line: "bg-(--accent-ink,var(--accent))", icon: AlertCircle },
  warning: { ink: "text-warning", line: "bg-(--warning)", icon: AlertTriangle },
  caution: { ink: "text-error", line: "bg-(--error)", icon: XOctagon },
  success: { ink: "text-success", line: "bg-(--success)", icon: CheckCircle2 },
};

const defaultTitles: Record<CalloutType, string> = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
  success: "Success",
};

/**
 * An aside in a text (note / tip / important / warning / caution / success): no box. The short line at the left, grown
 * to the aside's height in the kind's colour and clear of any edge, then a glyph and a word in that ink and the text
 * in ordinary ink. (A message of an app, not of an article, is an `Alert`.)
 */
export function CalloutBlock({
  type,
  title,
  children,
  className,
}: CalloutBlockProps) {
  const t = useContentT();
  const c = config[type] || config.note;
  const Icon = c.icon;
  const kind = t(type, defaultTitles[type] || defaultTitles.note);

  return (
    <div
      data-yunui="callout"
      data-type={type}
      // part of the text, not news: a live role would announce every aside in an answer
      role="note"
      className={cn("not-prose relative my-4 min-w-0 pl-5 first:mt-0 last:mb-0 [overflow-wrap:anywhere]", className)}
    >
      <span aria-hidden="true" data-callout-line="" className={cn("absolute inset-y-0.5 left-(--line-x) w-(--line) rounded-(--line-end)", c.line)} />
      <p className={cn("m-0 flex items-center gap-1.5 text-sm font-semibold", c.ink)}>
        <Icon aria-hidden className="size-3.5 shrink-0" />
        {/* a title of the writer's own does not say what kind of aside this is: the reader still hears it */}
        {title && title !== kind && <span className="sr-only">{kind}: </span>}
        <span className="min-w-0">{title || kind}</span>
      </p>
      <div className="mt-1 text-sm text-foreground [&>p]:my-1 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {children}
      </div>
    </div>
  );
}

/**
 * Parse a GitHub-style callout marker (`[!NOTE] optional title`) from the first
 * line of a blockquote. Returns `{ type: null }` when the line isn't a callout.
 */
export function parseCalloutType(text: string): {
  type: CalloutType | null;
  title: string | null;
} {
  const match = text.match(
    /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|SUCCESS)\](?:\s+(.+))?$/i,
  );
  if (match) {
    return {
      type: match[1].toLowerCase() as CalloutType,
      title: match[2] || null,
    };
  }
  return { type: null, title: null };
}
