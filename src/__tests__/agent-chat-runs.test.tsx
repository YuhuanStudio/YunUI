import { act, fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { AgentChat, type AgentChatMessage } from "../ai/agent-chat";
import { ChatMessageList, type ChatMessageListHandle } from "../chat/chat-message-list";

const composer = { value: "", onChange: () => {}, onSend: () => {} };
const say = (i: number): AgentChatMessage => ({ id: `m${i}`, role: i % 2 ? "assistant" : "user", content: `message ${i}` });
const nodes = (root: Element) => [...root.querySelectorAll(".yunui-chat-row")];

test("older messages loaded above, and new ones below, leave every row's element where it was", () => {
  const messages = Array.from({ length: 45 }, (_, i) => say(i + 100));
  const view = render(<AgentChat messages={messages} composer={composer} />);
  const before = nodes(view.container);
  view.rerender(<AgentChat messages={[...Array.from({ length: 25 }, (_, i) => say(i)), ...messages, say(200)]} composer={composer} />);
  const after = nodes(view.container);
  expect(after).toHaveLength(71);
  expect(after.slice(25, 70)).toEqual(before);
  before.forEach((node, i) => expect(after[i + 25]).toBe(node));
});

test("a message changed in place, and a handler written inline, are still seen in an old run", () => {
  const messages = Array.from({ length: 60 }, (_, i) => say(i));
  let pressed = "";
  const chat = (name: string) => <AgentChat messages={messages} composer={composer} renderActions={(id) => <button onClick={() => (pressed = `${name} ${id}`)}>act {id}</button>} />;
  const view = render(chat("first"));
  messages[1].content = "rewritten";
  view.rerender(chat("second"));
  expect(view.container.textContent).toContain("rewritten");
  view.getByText("act m1").click();
  expect(pressed).toBe("second m1");
});

test("a message put into a full run, and renderers that change, reach the rows without remounting them", () => {
  const messages = Array.from({ length: 40 }, (_, i) => say(i));
  const chat = (list: AgentChatMessage[], mark: string) => <AgentChat messages={list} composer={composer} renderContent={(text) => <p>{mark} {text}</p>} />;
  const view = render(chat(messages, "one"));
  const before = nodes(view.container);
  view.rerender(chat([...messages.slice(0, 5), say(500), ...messages.slice(5)], "two"));
  const after = nodes(view.container);
  expect([...after.slice(0, 5), ...after.slice(6)]).toEqual(before);
  before.forEach((node, i) => expect(after[i < 5 ? i : i + 1]).toBe(node));
  expect(after[1]).toHaveTextContent("two message 1");
  expect(after[40]).toHaveTextContent("two message 39");
});

test("a render inside act shows streamed words, a sent message and the end of the stream at once", () => {
  const live = (content: string, streaming: boolean): AgentChatMessage => ({ id: "live", role: "assistant", content, streaming });
  const chat = (list: AgentChatMessage[]) => <AgentChat messages={list} composer={composer} renderContent={(text) => <p>{text}</p>} />;
  const view = render(chat([say(0), live("one", true)]));
  view.rerender(chat([say(0), live("one two", true)]));
  view.rerender(chat([say(0), live("one two three", false), say(2)]));
  expect(view.container.textContent).toContain("one two three");
  expect(view.container.textContent).toContain("message 2");
});

test("while words stream, a decision that arrives with no click is drawn with the render that brought it", async () => {
  const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const was = env.IS_REACT_ACT_ENVIRONMENT;
  env.IS_REACT_ACT_ENVIRONMENT = false;
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const chat = (words: string, mark: string, decision?: "approved") => (
    <AgentChat
      composer={composer}
      renderActions={() => <span>{mark}</span>}
      messages={[{ id: "live", role: "assistant", streaming: true, content: words, tools: [{ kind: "approval", id: "a", title: "Run it", allowLabel: "Allow", denyLabel: "Deny", ...(decision ? { decision } : null) }] }]}
    />
  );
  try {
    flushSync(() => root.render(chat("one", "zero")));
    // words and what a host writes inline: the words go to their answer, the rest waits for a pause
    flushSync(() => root.render(chat("one two", "first")));
    expect(host.textContent).toContain("zero");
    await vi.waitFor(() => expect(host.textContent).toContain("first"));
    flushSync(() => root.render(chat("one two more three", "third", "approved")));
    expect(host.textContent).toContain("third");
  } finally {
    flushSync(() => root.unmount());
    host.remove();
    env.IS_REACT_ACT_ENVIRONMENT = was;
  }
});

test("rows far from the screen wait for new handlers, and have them before anything can use one", () => {
  vi.useFakeTimers();
  const watchers: { cb: (entries: { isIntersecting: boolean }[]) => void; el?: Element }[] = [];
  vi.stubGlobal("IntersectionObserver", class {
    entry: (typeof watchers)[number];
    constructor(cb: (typeof watchers)[number]["cb"]) { watchers.push((this.entry = { cb })); }
    observe(el: Element) { this.entry.el = el; }
    unobserve() {}
    disconnect() {}
  });
  vi.stubGlobal("CSS", undefined); // every row drawn: this is about the drawn ones
  try {
    const messages = Array.from({ length: 60 }, (_, i) => say(i));
    let drawn = 0, pressed = "";
    const Mark = ({ children }: { children: string }) => { drawn += 1; return <span>{children}</span>; };
    const chat = (name: string, label = "act") => <AgentChat messages={messages} composer={composer} renderContent={(text) => <p>{text}</p>} renderActions={(id) => <button onClick={() => (pressed = `${name} ${id}`)}><Mark>{`${label} ${id}`}</Mark></button>} />;
    const view = render(chat("a"));
    const far = (away: boolean) => act(() => { for (const { cb, el } of watchers) if (el?.querySelector(".yunui-chat-row") && /(act|do) m1(?!\d)/.test(el.textContent ?? "")) cb([{ isIntersecting: !away }]); });
    far(true);
    drawn = 0;
    view.rerender(chat("b"));
    const near = drawn;
    expect(near).toBeLessThan(30); // the first runs were left alone
    // the focus and a press bring the new handler first
    fireEvent.focus(view.getByText("act m1").closest("button")!);
    fireEvent.click(view.getByText("act m1"));
    expect(pressed).toBe("b m1");
    view.rerender(chat("c"));
    fireEvent.pointerDown(view.getByText("act m3"));
    fireEvent.click(view.getByText("act m3"));
    expect(pressed).toBe("c m3");
    // coming back into view does too
    view.rerender(chat("d"));
    far(false);
    view.getByText("act m1").click();
    expect(pressed).toBe("d m1");
    // what a reader would see is never late
    far(true);
    view.rerender(chat("e", "do"));
    expect(view.container.textContent).toContain("do m1");
    // and with no render for a moment everything is up to date
    view.rerender(chat("f", "do"));
    act(() => { vi.advanceTimersByTime(500); });
    view.getByText("do m1").click();
    expect(pressed).toBe("f m1");
  } finally {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

test("a prompt of several lines is shown as it was typed", () => {
  const view = render(<AgentChat messages={[{ id: "a", role: "user", content: "first line\nsecond line" }]} composer={composer} />);
  expect(view.getByText(/second line/)).toHaveClass("whitespace-pre-wrap");
});

test("a streamed word draws no finished row, whatever the host writes inline, and its handlers are still the newest", () => {
  let drawn = 0, pressed = "";
  const Mark = () => { drawn += 1; return <span>copy</span>; };
  const done = Array.from({ length: 30 }, (_, i) => say(i));
  const chat = (words: string) => <AgentChat composer={composer} messages={[...done, { id: "live", role: "assistant", content: words, streaming: true }]} renderActions={(id) => <button data-id={id} onClick={() => (pressed = `${words} ${id}`)}><Mark /></button>} />;
  const view = render(chat("one"));
  drawn = 0;
  view.rerender(chat("one two"));
  // the streaming row only
  expect(drawn).toBeLessThanOrEqual(1);
  fireEvent.click(view.container.querySelector('[data-id="m1"]')!);
  expect(pressed).toBe("one two m1");
});

test("a row is left undrawn only after two frames of its own, however many are waiting", async () => {
  const frames: (() => void)[] = [];
  const frame = () => frames.splice(0).forEach((task) => task());
  vi.stubGlobal("requestAnimationFrame", (task: () => void) => frames.push(task));
  vi.stubGlobal("cancelAnimationFrame", () => {});
  vi.stubGlobal("CSS", { supports: () => true });
  try {
    const rows = (ids: number[]) => <ChatMessageList>{ids.map((id) => <div key={id} className="yunui-chat-row" data-id={id} />)}</ChatMessageList>;
    const view = render(rows([1]));
    const marked = (id: number) => view.container.querySelector<HTMLElement>(`[data-id="${id}"]`)!.style.contentVisibility || "";
    frame();
    view.rerender(rows([1, 2]));
    await Promise.resolve();
    frame();
    // the first has had its two, but it is still the newest: what is being written is never skipped, or it would keep
    // an old height while it grows out of sight and move under the reader's finger when they come back
    expect(marked(1)).toBe("");
    expect(marked(2)).toBe("");
    frame();
    frame();
    expect(marked(1)).toBe("auto");
    expect(marked(2)).toBe("");
    // one loaded above it does not take its place
    view.rerender(rows([0, 1, 2]));
    await Promise.resolve();
    for (let i = 0; i < 4; i++) frame();
    expect(marked(0)).toBe("auto");
    expect(marked(2)).toBe("");
  } finally {
    vi.unstubAllGlobals();
  }
});

