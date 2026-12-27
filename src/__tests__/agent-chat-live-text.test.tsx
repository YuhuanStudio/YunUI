import { act, fireEvent, render, waitFor } from "@testing-library/react";
import { Profiler } from "react";
import { expect, test, vi } from "vitest";
import { AgentChat, type AgentChatMessage } from "../ai/agent-chat";

const composer = { value: "", onChange: () => {}, onSend: () => {} };
const done: AgentChatMessage[] = Array.from({ length: 12 }, (_, i) => ({ id: `m${i}`, role: i % 2 ? "assistant" : "user", content: `message ${i}` }));
const live = (content: string, more: Partial<AgentChatMessage> = {}): AgentChatMessage => ({ id: "live", role: "assistant", content, streaming: true, ...more });

/** A host as they write them: new objects, new elements and new functions on every render. */
function chat(words: string, { tone = "plain", label = "copy", onPick = (_: string) => {}, calls = [] as string[] } = {}) {
  return (
    <AgentChat
      composer={composer}
      messages={[...done.map((m) => ({ ...m })), live(words)]}
      renderContent={(text) => { calls.push(text); return <p data-tone={tone}>{text}</p>; }}
      renderActions={(id) => <button onClick={() => onPick(`${label} ${id} ${words}`)}>act {id}</button>}
    />
  );
}
const said = (view: ReturnType<typeof render>) => view.container.querySelector('[data-message-id="live"]')!.textContent;

test("a render that only brings words asks the renderer for the streaming row alone, and the words arrive", async () => {
  const calls: string[] = [];
  const view = render(chat("one", { calls }));
  calls.length = 0;
  view.rerender(chat("one two ", { calls }));
  await waitFor(() => expect(said(view)).toContain("two"));
  expect(calls.filter((text) => text.startsWith("message"))).toEqual([]);
});

test("such a render draws none of the transcript", async () => {
  let drawn = 0;
  const Body = ({ text }: { text: string }) => { if (text.startsWith("message")) drawn += 1; return <p>{text}</p>; };
  let commits: number[] = [];
  const tree = (words: string) => <Profiler id="chat" onRender={(_, __, actual) => commits.push(actual)}><AgentChat composer={composer} messages={[...done, live(words)]} renderContent={(text) => <Body text={text} />} /></Profiler>;
  const view = render(tree("one "));
  drawn = 0;
  view.rerender(tree("one two "));
  await waitFor(() => expect(said(view)).toContain("two"));
  expect(drawn).toBe(0);
});

test("a render with no new word reaches every row at once, and the end of the stream brings all that waited", async () => {
  const view = render(chat("one "));
  view.rerender(chat("one two ", { tone: "loud" }));
  await waitFor(() => expect(said(view)).toContain("two"));
  // caused by the text as far as anyone can tell: the finished rows are not asked
  expect(view.container.querySelectorAll('[data-message-id="m1"] [data-tone="plain"]')).toHaveLength(1);
  view.rerender(chat("one two ", { tone: "loud" }));
  expect(view.container.querySelectorAll('[data-tone="plain"]')).toHaveLength(0);
});

test("a press on a finished row finds the host's newest handler, however many words have gone by", () => {
  let picked = "";
  const onPick = (what: string) => { picked = what; };
  const view = render(chat("one ", { onPick }));
  view.rerender(chat("one two ", { onPick, label: "new" }));
  view.rerender(chat("one two three ", { onPick, label: "newest" }));
  fireEvent.click(view.getByText("act m1"));
  expect(picked).toBe("newest m1 one two three ");
});

test("when the words pause, the rest of the transcript catches up by itself", () => {
  vi.useFakeTimers();
  try {
    const view = render(chat("one "));
    view.rerender(chat("one two ", { tone: "loud" }));
    act(() => { vi.advanceTimersByTime(600); });
    expect(view.container.querySelectorAll('[data-tone="plain"]')).toHaveLength(0);
  } finally {
    vi.useRealTimers();
  }
});

test("words that come between other news are never older than what is on screen", async () => {
  const view = render(chat("one "));
  view.rerender(chat("one two "));
  view.rerender(chat("one two three ", { tone: "loud" }));
  view.rerender(chat("one two three ", { tone: "loud" }));
  await waitFor(() => expect(said(view)).toContain("three"));
  view.rerender(chat("one two three four "));
  await waitFor(() => expect(said(view)).toContain("four"));
  expect(said(view)).toContain("one two three four");
});

test("a part's words travel the same way, and the first word of an empty reply is drawn whole", async () => {
  const tree = (words: string) => <AgentChat composer={composer} messages={[{ id: "live", role: "assistant", streaming: true, parts: [{ id: "t", type: "text", content: words, streaming: true }] }]} renderContent={(text) => <p>{text}</p>} />;
  const view = render(tree(""));
  view.rerender(tree("first "));
  await waitFor(() => expect(view.container.textContent).toContain("first"));
  view.rerender(tree("first second "));
  await waitFor(() => expect(view.container.textContent).toContain("second"));
});

test("a key in the composer draws no part of the transcript; a change of the host's own does at once; a pause catches up", () => {
  vi.useFakeTimers();
  try {
    let asked = 0;
    const tree = (value: string, tone = "plain") => <AgentChat composer={{ ...composer, value }} messages={done.map((m) => ({ ...m }))} renderContent={(text) => { asked += 1; return <p data-tone={tone}>{text}</p>; }} />;
    const view = render(tree(""));
    asked = 0;
    view.rerender(tree("h"));
    view.rerender(tree("he"));
    expect(asked).toBe(0);
    // not the text's doing: asked at once
    view.rerender(tree("he", "loud"));
    expect(view.container.querySelectorAll('[data-tone="plain"]')).toHaveLength(0);
    // what a key held back arrives with the pause
    view.rerender(tree("hel", "quiet"));
    expect(view.container.querySelectorAll('[data-tone="quiet"]')).toHaveLength(0);
    act(() => { vi.advanceTimersByTime(600); });
    expect(view.container.querySelectorAll('[data-tone="loud"]')).toHaveLength(0);
  } finally {
    vi.useRealTimers();
  }
});
