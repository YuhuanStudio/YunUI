"use client";

import * as React from "react";
import { useState } from "react";
import { X } from "lucide-react";
import { isComposingKey } from "../lib/composing";
import { cn } from "../lib/cn";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../primitives/dropdown-menu";
import { IconAction, TextAction } from "../primitives/parts";

// What a conversation list draws only once it is asked to: the row's menu, the field a title is renamed in, and the
// line that offers a deletion back.

export interface ConversationMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

/** One menu for the whole list, stood over the button that opened it. */
export function ConversationMenu({ at, items, label, onClose }: { at: { top: number; left: number; width: number; height: number }; items: readonly ConversationMenuItem[]; label: string; onClose: (chosen?: ConversationMenuItem) => void }) {
  const chosen = React.useRef<ConversationMenuItem | undefined>(undefined);
  return (
    <DropdownMenu open modal={false} onOpenChange={(open) => { if (!open) onClose(chosen.current); }}>
      <DropdownMenuTrigger asChild>
        <span aria-hidden tabIndex={-1} className="pointer-events-none absolute" style={at} />
      </DropdownMenuTrigger>
      {/* the list takes the focus itself: to the row, or to the field being renamed */}
      <DropdownMenuContent align="end" sideOffset={4} collisionPadding={8} aria-label={label} className="min-w-40" onCloseAutoFocus={(event) => event.preventDefault()}>
        {items.map((item) => (
          <React.Fragment key={item.id}>
            <DropdownMenuItem onSelect={() => { chosen.current = item; }} className={cn("gap-2 [&_svg]:size-3.5", item.danger && "text-error")}>
              {item.icon}
              {item.label}
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function RenameField({ title, label, onDone }: { title: string; label: string; onDone: (title: string | null) => void }) {
  const [text, setText] = useState(title);
  const done = React.useRef(false);
  const finish = (save: boolean) => {
    if (done.current) return;
    done.current = true;
    const next = text.trim();
    onDone(save && next && next !== title ? next : null);
  };
  return (
    <input
      autoFocus
      value={text}
      aria-label={label}
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setText(event.target.value)}
      onKeyDown={(event) => {
        if (isComposingKey(event) || (event.key !== "Enter" && event.key !== "Escape")) return;
        event.preventDefault();
        event.stopPropagation();
        finish(event.key === "Enter");
      }}
      onBlur={() => finish(true)}
      className="h-7 w-full min-w-0 rounded-full border border-border bg-card px-3 text-base text-foreground field-focus md:text-ui"
    />
  );
}

export function UndoLine({ text, undo, dismiss, onUndo, onDismiss }: { text: string; undo: string; dismiss: string; onUndo: () => void; onDismiss: () => void }) {
  return (
    <div role="status" data-yunui="conversation-undo" className="flex shrink-0 items-center gap-1 rounded-xl bg-muted-soft py-0.5 pl-3 pr-1 text-xs text-muted-foreground">
      <span className="min-w-0 flex-1 truncate" title={text}>{text}</span>
      <TextAction size="md" className="text-foreground" onClick={onUndo}>{undo}</TextAction>
      <IconAction label={dismiss} onClick={onDismiss}><X aria-hidden /></IconAction>
    </div>
  );
}
