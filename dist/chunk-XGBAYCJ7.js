"use client";
import { watchMoves } from './chunk-DUK3FHQY.js';
import { mentionInner } from './chunk-P4IFR3WJ.js';
import { ChatListMovesContext } from './chunk-A7WAF33M.js';
import * as React from 'react';
import { flushSync } from 'react-dom';
import { jsx } from 'react/jsx-runtime';

var FIRST = 16;
var HOLDS = ["streaming", "attachments", "quote", "questions", "notice", "confidence", "structured", "footer", "status", "reasoning", "className"];
function plainWords(markdown) {
  return markdown.replace(/^[ \t]*(```|~~~).*\n?/gm, "").replace(/^[ \t]*\|?[ \t:|-]*--[ \t:|-]*\n/gm, "").replace(/^[ \t]*\|(.*)\|[ \t]*$/gm, (_, cells) => cells.split("|").map((cell) => cell.trim()).join("	")).replace(/^[ \t]{0,3}(#{1,6}|>)[ \t]+/gm, "").replace(/^([ \t]*)[-*+][ \t]+/gm, "$1\u2022 ").replace(/!?\[([^\]]*)\]\([^)\s]*(?:\s+"[^"]*")?\)/g, "$1").replace(/(\*\*|__|~~)(?=\S)([\s\S]*?\S)\1/g, "$2").replace(/(^|[^\w*])\*(?=\S)([^*\n]*\S)\*(?![\w*])/g, "$1$2").replace(/`([^`\n]*)`/g, "$1").replace(/\n{3,}/g, "\n\n").trim();
}
function toolLines(entries) {
  const lines = [];
  for (const entry of entries) {
    if (entry.kind !== "tool" || entry.status !== "done" || "approval" in entry || typeof entry.verb !== "string") return null;
    lines.push(typeof entry.summary === "string" ? `${entry.verb} ${entry.summary}` : entry.verb);
  }
  return lines.join("\n");
}
function strip(kept, key, text) {
  const had = kept?.get(key);
  if (had && had.from === text) return had.words;
  const words = plainWords(text);
  kept?.set(key, { from: text, words });
  return words;
}
function standText(entry, kept) {
  const message = entry;
  if (message.role === "marker" || HOLDS.some((key) => message[key])) return null;
  if (message.parts) {
    const pieces = message.parts.map((part, i) => {
      const { type, content, entries, streaming } = part;
      return streaming ? null : type === "text" && typeof content === "string" ? strip(kept, `${message.id} ${i}`, content) : type === "tools" ? toolLines(entries) : null;
    });
    return pieces.every((piece) => piece !== null) ? pieces.join("\n\n") : null;
  }
  if (typeof message.content !== "string" || !message.content) return null;
  const tools = message.tools ? toolLines(message.tools) : "";
  if (tools === null) return null;
  const words = message.role !== "user" ? strip(kept, message.id, message.content) : message.mentions ? mentionInner(message.content, message.mentions).text : message.content;
  return tools ? `${tools}

${words}` : words;
}
var StandIn = /* @__PURE__ */ React.memo(function StandIn2({ role, name, text }) {
  const words = "min-w-0 whitespace-pre-wrap text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]";
  return /* @__PURE__ */ jsx("div", { "data-yunui": "chat-message", "data-role": role, "data-stand-in": "", className: role === "user" ? "mx-auto flex w-full max-w-[820px] justify-end py-1.5" : "mx-auto w-full max-w-[820px] py-3", children: /* @__PURE__ */ jsx("div", { className: role === "user" ? `${words} max-w-[560px] rounded-2xl border border-border bg-muted px-3 py-2` : `${words} sm:pl-[38px]`, children: name ? `${name}
${text}` : text }) });
});
function guess(entry, text, width) {
  const user = entry.role === "user";
  const perLine = Math.max(16, (Math.min(width, user ? 560 : 782) - (user ? 26 : 0)) / 7);
  let height = user ? 30 : 95;
  let table = false;
  for (const line of text.split("\n")) {
    height += line ? 23 * Math.max(1, Math.ceil(line.length / perLine)) + (line.startsWith("\u2022") ? 4 : 0) : 12;
    if (line.includes("	")) {
      height += table ? 13 : 25;
      table = true;
    }
  }
  const source = typeof entry.content === "string" && !user ? entry.content : "";
  return height + 26 * (source.match(/^[ \t]*(```|~~~)/gm)?.length ?? 0);
}
function* occurrences(row, word) {
  const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const text = walk.currentNode.data;
    for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + word.length)) yield [walk.currentNode, at];
  }
}
var boxOf = (node, at, length) => {
  const range = document.createRange();
  range.setStart(node, at);
  range.setEnd(node, at + length);
  return range.getBoundingClientRect?.();
};
function topOf(row, word, nth) {
  for (const [node, at] of occurrences(row, word)) if (!nth--) return boxOf(node, at, word.length)?.top;
}
function reading(root) {
  const view = root.getBoundingClientRect();
  const middle = view.top + view.height / 2;
  const rows = root.getElementsByClassName("yunui-chat-row");
  let low = 0, high = rows.length - 1;
  while (low < high) {
    const mid = low + high >> 1;
    if (rows[mid].getBoundingClientRect().bottom > middle) high = mid;
    else low = mid + 1;
  }
  const row = rows[low];
  if (!row) return () => 0;
  const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    const node = walk.currentNode;
    range.selectNodeContents(node);
    if ((range.getBoundingClientRect?.().bottom ?? 0) <= middle) continue;
    for (const match of node.data.matchAll(/[\p{L}\p{N}]{2,}/gu)) {
      const top2 = boxOf(node, match.index, match[0].length).top;
      if (top2 < middle - 12) continue;
      const word = match[0];
      let nth = 0;
      for (const [other, at] of occurrences(row, word)) {
        if (other === node && at >= match.index) break;
        nth += 1;
      }
      return () => (topOf(row, word, nth) ?? top2) - top2;
    }
  }
  const top = row.getBoundingClientRect().top;
  return () => row.getBoundingClientRect().top - top;
}
var supported = () => typeof IntersectionObserver !== "undefined" && typeof CSS !== "undefined" && Boolean(CSS.supports?.("content-visibility", "auto"));
var selected = (row) => {
  const selection = typeof getSelection === "function" ? getSelection() : null;
  if (!selection || selection.isCollapsed) return false;
  for (let i = 0; i < selection.rangeCount; i++) if (selection.getRangeAt(i).intersectsNode(row)) return true;
  return false;
};
function useStandIns(entries) {
  const list = React.useContext(ChatListMovesContext);
  const [, redraw] = React.useReducer((n) => n + 1, 0);
  const [kept] = React.useState(() => ({
    stand: /* @__PURE__ */ new Set(),
    known: /* @__PURE__ */ new Set(),
    entries: /* @__PURE__ */ new Map(),
    near: /* @__PURE__ */ new Set(),
    watch: null,
    /** The boxes of the runs, and the stand-ins in each: only a near run has its rows watched. */
    runs: null,
    inRun: /* @__PURE__ */ new Map(),
    nearRuns: /* @__PURE__ */ new Set(),
    /** How the drawn rows measured against the guess, by role. */
    scale: {},
    width: 0,
    words: /* @__PURE__ */ new Map(),
    list: null,
    shift: null
  }));
  const first = entries.findIndex((entry) => kept.known.has(entry.id));
  const before = first === -1 ? entries.length - FIRST : first;
  for (let i = 0; i < before; i++) if (!kept.known.has(entries[i].id)) kept.stand.add(entries[i].id);
  if (first === -1 || entries.length !== kept.known.size) kept.known = new Set(entries.map((entry) => entry.id));
  else for (const entry of entries) kept.known.add(entry.id);
  const [api] = React.useState(() => {
    const draw = (ids) => {
      let any = false;
      for (const id of ids) any = kept.stand.delete(id) || any;
      if (any) redraw();
    };
    const idOf = (row) => row.getAttribute("data-message-id");
    const apply = () => {
      if (!kept.near.size || kept.list?.still()) return;
      const rows = [...kept.near].filter((row) => row.isConnected && !selected(row));
      if (!rows.length) return;
      const root = rows[0].closest("[data-scroll-container]");
      const moved = root ? reading(root) : null;
      for (const row of rows) {
        kept.near.delete(row);
        kept.watch?.unobserve(row);
      }
      flushSync(() => draw(rows.map(idOf)));
      const by = moved?.() ?? 0;
      if (Math.abs(by) >= 1) kept.shift?.(by);
    };
    const size = (row) => {
      const entry = kept.entries.get(idOf(row));
      const text = entry && standText(entry, kept.words);
      if (!entry || !text) return;
      kept.width ||= row.clientWidth || 800;
      row.style.minHeight = `${Math.round(guess(entry, text, kept.width) * (kept.scale[entry.role] ?? 1))}px`;
    };
    const learn = (root) => {
      const sums = {};
      const rows = root.getElementsByClassName("yunui-chat-row");
      for (let i = Math.max(0, rows.length - FIRST); i < rows.length; i++) {
        const row = rows[i];
        const entry = kept.entries.get(idOf(row));
        const text = entry && !kept.stand.has(entry.id) && standText(entry, kept.words);
        if (!entry || !text) continue;
        const height = row.getBoundingClientRect().height;
        if (!height) continue;
        const sum = sums[entry.role] ??= [0, 0];
        sum[0] += height;
        sum[1] += guess(entry, text, row.clientWidth);
        kept.width = row.clientWidth;
      }
      for (const role in sums) kept.scale[role] = sums[role][0] / sums[role][1];
    };
    const boxes = /* @__PURE__ */ new Set();
    const sizeAll = () => {
      if (!boxes.size) return;
      const root = boxes.values().next().value.closest("[data-scroll-container]");
      if (root && !Object.keys(kept.scale).length) learn(root);
      const runs = /* @__PURE__ */ new Set();
      for (const box of boxes) {
        if (!box.isConnected) continue;
        size(box);
        runs.add(box.parentElement);
      }
      boxes.clear();
      for (const run of runs) {
        const rows = Array.from(run.children);
        if (!rows.every((row) => row.style.minHeight)) continue;
        run.style.containIntrinsicSize = `auto ${rows.reduce((sum, row) => sum + parseFloat(row.style.minHeight), 0)}px`;
        run.style.contentVisibility = "auto";
      }
    };
    const watch = (row) => {
      if (!row || !supported()) return;
      const root = row.closest("[data-scroll-container]");
      kept.watch ??= new IntersectionObserver((seen) => {
        for (const entry of seen) entry.isIntersecting ? kept.near.add(entry.target) : kept.near.delete(entry.target);
        apply();
      }, { root, rootMargin: "100% 0px" });
      kept.runs ??= new IntersectionObserver((seen) => {
        for (const { target, isIntersecting } of seen) {
          if (isIntersecting) kept.nearRuns.add(target);
          else kept.nearRuns.delete(target);
          for (const one of kept.inRun.get(target) ?? []) {
            if (isIntersecting) kept.watch?.observe(one);
            else {
              kept.watch?.unobserve(one);
              kept.near.delete(one);
            }
          }
        }
      }, { root, rootMargin: "100% 0px" });
      const run = row.parentElement;
      let rows = kept.inRun.get(run);
      if (!rows) {
        kept.inRun.set(run, rows = /* @__PURE__ */ new Set());
        kept.runs.observe(run);
      }
      rows.add(row);
      if (kept.nearRuns.has(run)) kept.watch.observe(row);
      boxes.add(row);
      return () => {
        kept.near.delete(row);
        kept.watch?.unobserve(row);
        rows.delete(row);
        if (!rows.size) {
          kept.inRun.delete(run);
          kept.nearRuns.delete(run);
          kept.runs?.unobserve(run);
        }
        row.style.minHeight = "";
      };
    };
    return { watch, apply, draw, sizeAll };
  });
  React.useLayoutEffect(() => {
    if (kept.stand.size && !supported()) api.draw([...kept.stand]);
    api.sizeAll();
  });
  React.useEffect(() => {
    kept.shift = list?.shift ?? null;
    kept.list = list ? watchMoves(list) : null;
    const off = kept.list?.on(api.apply);
    const all = () => flushSync(() => api.draw([...kept.stand]));
    document.addEventListener("selectionchange", api.apply);
    window.addEventListener("beforeprint", all);
    return () => {
      off?.();
      document.removeEventListener("selectionchange", api.apply);
      window.removeEventListener("beforeprint", all);
      kept.watch?.disconnect();
      kept.runs?.disconnect();
      kept.watch = kept.runs = null;
    };
  }, [list, api, kept]);
  return {
    watch: api.watch,
    /** The stand-in's text where this message is one now. */
    of(entry) {
      if (!kept.stand.has(entry.id)) return null;
      kept.entries.set(entry.id, entry);
      return standText(entry, kept.words);
    }
  };
}

export { StandIn, plainWords, standText, useStandIns };
//# sourceMappingURL=chunk-XGBAYCJ7.js.map
//# sourceMappingURL=chunk-XGBAYCJ7.js.map