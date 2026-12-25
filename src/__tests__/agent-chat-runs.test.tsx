import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { AgentChat, type AgentChatMessage } from "../ai/agent-chat";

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
