"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Where the next reveal commit ends: `words` whole words past `from`, cut after the
 * whitespace that follows them. A trailing word that may still be growing is held
 * back (returns `from`) unless `flush` says nothing more is coming.
 */
export function nextRevealEnd(text: string, from: number, words: number, flush: boolean): number {
  let i = from;
  let completed = from;
  let taken = 0;
  const n = text.length;
  while (i < n && taken < words) {
    if (isWideChar(text.charCodeAt(i))) {
      // Scripts written without spaces: two characters count as one word, and a
      // character is complete the moment it arrives, so nothing is ever held.
      i++;
      completed = i;
      taken += 0.5;
      continue;
    }
    while (i < n && !/\s/.test(text[i]!) && !isWideChar(text.charCodeAt(i))) i++;
    if (i >= n) return flush ? n : completed;
    if (isWideChar(text.charCodeAt(i))) {
      completed = i;
      taken++;
      continue;
    }
    // trailing whitespace belongs to the word it ends
    while (i < n && /\s/.test(text[i]!)) i++;
    completed = i;
    taken++;
  }
  return completed;
}

/** CJK ideographs, kana, Hangul and fullwidth forms: no spaces between words. */
function isWideChar(code: number): boolean {
  return (
    (code >= 0x2e80 && code <= 0x9fff) ||
    (code >= 0xac00 && code <= 0xd7af) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xff00 && code <= 0xffef)
  );
}

export interface StreamRevealOptions {
  /** While false the full text is shown at once (finished, stopped or not streaming). */
  active: boolean;
  /** Commit period in ms. @defaultValue 34 */
  intervalMs?: number;
  /** Words per commit at a steady pace. @defaultValue 3 */
  wordsPerCommit?: number;
  /** A backlog drains in about this many ms, so a burst never trails far behind. @defaultValue 480 */
  drainMs?: number;
  /** A held tail word is released after this idle time. @defaultValue 140 */
  holdMs?: number;
}

/**
 * Paces a growing string for display: commits every `intervalMs` on an animation
 * frame clock, a few whole words at a time, with catch-up when the stream runs
 * ahead. Settled text is never rewritten, so a Markdown renderer only appends.
 * Turning `active` off (the stream ended or was cancelled) reveals everything now.
 * A replaced (non-prefix) string is shown whole.
 */
export function useStreamReveal(text: string, { active, intervalMs = 34, wordsPerCommit = 3, drainMs = 480, holdMs = 140 }: StreamRevealOptions): string {
  const [end, setEnd] = useState(active ? 0 : text.length);
  const state = useRef({ end: active ? 0 : text.length, text, changedAt: 0, lastCommit: 0, frame: 0, pace: { intervalMs, wordsPerCommit, drainMs, holdMs } });
  // One frame stays asked for while the text changes under it. Cancelled on every change, a text that changed in each
  // frame, from a callback that ran first, was never revealed at all.
  const stop = () => {
    if (state.current.frame) cancelAnimationFrame(state.current.frame);
    state.current.frame = 0;
  };

  useEffect(() => {
    const s = state.current;
    s.pace = { intervalMs, wordsPerCommit, drainMs, holdMs };
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (!text.startsWith(s.text.slice(0, Math.min(s.end, s.text.length))) || text.length < s.end) {
      // Not an append: show it whole rather than replaying.
      stop();
      s.end = text.length;
      s.text = text;
      setEnd(text.length);
      return;
    }
    if (text !== s.text) s.changedAt = now;
    s.text = text;
    if (!active) {
      stop();
      if (s.end !== text.length) {
        s.end = text.length;
        setEnd(text.length);
      }
      return;
    }
    const tick = (t: number) => {
      const cur = state.current;
      cur.frame = 0;
      const { intervalMs, wordsPerCommit, drainMs, holdMs } = cur.pace;
      if (cur.end >= cur.text.length) return;
      if (t - cur.lastCommit >= intervalMs) {
        const backlog = cur.text.slice(cur.end);
        const backlogWords = (backlog.match(/[^\s\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]+/g) ?? []).length + (backlog.match(/[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/g) ?? []).length / 2;
        const perTick = Math.max(wordsPerCommit, Math.ceil(backlogWords / Math.max(1, drainMs / intervalMs)));
        const idle = t - cur.changedAt >= holdMs;
        const next = nextRevealEnd(cur.text, cur.end, perTick, idle);
        if (next > cur.end) {
          cur.end = next;
          cur.lastCommit = t;
          setEnd(next);
        }
      }
      if (cur.end < cur.text.length) cur.frame = requestAnimationFrame(tick);
    };
    s.frame ||= requestAnimationFrame(tick);
  }, [text, active, intervalMs, wordsPerCommit, drainMs, holdMs]);

  useEffect(() => stop, []);

  return active ? text.slice(0, Math.min(end, text.length)) : text;
}
