"use client";

/**
 * A long thread is opened at its end. Every row further up stands as its words alone: one element of plain text, so
 * the browser's find, selection, copy, anchors and readers have the whole thread from the first moment and keep it at
 * a few nodes a message. A row is drawn in full when the reader comes near it.
 *
 * It is not drawn while that would take something from them: the list was moved by nobody on the page (the find bar,
 * a text fragment link, an assistive technology: the highlight would go with the text node), a button is held down,
 * the list is flying past, or the row holds their selection.
 */
import * as React from "react";
import { flushSync } from "react-dom";
import { ChatListMovesContext } from "../chat/chat-message-list";
import { watchMoves } from "./agent-chat-moves";
import { mentionInner, type ChatMention } from "../chat/mention-inner";

/** At least this many rows at the end are drawn in full at once. */
const FIRST = 16;

/** What a row's host data must be for its words to stand in for it: nothing with a state or a control of its own. */
type Entry = {
  id: string;
  role: string;
  content?: unknown;
  parts?: readonly object[];
  tools?: readonly object[];
} & Record<string, unknown>;

const HOLDS = ["streaming", "attachments", "quote", "questions", "notice", "confidence", "structured", "footer", "status", "reasoning", "className"];

/** The words of a Markdown text with its line breaks, without the marks. A strip, not a parse. */
export function plainWords(markdown: string) {
  return markdown
    .replace(/^[ \t]*(```|~~~).*\n?/gm, "")
    .replace(/^[ \t]*\|?[ \t:|-]*--[ \t:|-]*\n/gm, "")
    .replace(/^[ \t]*\|(.*)\|[ \t]*$/gm, (_, cells: string) => cells.split("|").map((cell) => cell.trim()).join("\t"))
    .replace(/^[ \t]{0,3}(#{1,6}|>)[ \t]+/gm, "")
    .replace(/^([ \t]*)[-*+][ \t]+/gm, "$1\u2022 ")
    .replace(/!?\[([^\]]*)\]\([^)\s]*(?:\s+"[^"]*")?\)/g, "$1")
    .replace(/(\*\*|__|~~)(?=\S)([\s\S]*?\S)\1/g, "$2")
    .replace(/(^|[^\w*])\*(?=\S)([^*\n]*\S)\*(?![\w*])/g, "$1$2")
    .replace(/`([^`\n]*)`/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

type Tool = { kind?: string; verb?: unknown; summary?: unknown; status?: string };
/** The line a finished tool call shows while folded. Its output is not there: the reader does not see it either. */
function toolLines(entries: readonly object[]) {
  const lines: string[] = [];
  for (const entry of entries as readonly Tool[]) {
    if (entry.kind !== "tool" || entry.status !== "done" || "approval" in entry || typeof entry.verb !== "string") return null;
    lines.push(typeof entry.summary === "string" ? `${entry.verb} ${entry.summary}` : entry.verb);
  }
  return lines.join("\n");
}

/**
 * Words already stripped, by message and piece. By the text and not the object: hosts build their message objects
 * anew on every render, and a long thread was stripped whole for each streamed word.
 */
export type Stripped = Map<string, { from: string; words: string }>;
function strip(kept: Stripped | undefined, key: string, text: string) {
  const had = kept?.get(key);
  if (had && had.from === text) return had.words;
  const words = plainWords(text);
  kept?.set(key, { from: text, words });
  return words;
}

/** What stands for a row, or null where the row must be drawn. */
export function standText(entry: object, kept?: Stripped): string | null {
  const message = entry as Entry;
  if (message.role === "marker" || HOLDS.some((key) => message[key])) return null;
  if (message.parts) {
    const pieces = message.parts.map((part, i) => {
      const { type, content, entries, streaming } = part as { type: string; content?: unknown; entries?: readonly object[]; streaming?: boolean };
      return streaming ? null : type === "text" && typeof content === "string" ? strip(kept, `${message.id} ${i}`, content) : type === "tools" ? toolLines(entries!) : null;
    });
    return pieces.every((piece) => piece !== null) ? pieces.join("\n\n") : null;
  }
  if (typeof message.content !== "string" || !message.content) return null;
  const tools = message.tools ? toolLines(message.tools) : "";
  if (tools === null) return null;
  const words = message.role !== "user" ? strip(kept, message.id, message.content)
    : message.mentions ? mentionInner(message.content, message.mentions as ChatMention[]).text : message.content;
  return tools ? `${tools}\n\n${words}` : words;
}

export interface StandInProps {
  role: "user" | "assistant";
  name?: string;
  text: string;
}

/** The words of a message in the type, width and line height of the message itself. */
export const StandIn = React.memo(function StandIn({ role, name, text }: StandInProps) {
  const words = "min-w-0 whitespace-pre-wrap text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]";
  return (
    <div data-yunui="chat-message" data-role={role} data-stand-in="" className={role === "user" ? "mx-auto flex w-full max-w-[820px] justify-end py-1.5" : "mx-auto w-full max-w-[820px] py-3"}>
      <div className={role === "user" ? `${words} max-w-[560px] rounded-2xl border border-border bg-muted px-3 py-2` : `${words} sm:pl-[38px]`}>{name ? `${name}\n${text}` : text}</div>
    </div>
  );
});

/** About how tall the drawn row will be, before it has been. */
function guess(entry: Entry, text: string, width: number) {
  const user = entry.role === "user";
  const perLine = Math.max(16, (Math.min(width, user ? 560 : 782) - (user ? 26 : 0)) / 7);
  let height = user ? 30 : 95;
  let table = false;
  for (const line of text.split("\n")) {
    height += line ? 23 * Math.max(1, Math.ceil(line.length / perLine)) + (line.startsWith("\u2022") ? 4 : 0) : 12;
    if (line.includes("\t")) { height += table ? 13 : 25; table = true; }
  }
  // the header and the box of each code block are not among the words
  const source = typeof entry.content === "string" && !user ? entry.content : "";
  return height + 26 * (source.match(/^[ \t]*(```|~~~)/gm)?.length ?? 0);
}

/** Every occurrence of a word in a row, in order: the drawn row and its stand-in have the same words. */
function* occurrences(row: Element, word: string) {
  const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const text = (walk.currentNode as Text).data;
    for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + word.length)) yield [walk.currentNode, at] as const;
  }
}

const boxOf = (node: Node, at: number, length: number) => {
  const range = document.createRange();
  range.setStart(node, at);
  range.setEnd(node, at + length);
  return range.getBoundingClientRect?.();
};

function topOf(row: Element, word: string, nth: number) {
  for (const [node, at] of occurrences(row, word)) if (!nth--) return boxOf(node, at, word.length)?.top;
}

/**
 * Where the line being read is, so that it can be put back: a word of the row at the middle of the view, the first
 * from there down. By the row's own text, not a caret lookup, which the two engines answer differently.
 */
function reading(root: Element) {
  const view = root.getBoundingClientRect();
  const middle = view.top + view.height / 2;
  const rows = root.getElementsByClassName("yunui-chat-row");
  let low = 0, high = rows.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (rows[mid]!.getBoundingClientRect().bottom > middle) high = mid;
    else low = mid + 1;
  }
  const row = rows[low];
  if (!row) return () => 0;
  const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    const node = walk.currentNode as Text;
    range.selectNodeContents(node);
    // a long node starts above the middle and ends below it: its words are asked one by one
    if ((range.getBoundingClientRect?.().bottom ?? 0) <= middle) continue;
    for (const match of node.data.matchAll(/[\p{L}\p{N}]{2,}/gu)) {
      const top = boxOf(node, match.index, match[0].length)!.top;
      if (top < middle - 12) continue;
      const word = match[0];
      let nth = 0;
      for (const [other, at] of occurrences(row, word)) {
        if (other === node && at >= match.index) break;
        nth += 1;
      }
      return () => (topOf(row, word, nth) ?? top) - top;
    }
  }
  const top = row.getBoundingClientRect().top;
  return () => row.getBoundingClientRect().top - top;
}

/** content-visibility: what a browser needs for far rows to cost nothing (Safari 18, Chrome 85). */
const supported = () => typeof IntersectionObserver !== "undefined" && typeof CSS !== "undefined" && Boolean(CSS.supports?.("content-visibility", "auto"));

const selected = (row: Element) => {
  const selection = typeof getSelection === "function" ? getSelection() : null;
  if (!selection || selection.isCollapsed) return false;
  for (let i = 0; i < selection.rangeCount; i++) if (selection.getRangeAt(i).intersectsNode(row)) return true;
  return false;
};

/** Which rows stand as words, and the ref for their boxes. */
export function useStandIns(entries: readonly { id: string }[]) {
  const list = React.useContext(ChatListMovesContext);
  const [, redraw] = React.useReducer((n: number) => n + 1, 0);
  const [kept] = React.useState(() => ({
    stand: new Set<string>(),
    known: new Set<string>(),
    entries: new Map<string, object>(),
    near: new Set<Element>(),
    watch: null as IntersectionObserver | null,
    /** The boxes of the runs, and the stand-ins in each: only a near run has its rows watched. */
    runs: null as IntersectionObserver | null,
    inRun: new Map<Element, Set<Element>>(),
    nearRuns: new Set<Element>(),
    /** How the drawn rows measured against the guess, by role. */
    scale: {} as Record<string, number>,
    width: 0,
    words: new Map() as Stripped,
    list: null as ReturnType<typeof watchMoves> | null,
    shift: null as ((by: number) => void) | null,
  }));
  // another thread, or the first one: only its end is drawn. Older messages put in front stand as words too; what
  // arrives at the end is drawn as it comes. A server and its hydration do the same, so its HTML has every word.
  const first = entries.findIndex((entry) => kept.known.has(entry.id));
  const before = first === -1 ? entries.length - FIRST : first;
  for (let i = 0; i < before; i++) if (!kept.known.has(entries[i]!.id)) kept.stand.add(entries[i]!.id);
  if (first === -1 || entries.length !== kept.known.size) kept.known = new Set(entries.map((entry) => entry.id));
  else for (const entry of entries) kept.known.add(entry.id);

  const [api] = React.useState(() => {
    const draw = (ids: Iterable<string>) => {
      let any = false;
      for (const id of ids) any = kept.stand.delete(id) || any;
      if (any) redraw();
    };
    const idOf = (row: Element) => row.getAttribute("data-message-id")!;
    const apply = () => {
      if (!kept.near.size || kept.list?.still()) return;
      const rows = [...kept.near].filter((row) => row.isConnected && !selected(row));
      if (!rows.length) return;
      const root = rows[0]!.closest("[data-scroll-container]");
      const moved = root ? reading(root) : null;
      for (const row of rows) {
        kept.near.delete(row);
        kept.watch?.unobserve(row);
      }
      flushSync(() => draw(rows.map(idOf)));
      const by = moved?.() ?? 0;
      if (Math.abs(by) >= 1) kept.shift?.(by);
    };
    const size = (row: HTMLElement) => {
      const entry = kept.entries.get(idOf(row)) as Entry | undefined;
      const text = entry && standText(entry, kept.words);
      if (!entry || !text) return;
      kept.width ||= row.clientWidth || 800;
      // held at the drawn row's height, so that neither coming near nor being drawn moves anything
      row.style.minHeight = `${Math.round(guess(entry, text, kept.width) * (kept.scale[entry.role] ?? 1))}px`;
    };
    /** Learns from the rows drawn in full how far the guess is off. */
    const learn = (root: Element) => {
      const sums: Record<string, [number, number]> = {};
      const rows = root.getElementsByClassName("yunui-chat-row");
      for (let i = Math.max(0, rows.length - FIRST); i < rows.length; i++) {
        const row = rows[i] as HTMLElement;
        const entry = kept.entries.get(idOf(row)) as Entry | undefined;
        const text = entry && !kept.stand.has(entry.id) && standText(entry, kept.words);
        if (!entry || !text) continue;
        const height = row.getBoundingClientRect().height;
        if (!height) continue;
        const sum = (sums[entry.role] ??= [0, 0]);
        sum[0] += height;
        sum[1] += guess(entry, text, row.clientWidth);
        kept.width = row.clientWidth;
      }
      for (const role in sums) kept.scale[role] = sums[role]![0] / sums[role]![1];
    };
    const boxes = new Set<HTMLElement>();
    /** Sizes the boxes of a commit, before the list measures itself: the drawn rows are measured once for all. */
    const sizeAll = () => {
      if (!boxes.size) return;
      const root = boxes.values().next().value!.closest("[data-scroll-container]");
      if (root && !Object.keys(kept.scale).length) learn(root);
      const runs = new Set<HTMLElement>();
      for (const box of boxes) {
        if (!box.isConnected) continue;
        size(box);
        runs.add(box.parentElement!);
      }
      boxes.clear();
      // A run that stands whole is skipped from the start, at the sum of its rows: it is then never laid out.
      for (const run of runs) {
        const rows = Array.from(run.children) as HTMLElement[];
        if (!rows.every((row) => row.style.minHeight)) continue;
        run.style.containIntrinsicSize = `auto ${rows.reduce((sum, row) => sum + parseFloat(row.style.minHeight), 0)}px`;
        run.style.contentVisibility = "auto";
      }
    };
    const watch = (row: HTMLDivElement | null) => {
      if (!row || !supported()) return;
      const root = row.closest("[data-scroll-container]");
      // A browser tests every observed box on every scrolled frame. A thousand rows cost more each frame than
      // drawing one did, so the runs are watched, and the rows of the near ones.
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
      const run = row.parentElement!;
      let rows = kept.inRun.get(run);
      if (!rows) {
        kept.inRun.set(run, (rows = new Set()));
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
    // without what it takes, every row is drawn, before anything is painted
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
    of(entry: { id: string }) {
      if (!kept.stand.has(entry.id)) return null;
      kept.entries.set(entry.id, entry);
      return standText(entry, kept.words);
    },
  };
}
