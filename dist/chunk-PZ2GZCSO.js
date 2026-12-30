"use client";
import { mentionInner } from './chunk-P4IFR3WJ.js';

// src/chat/mention-text.ts
function toValueOffset(spans, inner) {
  let taken = 0;
  for (const span of spans) {
    if (inner <= span.start) break;
    taken += Math.min(inner, span.end) - span.start;
  }
  return inner - taken;
}
function toInnerOffset(spans, at, side = "after") {
  let added = 0;
  for (const span of spans) {
    const own = span.mention.at;
    if (own > at || own === at && side === "before") break;
    added += span.end - span.start;
  }
  return at + added;
}
function snapOutside(spans, position, previous) {
  const span = spans.find((item) => position > item.start && position < item.end);
  if (!span) return position;
  if (previous === void 0 || previous === position) return position - span.start < span.end - position ? span.start : span.end;
  return position > previous ? span.end : span.start;
}
function snapSelection(spans, start, end, previous, pointer) {
  if (start === end) {
    const caret = snapOutside(spans, start, pointer ? void 0 : previous.start);
    return { start: caret, end: caret };
  }
  return {
    start: snapOutside(spans, start, pointer ? Infinity : previous.start),
    end: snapOutside(spans, end, pointer ? -Infinity : previous.end)
  };
}
function applyMentionChange(value, mentions, next, caret = next.length) {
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
  const kept = [];
  for (const { start, end, mention } of spans) {
    if (end <= from) kept.push(mention);
    else if (start >= to) kept.push(shift ? { ...mention, at: mention.at + shift } : mention);
  }
  const text = old.slice(0, from) + inserted + old.slice(to);
  return {
    value: value.slice(0, valueFrom) + inserted + value.slice(valueTo),
    mentions: kept,
    text,
    caret: text === next ? caret : from + inserted.length
  };
}
function insertMention(value, mentions, start, end, item, spaceBefore = false) {
  const before = mentionInner(value, mentions);
  const from = snapOutside(before.spans, start, Infinity);
  const to = Math.max(from, snapOutside(before.spans, end, -Infinity));
  const cut = applyMentionChange(value, mentions, before.text.slice(0, from) + before.text.slice(to), from);
  const { spans } = mentionInner(cut.value, cut.mentions);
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
    mentions: [...left, added, ...right.map((mention) => ({ ...mention, at: mention.at + lead.length + trail.length }))]
  };
  return { ...next, text: mentionInner(next.value, next.mentions).text, caret: place + lead.length + item.label.length + 2 };
}
var sameMentions = (a, b) => a.length === b.length && a.every((mention, i) => mention.id === b[i].id && mention.at === b[i].at && mention.label === b[i].label);

export { applyMentionChange, insertMention, sameMentions, snapOutside, snapSelection, toInnerOffset, toValueOffset };
//# sourceMappingURL=chunk-PZ2GZCSO.js.map
//# sourceMappingURL=chunk-PZ2GZCSO.js.map