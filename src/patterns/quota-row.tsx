"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Input } from "../primitives";
import { Switch } from "../primitives/switch";

export interface QuotaLimit {
  id: string;
  /** Accessible name of the field (there is no visible label: the placeholder shows the default). */
  ariaLabel: string;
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
  /** Pause / resume. The switch shows only when given. */
  onBlockedChange?: (blocked: boolean) => void;
  /** Accessible name of the switch. Default "Pause". */
  blockLabel?: string;
  /** The word beside the switch. Default "Pause". */
  blockText?: React.ReactNode;
  className?: string;
}

/** One person's quota line: who they are, their per-day limits (blank = the default) and a pause switch. */
export function QuotaRow({ name, subtitle, badges, limits = [], blocked, onBlockedChange, blockLabel, blockText, className }: QuotaRowProps) {
  return (
    <div data-yunui="quota-row" data-blocked={blocked || undefined} className={cn("flex min-h-11 flex-wrap items-center gap-3 border-b border-hairline py-2 last:border-0", className)}>
      <div className="min-w-0 flex-1 basis-48">
        <div className="flex min-w-0 items-center gap-2">
          {/* A paused person is still read: muted ink, never a dimmed row. */}
          <span title={typeof name === "string" ? name : undefined} className={cn("min-w-0 truncate text-ui font-medium", blocked && "text-muted-foreground")}>{name}</span>
          {badges}
        </div>
        {subtitle != null && <p className="m-0 truncate text-2xs text-muted-foreground">{subtitle}</p>}
      </div>
      {limits.map((l) => (
        <Input
          // uncontrolled: a new value from the host remounts the field so it does not show the old one
          key={`${l.id}:${l.value ?? ""}`}
          type="number"
          min={l.min ?? 0}
          step={l.step}
          defaultValue={l.value ?? ""}
          placeholder={l.placeholder}
          aria-label={l.ariaLabel}
          className="h-7 w-20 rounded-full px-3 tabular-nums md:text-xs"
          onBlur={(e) => l.onCommit(e.target.value === "" ? null : Number(e.target.value))}
        />
      ))}
      {onBlockedChange && (
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {blockText ?? "Pause"}
          <Switch label={blockLabel ?? "Pause"} checked={!!blocked} onCheckedChange={onBlockedChange} />
        </span>
      )}
    </div>
  );
}
