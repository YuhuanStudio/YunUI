import { act, fireEvent, render } from "@testing-library/react";
import { createRef, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AgentChat, type AgentChatMessage } from "../ai/agent-chat";
import { plainWords, standText } from "../ai/agent-chat-stand-in";
import type { ChatMessageListHandle } from "../chat/chat-message-list";

const composer = { value: "", onChange: () => {}, onSend: () => {} };
const say = (i: number): AgentChatMessage => ({ id: `m${i}`, role: i % 2 ? "assistant" : "user", content: i % 2 ? `## Head ${i}\n\nSome **bold** words${i} and \`code\`.` : `question${i}` });
const thread = Array.from({ length: 1000 }, (_, i) => say(i));
const chat = (messages: AgentChatMessage[] = thread, props: object = {}) => <AgentChat messages={messages} composer={composer} renderContent={(text) => <div data-drawn="">{text}</div>} {...props} />;

type Seen = (entries: { isIntersecting: boolean; target: Element }[]) => void;
// every observer there is, with what it watches: each run of rows has one of its own
const watched = new Map<Element, Seen[]>();
const come = (...ids: number[]) => act(() => {
  for (const id of ids) {
    const target = row(id);
    // its run first: rows are watched only where their run is near
    for (const tell of watched.get(target.parentElement!) ?? []) tell([{ isIntersecting: true, target: target.parentElement! }]);
    for (const tell of watched.get(target) ?? []) tell([{ isIntersecting: true, target }]);
  }
});
const row = (i: number) => document.querySelector(`[data-message-id="m${i}"]`)!;
const stands = (i: number) => row(i).querySelector("[data-stand-in]") !== null;
let clock = 0;
/** The list moves, with nothing on the page having asked, or after `by`. */
const scroll = (to: number, by?: () => void) => {
  const box = document.querySelector<HTMLDivElement>("[data-scroll-container]")!;
  clock += 1000;
  if (by) act(by);
  clock += 10;
  box.scrollTop = to;
  act(() => { fireEvent.scroll(box); });
};

beforeEach(() => {
  clock = 10_000;
  vi.spyOn(performance, "now").mockImplementation(() => clock);
  watched.clear();
  vi.stubGlobal("CSS", { supports: () => true, escape: (text: string) => text });
  vi.stubGlobal("IntersectionObserver", class {
    constructor(private cb: Seen) {}
    observe(el: Element) { watched.set(el, [...(watched.get(el) ?? []), this.cb]); }
    unobserve(el: Element) { watched.set(el, (watched.get(el) ?? []).filter((cb) => cb !== this.cb)); }
    disconnect() {}
  });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

test("the words of a message without its marks", () => {
  expect(plainWords("## Title\n\nSome **bold**, *slanted* and `code`, a [link](https://a.example).\n\n- one\n- two\n\n```ts\nconst a = 1;\n```\n\n| a | b |\n| --- | --- |\n| 1 | 2 |")).toBe("Title\n\nSome bold, slanted and code, a link.\n\n\u2022 one\n\u2022 two\n\nconst a = 1;\n\na\tb\n1\t2");
  expect(plainWords("2 * 3 * 4 and a_b_c")).toBe("2 * 3 * 4 and a_b_c");
});

test("what is folded away is not there to be found, and what has a state of its own is never a stand-in", () => {
  const tool = { kind: "tool" as const, id: "t", verb: "Search", summary: "the docs", status: "done" as const, output: "secret output" };
  expect(standText({ id: "a", role: "assistant", content: "answer", tools: [tool] })).toBe("Search the docs\n\nanswer");
  for (const own of [{ streaming: true }, { reasoning: { content: "hidden thought" } }, { questions: {} }, { attachments: "file" }, { tools: [{ kind: "approval", id: "p", title: "Run" }] }]) {
    expect(standText({ id: "b", role: "assistant", content: "answer", ...own })).toBeNull();
  }
});

test("a thread of 1000 opens at its end, and every row has its words at a few nodes each", () => {
  const view = render(chat());
  expect(document.querySelectorAll(".yunui-chat-row")).toHaveLength(1000);
  expect(document.querySelectorAll("[data-stand-in]")).toHaveLength(984);
  expect(document.querySelectorAll("[data-drawn]").length).toBeLessThanOrEqual(8);
  expect(view.container.querySelectorAll("*").length).toBeLessThan(3600);
  expect(row(3).textContent).toContain("words3");
  expect(row(3).textContent).not.toMatch(/[#*`]/);
  // the same role, and the name it will have
  expect(row(3).querySelector("[data-yunui=chat-message]")!.getAttribute("data-role")).toBe("assistant");
  expect(row(3).textContent).toContain("Assistant");
});

test("a row is drawn when it comes near, and an asked-for message is reached and then drawn", () => {
  const list = createRef<ChatMessageListHandle>();
  render(chat(thread, { listRef: list }));
  come(3, 4);
  expect(stands(3)).toBe(false);
  expect(row(3).querySelector("[data-drawn]")).not.toBeNull();
  expect(stands(5)).toBe(true);
  act(() => { expect(list.current!.scrollToMessage("m7")).toBe(true); });
  come(7);
  expect(stands(7)).toBe(false);
});

test("a list moved by nobody on the page keeps its stand-ins until the reader does something", () => {
  render(chat());
  scroll(500);
  come(3);
  expect(stands(3)).toBe(true);
  // the next match, and the one after
  scroll(100);
  come(5);
  expect(stands(5)).toBe(true);
  act(() => { fireEvent.wheel(document.body); });
  expect(stands(3)).toBe(false);
  expect(stands(5)).toBe(false);
});

test("the reader's own scrolls draw as they go, a find shortcut's do not", () => {
  render(chat());
  // jsdom lays nothing out: without a height every step would count as flying past
  Object.defineProperty(document.querySelector("[data-scroll-container]"), "clientHeight", { value: 800 });
  scroll(300, () => { fireEvent.wheel(document.body); });
  come(3);
  expect(stands(3)).toBe(false);
  scroll(600, () => { fireEvent.keyDown(document.body, { key: "PageDown" }); });
  come(5);
  expect(stands(5)).toBe(false);
  scroll(200, () => { fireEvent.keyDown(document.body, { key: "g", metaKey: true }); });
  come(7);
  expect(stands(7)).toBe(true);
});

test("a mouse that rests over the page ends the hold, one that leaves it does not", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try {
    render(chat());
    const move = (x: number) => act(() => { const event = new MouseEvent("pointermove", { bubbles: true }); Object.defineProperties(event, { screenX: { value: x }, screenY: { value: 5 }, pointerType: { value: "mouse" }, buttons: { value: 0 } }); document.body.dispatchEvent(event); });
    move(1);
    scroll(500);
    come(3);
    move(1); // a move the browser makes up: the mouse is where it was
    act(() => { vi.advanceTimersByTime(600); });
    expect(stands(3)).toBe(true);
    move(2);
    act(() => { document.documentElement.dispatchEvent(new MouseEvent("mouseleave")); vi.advanceTimersByTime(600); });
    expect(stands(3)).toBe(true);
    move(3);
    act(() => { vi.advanceTimersByTime(600); });
    expect(stands(3)).toBe(false);
  } finally {
    vi.useRealTimers();
  }
});

test("a row is not swapped under a held button or under a selection", () => {
  render(chat());
  act(() => { fireEvent.pointerDown(document.body); });
  come(3);
  expect(stands(3)).toBe(true);
  const range = document.createRange();
  range.selectNodeContents(row(5));
  getSelection()!.addRange(range);
  act(() => { fireEvent.pointerUp(document.body); });
  expect(stands(3)).toBe(false);
  come(5);
  expect(stands(5)).toBe(true);
  act(() => { getSelection()!.removeAllRanges(); document.dispatchEvent(new Event("selectionchange")); });
  expect(stands(5)).toBe(false);
});

test("print draws everything", () => {
  render(chat());
  act(() => { window.dispatchEvent(new Event("beforeprint")); });
  expect(document.querySelectorAll("[data-stand-in]")).toHaveLength(0);
});

test("a browser without content-visibility draws every row", () => {
  vi.stubGlobal("CSS", undefined);
  render(chat(thread.slice(0, 60)));
  expect(document.querySelectorAll("[data-stand-in]")).toHaveLength(0);
});

test("server HTML holds every word and draws only the end", () => {
  const html = renderToString(chat(thread.slice(0, 100)));
  expect(html).toContain("words3");
  expect(html.match(/data-drawn/g)!.length).toBeLessThanOrEqual(8);
  expect(html.match(/data-stand-in/g)!.length).toBe(84);
});

test("a host that builds its messages anew on every render does not have the thread stripped again", () => {
  const view = render(chat(thread.slice(0, 200)));
  const strips = vi.spyOn(String.prototype, "replace");
  view.rerender(chat(thread.slice(0, 200).map((message) => ({ ...message }))));
  // the few drawn rows' own work, not ten strips for each of the others
  expect(strips.mock.calls.length).toBeLessThan(200);
  strips.mockRestore();
});

test("server HTML hydrates with nothing to mend", async () => {
  const messages = thread.slice(0, 100);
  const host = document.body.appendChild(document.createElement("div"));
  host.innerHTML = renderToString(chat(messages));
  const errors: unknown[] = [];
  let root!: ReturnType<typeof hydrateRoot>;
  await act(async () => { root = hydrateRoot(host, chat(messages), { onRecoverableError: (error) => errors.push(error) }); });
  expect(errors).toEqual([]);
  expect(host.querySelectorAll("[data-stand-in]")).toHaveLength(84);
  act(() => root.unmount());
  host.remove();
});

test("the browser is asked about the runs, and about single rows only where their run is near", () => {
  render(chat());
  const observed = () => [...watched].filter(([el, list]) => list.length && el.querySelector(":scope > [data-stand-in]")).length;
  // a browser tests every observed box on every scrolled frame: a thousand of them cost more than drawing did
  expect(observed()).toBe(0);
  const box = row(3).parentElement!;
  act(() => { for (const tell of watched.get(box) ?? []) tell([{ isIntersecting: true, target: box }]); });
  expect(observed()).toBeGreaterThan(0);
  expect(observed()).toBeLessThanOrEqual(20);
  act(() => { for (const tell of watched.get(box) ?? []) tell([{ isIntersecting: false, target: box }]); });
  expect(observed()).toBe(0);
});

test("rows are still drawn under StrictMode, which takes effects down and puts them up again", () => {
  render(<StrictMode>{chat()}</StrictMode>);
  come(3);
  expect(stands(3)).toBe(false);
});

test("what the browser may skip is the run of rows, not each row: it tests every such box on every scrolled frame", async () => {
  render(chat());
  await act(async () => {});
  const skipped = [...document.querySelectorAll<HTMLElement>("[data-chat-column] *")].filter((el) => el.style.contentVisibility === "auto");
  expect(skipped.length).toBeGreaterThan(40);
  expect(skipped.length).toBeLessThanOrEqual(55);
  expect(skipped.every((el) => el.dataset.yunui === "chat-run")).toBe(true);
});

test("a run remembers its height from the start, so one that is skipped off screen stands as tall as it was", () => {
  render(chat(thread.slice(0, 10)));
  // without `auto` from the first layout the browser has no size to remember, and the page under it jumps
  expect(row(3).parentElement!.className).toContain("[contain-intrinsic-size:auto_");
});
