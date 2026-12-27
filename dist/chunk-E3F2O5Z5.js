"use client";
import { useState, useRef, useEffect } from 'react';

// src/chat/use-stream-reveal.ts
function nextRevealEnd(text, from, words, flush) {
  let i = from;
  let completed = from;
  let taken = 0;
  const n = text.length;
  while (i < n && taken < words) {
    if (isWideChar(text.charCodeAt(i))) {
      i++;
      completed = i;
      taken += 0.5;
      continue;
    }
    while (i < n && !/\s/.test(text[i]) && !isWideChar(text.charCodeAt(i))) i++;
    if (i >= n) return flush ? n : completed;
    if (isWideChar(text.charCodeAt(i))) {
      completed = i;
      taken++;
      continue;
    }
    while (i < n && /\s/.test(text[i])) i++;
    completed = i;
    taken++;
  }
  return completed;
}
function isWideChar(code) {
  return code >= 11904 && code <= 40959 || code >= 44032 && code <= 55215 || code >= 63744 && code <= 64255 || code >= 65280 && code <= 65519;
}
function useStreamReveal(text, { active, intervalMs = 34, wordsPerCommit = 3, drainMs = 480, holdMs = 140 }) {
  const [end, setEnd] = useState(active ? 0 : text.length);
  const state = useRef({ end: active ? 0 : text.length, text, changedAt: 0, lastCommit: 0, frame: 0, pace: { intervalMs, wordsPerCommit, drainMs, holdMs } });
  const stop = () => {
    if (state.current.frame) cancelAnimationFrame(state.current.frame);
    state.current.frame = 0;
  };
  useEffect(() => {
    const s = state.current;
    s.pace = { intervalMs, wordsPerCommit, drainMs, holdMs };
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (!text.startsWith(s.text.slice(0, Math.min(s.end, s.text.length))) || text.length < s.end) {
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
    const tick = (t) => {
      const cur = state.current;
      cur.frame = 0;
      const { intervalMs: intervalMs2, wordsPerCommit: wordsPerCommit2, drainMs: drainMs2, holdMs: holdMs2 } = cur.pace;
      if (cur.end >= cur.text.length) return;
      if (t - cur.lastCommit >= intervalMs2) {
        const backlog = cur.text.slice(cur.end);
        const backlogWords = (backlog.match(/[^\s\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]+/g) ?? []).length + (backlog.match(/[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/g) ?? []).length / 2;
        const perTick = Math.max(wordsPerCommit2, Math.ceil(backlogWords / Math.max(1, drainMs2 / intervalMs2)));
        const idle = t - cur.changedAt >= holdMs2;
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

export { nextRevealEnd, useStreamReveal };
//# sourceMappingURL=chunk-E3F2O5Z5.js.map
//# sourceMappingURL=chunk-E3F2O5Z5.js.map