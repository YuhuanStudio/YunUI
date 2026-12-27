"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";
import { IconAction } from "../primitives/parts";

export interface MessageVersionsLabels {
  /** Accessible name of the whole control. @defaultValue "Message versions" */
  group?: string;
  /** @defaultValue "Previous version" */
  previous?: string;
  /** @defaultValue "Next version" */
  next?: string;
}

export interface MessageVersionsProps {
  /** Zero-based index of the version on screen. */
  index: number;
  /** How many versions the message has. Nothing renders below two. */
  count: number;
  onChange: (index: number) => void;
  /** Stop switching while a reply is streaming. */
  disabled?: boolean;
  labels?: MessageVersionsLabels;
  className?: string;
}

/**
 * The "‹ 2 / 3 ›" switcher under a message that has more than one version (a regenerated reply, an edited prompt).
 * Presentational: the host owns the versions and which one is shown.
 */
export function MessageVersions({ index, count, onChange, disabled = false, labels, className }: MessageVersionsProps) {
  if (count < 2) return null;
  const at = Math.min(Math.max(index, 0), count - 1);
  return (
    <div
      role="group"
      aria-label={labels?.group ?? "Message versions"}
      data-yunui="message-versions"
      className={cn("inline-flex items-center gap-0.5 text-xs text-muted-foreground", className)}
    >
      <IconAction label={labels?.previous ?? "Previous version"} disabled={disabled || at === 0} onClick={() => onChange(at - 1)}>
        <ChevronLeft aria-hidden />
      </IconAction>
      <span className="min-w-8 text-center tabular-nums" aria-live="polite">{at + 1} / {count}</span>
      <IconAction label={labels?.next ?? "Next version"} disabled={disabled || at === count - 1} onClick={() => onChange(at + 1)}>
        <ChevronRight aria-hidden />
      </IconAction>
    </div>
  );
}
