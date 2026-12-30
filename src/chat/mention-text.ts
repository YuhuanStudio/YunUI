// What happens to a text with mentions in it when it is edited. No React: the textarea holds the inner text
// (`mentionInner`), and every change to it is turned back into a value and a list of mentions.
import { mentionInner, type ChatMention, type MentionSpan } from "./mention-inner";

export interface MentionState {
  value: string;
  mentions: ChatMention[];
  /** The inner text of the two above. */
  text: string;
  /** Where the caret belongs in it. */
  caret: number;
}

/** A position in the inner text as one in the value. Inside a mention it is the mention's own. */
export function toValueOffset(spans: readonly MentionSpan[], inner: number) {
  let taken = 0;
  for (const span of spans) {
    if (inner <= span.start) break;
    taken += Math.min(inner, span.end) - span.start;
  }
  return inner - taken;
}

/** A position in the value as one in the inner text: after the mentions standing there, or before them. */
export function toInnerOffset(spans: readonly MentionSpan[], at: number, side: "before" | "after" = "after") {
  let added = 0;
  for (const span of spans) {
    const own = span.mention.at;
    if (own > at || (own === at && side === "before")) break;
    added += span.end - span.start;
  }
  return at + added;
}

/**
 * A caret never stands inside a mention: `position` moved out of one, on towards where it was heading (from
 * `previous`), or to the nearer side.
 */
export function snapOutside(spans: readonly MentionSpan[], position: number, previous?: number) {
  const span = spans.find((item) => position > item.start && position < item.end);
  if (!span) return position;
  if (previous === undefined || previous === position) return position - span.start < span.end - position ? span.start : span.end;
  return position > previous ? span.end : span.start;
}

/** A selection with its ends outside the mentions. One made with the pointer takes in whole what it touches. */
export function snapSelection(spans: readonly MentionSpan[], start: number, end: number, previous: { start: number; end: number }, pointer: boolean) {
  if (start === end) {
    const caret = snapOutside(spans, start, pointer ? undefined : previous.start);
    return { start: caret, end: caret };
  }
  return {
    start: snapOutside(spans, start, pointer ? Infinity : previous.start),
    end: snapOutside(spans, end, pointer ? -Infinity : previous.end),
  };
}

/**
 * The inner text changed to `next`, with the caret at `caret` afterwards. One changed range is read from the two:
 * what follows the caret is what did not change, which tells apart two equal mentions side by side. A mention the
 * range touches goes with it, whole.
 */
export function applyMentionChange(value: string, mentions: readonly ChatMention[], next: string, caret: number = next.length): MentionState {
  const { text: old, spans } = mentionInner(value, mentions);
  const most = Math.min(old.length, Math.max(0, next.length - caret));
  let tail = 0;
  while (tail < most && old[old.length - 1 - tail] === next[next.length - 1 - tail]) tail += 1;
  const room = Math.min(old.length, next.length) - tail;
  let head = 0;
  while (head < room && old[head] === next[head]) head += 1;
  const inserted = next.slice(head, next.length - tail);
  let from = head;
  let to = old.length - tail;
  for (const span of spans) {
    if (span.start < to && span.end > from) {
      from = Math.min(from, span.start);
      to = Math.max(to, span.end);
    }
  }
  const valueFrom = toValueOffset(spans, from);
  const valueTo = toValueOffset(spans, to);
  const shift = inserted.length - (valueTo - valueFrom);
  const kept: ChatMention[] = [];
  for (const { start, end, mention } of spans) {
    if (end <= from) kept.push(mention);
    else if (start >= to) kept.push(shift ? { ...mention, at: mention.at + shift } : mention);
  }
  const text = old.slice(0, from) + inserted + old.slice(to);
  return {
    value: value.slice(0, valueFrom) + inserted + value.slice(valueTo),
    mentions: kept,
    text,
    caret: text === next ? caret : from + inserted.length,
  };
}

/**
 * The range `start`..`end` of the inner text becomes a mention. A space keeps it from the words on either side, as the
 * plain `@Label` had one; `spaceBefore` is for a mention that was not typed where it stands.
 */
export function insertMention(value: string, mentions: readonly ChatMention[], start: number, end: number, item: Omit<ChatMention, "at">, spaceBefore = false): MentionState {
  const before = mentionInner(value, mentions);
  const from = snapOutside(before.spans, start, Infinity);
  const to = Math.max(from, snapOutside(before.spans, end, -Infinity));
  const cut = applyMentionChange(value, mentions, before.text.slice(0, from) + before.text.slice(to), from);
  const { spans } = mentionInner(cut.value, cut.mentions);
  // the one typing over ran into may have taken more than the range: the caret says where
  const place = cut.caret;
  const at = toValueOffset(spans, place);
  const head = cut.value.slice(0, at);
  const tail = cut.value.slice(at);
  const lead = spaceBefore && place > 0 && !/\s$/.test(cut.text.slice(0, place)) ? " " : "";
  const trail = /^\s/.test(tail) ? "" : " ";
  const left = spans.filter((span) => span.end <= place).map((span) => span.mention);
  const right = spans.filter((span) => span.start >= place).map((span) => span.mention);
  const added = { ...item, at: at + lead.length };
  const next = {
    value: head + lead + trail + tail,
    mentions: [...left, added, ...right.map((mention) => ({ ...mention, at: mention.at + lead.length + trail.length }))],
  };
  // past the space after it, whether it was put there now or was there already
  return { ...next, text: mentionInner(next.value, next.mentions).text, caret: place + lead.length + item.label.length + 2 };
}

/** Whether two lists name the same mentions at the same places. */
export const sameMentions = (a: readonly ChatMention[], b: readonly ChatMention[]) =>
  a.length === b.length && a.every((mention, i) => mention.id === b[i]!.id && mention.at === b[i]!.at && mention.label === b[i]!.label);
