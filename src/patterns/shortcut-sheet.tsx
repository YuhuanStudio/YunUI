"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, Kbd } from "../primitives";
import { cn } from "../lib/cn";
import { rowHeadingClass } from "../primitives/parts";

export interface ShortcutItem {
  /** What the keys do. */
  label: React.ReactNode;
  /** The keys in order, one `Kbd` each ("⌘", "K"). */
  keys: readonly string[];
}

export interface ShortcutGroup {
  title: React.ReactNode;
  items: readonly ShortcutItem[];
}

export interface ShortcutSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  closeLabel: string;
  /** Groups lay out in two columns from `sm` up, in order. */
  groups: readonly ShortcutGroup[];
  className?: string;
}

/**
 * The keyboard-shortcuts help overlay: a dialog with grouped rows of "what it does" and its keys. Presentational; the
 * host owns the key bindings and when the sheet opens (usually `?`).
 */
export function ShortcutSheet({ open, onOpenChange, title, description, closeLabel, groups, className }: ShortcutSheetProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={closeLabel} className={className} data-yunui="shortcut-sheet">
        <DialogTitle>{title}</DialogTitle>
        {description ? <DialogDescription>{description}</DialogDescription> : null}
        <div className={cn("mt-3 grid gap-x-8 gap-y-4 text-ui sm:grid-cols-2")}>
          {groups.map((group, g) => (
            <section key={g} className="min-w-0">
              <h3 className={cn("m-0", rowHeadingClass, "px-0 pt-0")}>{group.title}</h3>
              <dl className="m-0">
                {group.items.map((item, i) => (
                  <div key={i} className="flex min-h-8 items-center justify-between gap-3 py-1">
                    <dt className="min-w-0 text-foreground">{item.label}</dt>
                    <dd className="m-0 flex shrink-0 gap-1">
                      {item.keys.map((key, k) => (
                        <Kbd key={k}>{key}</Kbd>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
