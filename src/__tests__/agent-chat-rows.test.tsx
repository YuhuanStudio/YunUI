import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Profiler } from "react";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import { AgentChat, AgentReply, type AgentChatEntry, type AgentChatMessage, type AgentChatProps } from "../ai/agent-chat";
import { ChatMarker } from "../chat/chat-marker";
import { MessageActions } from "../chat/message-actions";
import { ReplyNotice } from "../chat/reply-notice";

// A host's own types from before markers must still compile (checked by `tsc`).
export function hostTypes(state: AgentChatMessage[], messages: AgentChatProps["messages"]) {
  const props: Pick<AgentChatProps, "messages"> = { messages: state };
  const words: (string | undefined)[] = messages.map((message) => message.content);
  const who: (React.ReactNode | undefined)[] = messages.map((message) => message.name);
  const last: boolean | undefined = messages[0]?.streaming;
  return { props, words, who, last, parts: messages[0]?.parts?.length, sent: messages[0]?.edit?.onSubmit };
}

const composer = { value: "", onChange: () => {}, onSend: () => {} };
const bar = (root: ParentNode) => root.querySelector("[data-yunui=message-actions]") as HTMLElement | null;
const bars = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>("[data-yunui=message-actions]")];
// a chat fetches the bar, the markers and the notice when it first draws one
beforeAll(async () => {
  await act(async () => { render(<AgentChat messages={[{ id: "m", role: "marker", kind: "unread" }, { id: "a", role: "assistant", content: "x", notice: { reason: "failed" }, actionBar: { onShare: () => {} } }]} />); });
  await screen.findByText("New messages");
  await screen.findByText("The reply failed");
  await screen.findByRole("group", { name: "Message actions" });
  cleanup();
});

afterEach(() => vi.useRealTimers());

describe("MessageActions", () => {
  test("draws a control only for what the host gives, and puts the rarer ones in the menu", () => {
    const view = render(<MessageActions />);
    expect(bar(view.container)).toBeNull();
    view.rerender(<MessageActions onRetry={() => {}} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    view.rerender(<MessageActions copy="**a**" onRetry={() => {}} onRate={() => {}} onReadAloud={() => {}} onShare={() => {}} />);
    expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual(["Copy", "Try again", "Good response", "Bad response", "More"]);
    // on a phone the thumbs are rows of the menu
    expect(screen.getByRole("button", { name: "Good response" })).toHaveClass("max-sm:hidden");
  });

  test("the menu has read aloud, share, plain text and the host's rows", async () => {
    const read = vi.fn();
    render(<MessageActions copy={{ markdown: "**a**", text: "a" }} onReadAloud={read} onShare={() => {}} more={[{ id: "x", label: "Delete", onSelect: () => {} }]} />);
    fireEvent.pointerDown(screen.getByRole("button", { name: "More" }), { button: 0 });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Read aloud" }));
    expect(read).toHaveBeenCalled();
    fireEvent.pointerDown(screen.getByRole("button", { name: "More" }), { button: 0 });
    expect((await screen.findAllByRole("menuitem")).map((row) => row.textContent)).toEqual(["Read aloud", "Share", "Copy as plain text", "Delete"]);
  });

  test("a rating is taken back by pressing it again, and a thumbs down asks why when there are reasons", async () => {
    const rated = vi.fn();
    render(<MessageActions onRate={rated} reasons={["Not correct", "Too long"]} />);
    const down = screen.getByRole("button", { name: "Bad response" });
    fireEvent.click(down);
    expect(rated).toHaveBeenLastCalledWith("down");
    expect(down).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(await screen.findByRole("button", { name: "Too long" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Tell us more (optional)" }), { target: { value: " twice as long " } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(rated).toHaveBeenLastCalledWith("down", { reason: "Too long", comment: "twice as long" });
    fireEvent.click(down);
    expect(rated).toHaveBeenLastCalledWith(null);
    expect(down).toHaveAttribute("aria-pressed", "false");
  });

  test("words and the playing state are the host's", () => {
    render(<MessageActions onReadAloud={() => {}} speaking quiet labels={{ stopReading: "停止", group: "操作" }} />);
    expect(screen.getByRole("button", { name: "停止" })).toHaveAttribute("aria-pressed", "true");
    // what is playing is not hidden
    expect(screen.getByRole("group", { name: "操作" })).not.toHaveAttribute("data-quiet");
  });
});

describe("AgentChat rows", () => {
  const thread: AgentChatEntry[] = [
    { id: "d", role: "marker", kind: "date", date: new Date(2026, 0, 5) },
    { id: "u1", role: "user", content: "one", timestamp: new Date(2026, 0, 5, 14, 5), name: "Ann", quote: { text: "quoted words" } },
    { id: "a1", role: "assistant", content: "first", actionBar: { copy: "first", onRetry: () => {} } },
    { id: "u2", role: "user", content: "two", actionBar: { copy: "two" } },
    { id: "a2", role: "assistant", content: "second", actionBar: { copy: "second" }, followUps: ["Go on"] },
    { id: "m", role: "marker", kind: "unread" },
  ];

  test("only the last reply keeps its bar in view, and a new reply takes that over", () => {
    const view = render(<AgentChat messages={thread} composer={composer} />);
    expect(bars(view.container).map((each) => each.hasAttribute("data-quiet"))).toEqual([true, true, false]);
    view.rerender(<AgentChat messages={[...thread, { id: "a3", role: "assistant", content: "third", actionBar: { copy: "third" }, streaming: true }]} composer={composer} />);
    const now = bars(view.container);
    expect(now.map((each) => each.hasAttribute("data-quiet"))).toEqual([true, true, true, false]);
    // the line is kept while the reply arrives
    expect(now[3]).toHaveClass("invisible");
  });

  test("renderActionBar fills the replies that have no bar of their own, with the newest handler", () => {
    const pressed: string[] = [];
    const chat = (mark: string) => <AgentChat messages={[{ id: "a", role: "assistant", content: "x" }]} composer={composer} renderActionBar={(id) => ({ onRetry: () => pressed.push(`${mark} ${id}`) })} />;
    const view = render(chat("one"));
    view.rerender(chat("two"));
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(pressed).toEqual(["two a"]);
  });

  test("markers, times, names and quotes are drawn where they belong", () => {
    const view = render(<AgentChat messages={thread} composer={composer} locale="en-GB" />);
    const rows = [...view.container.querySelectorAll("[data-message-id]")];
    expect(rows.map((row) => row.getAttribute("data-message-id"))).toEqual(["d", "u1", "a1", "u2", "a2", "m"]);
    expect(rows[0]).toHaveTextContent(/Mon,? 5 January/);
    // one person in the thread: their name says nothing
    expect(rows[1]).not.toHaveTextContent("Ann");
    expect(rows[1].querySelector("time")).toHaveTextContent("14:05");
    expect(rows[1]).toHaveTextContent("quoted words");
    expect(rows[5]).toHaveTextContent("New messages");
  });

  test("follow-ups stand under the newest reply only, once it has finished", () => {
    const picked = vi.fn();
    const chat = (extra: AgentChatEntry[], streaming = false) => <AgentChat composer={composer} messages={[{ id: "a", role: "assistant", content: "x", followUps: ["Go on"], onFollowUp: picked, streaming }, ...extra]} />;
    const view = render(chat([], true));
    expect(screen.queryByRole("button", { name: "Go on" })).toBeNull();
    view.rerender(chat([]));
    fireEvent.click(screen.getByRole("button", { name: "Go on" }));
    expect(picked).toHaveBeenCalledWith("Go on", 0);
    view.rerender(chat([{ id: "u", role: "user", content: "more" }]));
    expect(screen.queryByRole("button", { name: "Go on" })).toBeNull();
  });

  test("a notice stands for the answer that is not there", () => {
    const again = vi.fn();
    render(<AgentChat composer={composer} messages={[{ id: "a", role: "assistant", content: "", emptyText: "No answer", notice: { reason: "stopped", onContinue: again } }]} />);
    expect(screen.queryByText("No answer")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(again).toHaveBeenCalled();
  });

  test("without a composer there is no dock", () => {
    const view = render(<AgentChat messages={thread} />);
    expect(view.container.querySelector("[data-chat-dock]")).toBeNull();
    expect(view.container.querySelector("textarea")).toBeNull();
  });

  test("rows built anew with the same days and bars are not drawn again for a keystroke", () => {
    let drawn = 0;
    const Words = ({ text }: { text: string }) => { drawn += 1; return <p>{text}</p>; };
    const make = (): AgentChatEntry[] => Array.from({ length: 60 }, (_, i): AgentChatEntry => i % 10 === 0
      ? { id: `k${i}`, role: "marker", kind: "date", date: new Date(2026, 0, 1 + i) }
      : { id: `k${i}`, role: i % 2 ? "assistant" : "user", content: `message ${i}`, timestamp: new Date(2026, 0, 1, 9, i), followUps: ["a"] });
    const chat = (value: string) => <AgentChat messages={make()} composer={{ ...composer, value }} renderContent={(text) => <Words text={text} />} />;
    let commits = 0;
    const view = render(<Profiler id="p" onRender={() => commits++}>{chat("")}</Profiler>);
    drawn = 0;
    view.rerender(<Profiler id="p" onRender={() => commits++}>{chat("t")}</Profiler>);
    expect(drawn).toBe(0);
  });
});

describe("ReplyNotice", () => {
  test("counts down by writing its own text, renders nothing for a second going by, then lets retry be pressed", () => {
    vi.useFakeTimers({ now: 0 });
    let commits = 0;
    const view = render(<Profiler id="n" onRender={() => commits++}><ReplyNotice reason="rate-limit" retryAt={65_000} onRetry={() => {}} /></Profiler>);
    const retry = screen.getByRole("button", { name: "Try again" });
    expect(view.container).toHaveTextContent("Try again in 1:05");
    expect(retry).toBeDisabled();
    const before = commits;
    act(() => { vi.advanceTimersByTime(5000); });
    expect(view.container).toHaveTextContent("Try again in 1:00");
    expect(commits).toBe(before);
    act(() => { vi.advanceTimersByTime(60_000); });
    expect(view.container.querySelector("[data-yunui=reply-notice-countdown]")).toBeNull();
    expect(retry).toBeEnabled();
  });
});

test("a compacted marker opens what was kept", () => {
  render(<ChatMarker kind="compacted" summary="We chose SQLite." />);
  const button = screen.getByRole("button", { name: "Summary" });
  const body = document.getElementById(button.getAttribute("aria-controls")!)!;
  expect(body).not.toBeVisible();
  fireEvent.click(button);
  expect(within(body).getByText("We chose SQLite.")).toBeVisible();
});

test("the reasoning block takes its state from the host and says what a click asked for", () => {
  const asked = vi.fn();
  const chat = (open: boolean) => <AgentReply content="x" reasoning={{ content: "because", open, onOpenChange: asked }} />;
  const view = render(chat(false));
  const button = view.container.querySelector("[aria-expanded]") as HTMLElement;
  fireEvent.click(button);
  expect(asked).toHaveBeenCalledWith(true);
  expect(button).toHaveAttribute("aria-expanded", "false");
  view.rerender(chat(true));
  expect(button).toHaveAttribute("aria-expanded", "true");
});

test("a speaker who goes on is not named again, until another speaks or a marker comes between", () => {
  const say = (id: string, name: string): AgentChatEntry => ({ id, role: "assistant", name, content: id });
  const view = render(<AgentChat groupSpeakers messages={[say("a", "Ada"), say("b", "Ada"), say("c", "Bo"), say("d", "Bo"), { id: "m", role: "marker", kind: "unread" }, say("e", "Bo")]} />);
  const named = (id: string) => [...view.container.querySelectorAll(`[data-message-id="${id}"] .font-semibold`)].length;
  expect(["a", "b", "c", "d", "e"].map(named)).toEqual([1, 0, 1, 0, 1]);
  // still said to a reader
  expect(view.container.querySelector('[data-message-id="b"] .sr-only')).toHaveTextContent("Ada");
  view.rerender(<AgentChat messages={[say("a", "Ada"), say("b", "Ada")]} />);
  expect(named("b")).toBe(1);
});

test("a reader's name is shown only when the thread has more than one", () => {
  const ask = (id: string, name: string): AgentChatEntry => ({ id, role: "user", name, content: id });
  const view = render(<AgentChat messages={[ask("a", "Ann"), ask("b", "Ann")]} />);
  expect(view.container).not.toHaveTextContent("Ann");
  view.rerender(<AgentChat messages={[ask("a", "Ann"), ask("b", "Ben")]} />);
  expect(view.container).toHaveTextContent("Ann");
  expect(view.container).toHaveTextContent("Ben");
});

test("markers that happen together share one line, and a date stands alone", async () => {
  const mark = (id: string, kind: "date" | "model" | "compacted" | "checkpoint" | "unread"): AgentChatEntry => ({ id, role: "marker", kind, ...(kind === "date" ? { date: 0 } : null), ...(kind === "compacted" ? { summary: "kept" } : null) });
  const view = render(<AgentChat messages={[mark("d", "date"), mark("m", "model"), mark("c", "compacted"), mark("p", "checkpoint"), mark("u", "unread")]} />);
  await screen.findByText("Model changed");
  expect(view.container.querySelectorAll("[data-yunui=chat-marker]")).toHaveLength(3);
  expect(view.container.querySelector('[data-message-id="m"]')).toHaveTextContent(/Model changed.*Context compacted.*Checkpoint/);
  expect(view.container.querySelector('[data-message-id="p"]')).toHaveTextContent("Checkpoint");
  fireEvent.click(screen.getByRole("button", { name: "Summary" }));
  expect(screen.getByText("kept")).toBeVisible();
});
