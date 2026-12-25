"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Badge } from "../primitives/badge";
import { fieldBoxClass, TextAction } from "../primitives/parts";

export interface QuotaLimit {
  id: string;
  /** Accessible name of the field. */
  ariaLabel: string;
  /** What the number counts, written in the field after it ("messages a day"). */
  unit?: React.ReactNode;
  /** The person's own limit; `null` = use the default. */
  value: number | null;
  /** The default, shown greyed when `value` is empty. */
  placeholder?: string;
  min?: number;
  step?: number;
  /** Called on blur with the new value (`null` when emptied). */
  onCommit: (value: number | null) => void;
}

export interface QuotaRowProps {
  name: React.ReactNode;
  /** Secondary line: email, usage today. */
  subtitle?: React.ReactNode;
  /** Chips after the name ("own key"). */
  badges?: React.ReactNode;
  limits?: readonly QuotaLimit[];
  blocked?: boolean;
  /** Pause / resume. The button shows only when given. */
  onBlockedChange?: (blocked: boolean) => void;
  /** Accessible name of the button while the person is not paused. Default: its words. */
  blockLabel?: string;
  /** The button's words while the person is not paused. Default "Pause". */
  blockText?: React.ReactNode;
  /** Accessible name of the button while the person is paused. Default: its words. */
  resumeLabel?: string;
  /** The button's words while the person is paused. Default "Resume". */
  resumeText?: React.ReactNode;
  /** The mark beside the name of a paused person. Default "Paused". */
  pausedText?: React.ReactNode;
  className?: string;
}

/** One person's quota line: who they are, their limits (blank = the default) and a pause / resume button. */
export function QuotaRow({ name, subtitle, badges, limits = [], blocked, onBlockedChange, blockLabel, blockText, resumeLabel, resumeText, pausedText, className }: QuotaRowProps) {
  return (
    <div data-yunui="quota-row" data-blocked={blocked || undefined} className={cn("flex min-h-11 flex-wrap items-center gap-3 border-b border-hairline py-2 last:border-0", className)}>
      <div className="min-w-0 flex-1 basis-48">
        <div className="flex min-w-0 items-center gap-2">
          {/* A paused person is still read: muted ink, never a dimmed row. */}
          <span title={typeof name === "string" ? name : undefined} className={cn("min-w-0 truncate text-ui font-medium", blocked && "text-muted-foreground")}>{name}</span>
          {blocked && <Badge variant="warning">{pausedText ?? "Paused"}</Badge>}
          {badges}
        </div>
        {subtitle != null && <p className="m-0 truncate text-2xs text-muted-foreground">{subtitle}</p>}
      </div>
      {/* the fields and the button move together when the row is too narrow for them beside the name */}
      <div className="flex flex-wrap items-center gap-2">
      {limits.map((l) => (
        // the unit is part of the field: a press on it lands in the number
        <label key={l.id} className={cn(fieldBoxClass({ size: "sm" }), "w-auto cursor-text gap-1.5 pr-3")}>
          <input
            // uncontrolled: a new value from the host remounts the field so it does not show the old one
            key={l.value ?? ""}
            type="number"
            min={l.min ?? 0}
            step={l.step}
            defaultValue={l.value ?? ""}
            placeholder={l.placeholder}
            aria-label={l.ariaLabel}
            // 16px on a phone keeps iOS from zooming into the field
            className={cn("h-full min-w-0 rounded-l-full border-0 bg-transparent pl-3 text-base tabular-nums outline-none placeholder:text-muted-foreground md:text-xs", "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none", l.unit != null ? "w-12" : "w-20")}
            onBlur={(e) => l.onCommit(e.target.value === "" ? null : Number(e.target.value))}
          />
          {l.unit != null && <span className="whitespace-nowrap text-muted-foreground">{l.unit}</span>}
        </label>
      ))}
      {onBlockedChange && (
        // one width for both words, so the fields of a list stay in one column
        <TextAction size="md" aria-label={blocked ? resumeLabel : blockLabel} onClick={() => onBlockedChange(!blocked)} className="min-w-16 border border-border text-foreground">
          {blocked ? (resumeText ?? "Resume") : (blockText ?? "Pause")}
        </TextAction>
      )}
      </div>
    </div>
  );
}
