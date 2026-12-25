import { Profiler, useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AgentChat, type AgentChatMessage } from "../ai/agent-chat";

// Finished rows are host data that has not changed: neither a streaming reply nor a keystroke may draw them again.
const finished: AgentChatMessage[] = Array.from({ length: 50 }, (_, i) => ({
  id: `m${i}`, role: i % 2 ? "assistant" : "user", content: `finished ${i}`,
}));

let drawn: string[] = [];
const renderContent = (text: string) => { drawn.push(text); return <p>{text}</p>; };

function Host({ reply }: { reply: string }) {
  const [value, setValue] = useState("");
  return <AgentChat messages={[...finished, { id: "live", role: "assistant", content: reply, streaming: true }]} renderContent={renderContent} composer={{ value, onChange: setValue, onSend: () => {}, placeholder: "Type" }} />;
}

describe("AgentChat redraws", () => {
  it("draws only the streaming reply while it grows, and no reply on a keystroke", () => {
    let commits = 0;
    const view = (reply: string) => <Profiler id="chat" onRender={() => { commits += 1; }}><Host reply={reply} /></Profiler>;
    const { rerender } = render(view("a"));
    drawn = [];
    rerender(view("a b"));
    expect(drawn.filter((text) => text.startsWith("finished"))).toEqual([]);
    drawn = [];
    fireEvent.change(screen.getByPlaceholderText("Type"), { target: { value: "h" } });
    expect(drawn).toEqual([]);
    expect(commits).toBeGreaterThan(1);
  });
});
