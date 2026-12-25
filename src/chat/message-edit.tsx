"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Pencil } from "lucide-react";
import { cn } from "../lib/cn";
import { Button } from "../primitives";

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

const iconButton =
  "inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40";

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
      <button type="button" className={iconButton} disabled={disabled || at === 0} aria-label={labels?.previous ?? "Previous version"} onClick={() => onChange(at - 1)}>
        <ChevronLeft aria-hidden size={14} />
      </button>
      <span className="min-w-8 text-center tabular-nums" aria-live="polite">{at + 1} / {count}</span>
      <button type="button" className={iconButton} disabled={disabled || at === count - 1} aria-label={labels?.next ?? "Next version"} onClick={() => onChange(at + 1)}>
        <ChevronRight aria-hidden size={14} />
      </button>
    </div>
  );
}

export interface MessageEditorLabels {
  /** Accessible name of the text box. @defaultValue "Edit message" */
  field?: string;
  /** @defaultValue "Save and send" */
  save?: string;
  /** @defaultValue "Cancel" */
  cancel?: string;
}

export interface MessageEditorProps {
  /** The message text to start from. */
  value: string;
  onSubmit: (text: string) => void;
  onCancel: () => void;
  labels?: MessageEditorLabels;
  className?: string;
}

/**
 * An inline editor for a sent message. Cmd/Ctrl+Enter saves, Escape cancels; saving an empty or unchanged text is
 * disabled. It sits where the message was, in the same muted bubble.
 */
export function MessageEditor({ value, onSubmit, onCancel, labels, className }: MessageEditorProps) {
  const [text, setText] = React.useState(value);
  const ref = React.useRef<HTMLTextAreaElement>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, []);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, window.innerHeight * 0.4)}px`;
  }, [text]);
  const canSave = text.trim() !== "" && text.trim() !== value.trim();
  return (
    <div data-yunui="message-editor" className={cn("flex w-[min(32rem,calc(100vw-5rem))] max-w-full flex-col gap-2", className)}>
      <textarea
        ref={ref}
        value={text}
        rows={1}
        aria-label={labels?.field ?? "Edit message"}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            onCancel();
          } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && canSave) {
            event.preventDefault();
            onSubmit(text.trim());
          }
        }}
        className="block max-h-[40vh] min-h-[44px] w-full resize-none bg-transparent text-[13px] leading-[1.5] text-foreground focus:outline-none"
      />
      <div className="flex justify-end gap-1.5">
        <Button size="sm" variant="ghost" type="button" onClick={onCancel}>{labels?.cancel ?? "Cancel"}</Button>
        <Button size="sm" type="button" disabled={!canSave} onClick={() => onSubmit(text.trim())}>{labels?.save ?? "Save and send"}</Button>
      </div>
    </div>
  );
}

/** The pencil under a sent message that opens its editor. */
export function MessageEditButton({ label = "Edit message", className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label?: string }) {
  return (
    <button type="button" aria-label={label} title={label} data-yunui="message-edit-button" className={cn(iconButton, className)} {...props}>
      <Pencil aria-hidden size={13} />
    </button>
  );
}
