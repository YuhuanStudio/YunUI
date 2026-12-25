"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { cn } from "../lib/cn";
import { IconAction, rowHeadingClass } from "../primitives/parts";

export interface MemoryItemProps {
  /** The remembered sentence: the row's primary text. */
  value: React.ReactNode;
  /** A short label for what it is about ("Deploys"): first part of the quiet line under the sentence. */
  title?: React.ReactNode;
  /** What kind of memory, as plain text in the quiet line. Prefer grouping rows with `MemoryGroup`. */
  kind?: React.ReactNode;
  /** More for the quiet line (a date, a source). */
  meta?: React.ReactNode;
  /** Forget it. The button shows only when given. */
  onForget?: () => void;
  /** Accessible name of the forget button. Default "Forget". */
  forgetLabel?: string;
  className?: string;
}

/**
 * One thing an assistant remembers about the user: the sentence, one quiet line under it, and a
 * small button to forget it (shown on hover or focus with a mouse, always on touch screens).
 */
export function MemoryItem({ value, title, kind, meta, onForget, forgetLabel, className }: MemoryItemProps) {
  const quiet = [kind, title, meta].filter((x) => x != null && x !== "" && x !== false);
  return (
    <div data-yunui="memory-item" className={cn("group/memory flex min-h-11 items-center gap-2 py-1.5", className)}>
      <div className="min-w-0 flex-1">
        <div className="break-words text-ui">{value}</div>
        {quiet.length > 0 && (
          <p className="m-0 break-words text-2xs text-muted-foreground">
            {quiet.map((x, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span aria-hidden> · </span>}
                {x}
              </React.Fragment>
            ))}
          </p>
        )}
      </div>
      {onForget && (
        <IconAction
          size="md"
          tone="danger"
          label={forgetLabel ?? "Forget"}
          onClick={onForget}
          // hover:-capable pointers see it on hover/focus; touch screens always do
          className="[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/memory:opacity-100 [@media(hover:hover)]:group-focus-within/memory:opacity-100 focus-visible:opacity-100"
        >
          <Trash2 aria-hidden />
        </IconAction>
      )}
    </div>
  );
}

export interface MemoryListProps {
  children?: React.ReactNode;
  /** Shown instead of the list when there are no children. */
  empty?: React.ReactNode;
  /** Accessible name of the list. */
  ariaLabel?: string;
  className?: string;
}

/** A divided list of `MemoryItem`s, with an empty line. */
export function MemoryList({ children, empty, ariaLabel, className }: MemoryListProps) {
  const items = React.Children.toArray(children);
  if (!items.length) return empty != null ? <div data-yunui="memory-list-empty" className="py-3 text-ui text-muted-foreground">{empty}</div> : null;
  return (
    <ul data-yunui="memory-list" aria-label={ariaLabel} className={cn("m-0 list-none divide-y divide-hairline p-0", className)}>
      {items.map((c, i) => (
        <li key={React.isValidElement(c) && c.key != null ? c.key : i}>{c}</li>
      ))}
    </ul>
  );
}

export interface MemoryGroupProps {
  /** The section label ("Preferences", "Goals"). */
  label: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

/** A small labelled section of `MemoryItem`s, so the kind is said once instead of on every row. */
export function MemoryGroup({ label, children, className }: MemoryGroupProps) {
  const id = React.useId();
  return (
    <section data-yunui="memory-group" aria-labelledby={id} className={cn("pt-3", className)}>
      <h3 id={id} className={cn("m-0", rowHeadingClass, "px-0 pt-0")}>
        {label}
      </h3>
      <MemoryList>{children}</MemoryList>
    </section>
  );
}
