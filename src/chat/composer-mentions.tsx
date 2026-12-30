"use client";

// The part of the composer that only a host with `mentions` loads: the words drawn over the textarea's unseen ones, the caret that
// steps over a mention, and the edits turned back into a value and a list.
import * as React from "react";
import { useRef, useState } from "react";
import { isComposingKey } from "../lib/composing";
import { cn } from "../lib/cn";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { mentionInner, type ChatMention, type MentionSpan } from "./mention-inner";
import { MentionMarks } from "./mention-marks";
import { applyMentionChange, insertMention, sameMentions, snapSelection, type MentionState } from "./mention-text";

/** What the composer asks of this part. */
export interface ComposerMentionsLink {
  /** Classes of the textarea while its words are drawn here: the caret and the selection stay its own. */
  paint: string;
  /** The textarea's text became `next`. Null while it must be left as it is, in the middle of a composition. */
  change: (next: string, caret: number, inputType?: string, composing?: boolean) => { text: string; caret: number } | null;
  /** A choice from the `@` menu takes the place of `start`..`end`. */
  insert: (start: number, end: number, item: Omit<ChatMention, "at">, spaceBefore: boolean) => { text: string; caret: number };
}

export interface ComposerMentionsProps {
  field: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  mentions: readonly ChatMention[];
  onChange: (value: string) => void;
  onMentionsChange?: (mentions: ChatMention[]) => void;
  onLink: (link: ComposerMentionsLink | null) => void;
  /** The textarea's text while it differs from what the value says. */
  held: string | null;
  className?: string;
}

const PAINT = "text-transparent caret-foreground [font-kerning:none] [font-variant-ligatures:none] [&::selection]:bg-[color-mix(in_srgb,var(--text-primary)_18%,transparent)] [&::selection]:text-transparent";
/** Kept for the browser's undo, which gives back words but knows nothing of mentions. */
const REMEMBERED = 100;
/** What decides where a character lands, copied from the textarea as it is drawn here. */
const TYPE = ["fontFamily", "fontSize", "fontWeight", "fontStyle", "letterSpacing", "wordSpacing", "lineHeight", "textAlign", "textIndent", "textTransform", "tabSize", "direction", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"] as const;

export function ComposerMentions(props: ComposerMentionsProps) {
  const { field, value, mentions, onLink, held, className } = props;
  const { text, spans } = mentionInner(value, mentions);
  const shown = held ?? text;
  const mirror = useRef<HTMLDivElement>(null);
  /** The newest of everything, for the listeners and the link, which outlive a render. */
  const now = useRef<ComposerMentionsProps & { text: string; spans: MentionSpan[] }>({ ...props, text, spans });
  const [composed, setComposed] = useState<readonly [number, number] | null>(null);
  const [history] = useState<Pick<MentionState, "value" | "mentions" | "text">[]>(() => []);

  useIsomorphicLayoutEffect(() => { now.current = { ...props, text, spans }; });

  useIsomorphicLayoutEffect(() => {
    const report = (next: MentionState) => {
      const { value, mentions, text, onChange, onMentionsChange } = now.current;
      if (mentions.length && next.text !== text) {
        history.push({ value, mentions: [...mentions], text });
        if (history.length > REMEMBERED) history.shift();
      }
      if (next.value !== value) onChange(next.value);
      if (!sameMentions(next.mentions, mentions)) onMentionsChange?.(next.mentions);
      return next;
    };
    onLink({
      paint: PAINT,
      change(next, caret, inputType, composing) {
        const back = inputType?.startsWith("history") ? [...history].reverse().find((entry) => entry.text === next) : undefined;
        const state = back ? { ...back, caret } : applyMentionChange(now.current.value, now.current.mentions, next, caret);
        // a textarea is never rewritten under an input method
        if (composing && state.text !== next) return null;
        return report(state);
      },
      insert: (start, end, item, spaceBefore) => report(insertMention(now.current.value, now.current.mentions, start, end, item, spaceBefore)),
    });
    return () => onLink(null);
  }, []);

  useIsomorphicLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    let previous = { start: el.selectionStart, end: el.selectionEnd };
    let pressed = false;
    let from: number | null = null;
    const settle = (pointer: boolean) => {
      if (from !== null || document.activeElement !== el) return;
      const start = el.selectionStart, end = el.selectionEnd;
      const next = snapSelection(now.current.spans, start, end, previous, pointer);
      previous = next;
      if (next.start !== start || next.end !== end) el.setSelectionRange(next.start, next.end, el.selectionDirection);
    };
    const moved = () => { if (!pressed) settle(false); };
    const down = () => { pressed = true; };
    const up = () => { if (pressed) { pressed = false; settle(true); } };
    const key = (event: KeyboardEvent) => {
      if (isComposingKey(event) || event.altKey || event.ctrlKey || event.metaKey || el.selectionStart !== el.selectionEnd) return;
      const at = el.selectionStart;
      const span = event.key === "Backspace" ? now.current.spans.find((item) => item.end === at) : event.key === "Delete" ? now.current.spans.find((item) => item.start === at) : undefined;
      // selected first, the browser takes it away itself and can give it back
      if (span) el.setSelectionRange(span.start, span.end);
    };
    const begin = () => { from = el.selectionStart; };
    const write = () => { if (from !== null) setComposed([from, el.selectionEnd]); };
    const finish = () => { from = null; setComposed(null); };
    const scroll = () => { if (mirror.current) mirror.current.scrollTop = el.scrollTop; };
    const listeners = [
      [el, "keydown", key], [el, "keyup", moved], [el, "select", moved], [document, "selectionchange", moved],
      [el, "pointerdown", down], [window, "pointerup", up], [window, "pointercancel", up],
      [el, "compositionstart", begin], [el, "input", write], [el, "compositionupdate", write], [el, "compositionend", finish], [el, "scroll", scroll],
    ] as [EventTarget, string, EventListener][];
    listeners.forEach(([target, type, listener]) => target.addEventListener(type, listener));
    return () => listeners.forEach(([target, type, listener]) => target.removeEventListener(type, listener));
  }, [field]);

  const drawn = mentions.length > 0;
  // over the textarea's own box, and again whenever that changes size (a scrollbar narrows it)
  useIsomorphicLayoutEffect(() => {
    const el = field.current;
    const box = mirror.current;
    if (!drawn || !el || !box) return;
    const lay = () => {
      const style = getComputedStyle(el);
      for (const name of TYPE) box.style[name] = style[name];
      box.style.top = `${el.offsetTop}px`;
      box.style.left = `${el.offsetLeft}px`;
      box.style.width = `${el.clientWidth}px`;
      box.style.height = `${el.clientHeight}px`;
      box.scrollTop = el.scrollTop;
    };
    lay();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(lay);
    watch.observe(el);
    return () => watch.disconnect();
  }, [drawn, field]);
  useIsomorphicLayoutEffect(() => { if (mirror.current && field.current) mirror.current.scrollTop = field.current.scrollTop; }, [shown]);

  if (!drawn) return null;
  return (
    <div
      ref={mirror}
      aria-hidden
      data-yunui="chat-composer-mirror"
      className={cn("pointer-events-none absolute box-border overflow-hidden whitespace-pre-wrap break-words text-foreground [font-kerning:none] [font-variant-ligatures:none]", className)}
    >
      {/* iOS insets a textarea's text by 3px that no padding of its own shows */}
      <div className="supports-[(-webkit-touch-callout:none)]:px-[3px]">
        <MentionMarks text={shown} spans={held === null ? spans : []} marked={composed} />
        {/* a text that ends in a line break keeps that line */}
        {"\u200b"}
      </div>
    </div>
  );
}
