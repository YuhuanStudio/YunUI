import { Profiler, useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AgentChat, type AgentChatMessage } from "../ai/agent-chat";
import { Picker } from "../primitives/picker";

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

// An arrow press moves the highlight from one row to the next: those two are drawn, not the list.
describe("Picker redraws", () => {
  it("draws two rows on an arrow press in a long list", () => {
    let rows = 0;
    // a row reads its description each time it is drawn, and nothing else in the picker does
    const options = Array.from({ length: 100 }, (_, i) => ({ value: `v${i}`, label: `Option ${i}`, get description() { rows += 1; return "about"; } }));
    render(<Picker aria-label="Big" options={options} value="v3" onChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Big/ }));
    const search = screen.getByRole("combobox");
    fireEvent.keyDown(search, { key: "ArrowDown" });
    rows = 0;
    fireEvent.keyDown(search, { key: "ArrowDown" });
    // a row reads it about five times: two rows, not a hundred
    expect(rows).toBeLessThanOrEqual(12);
    expect(rows).toBeGreaterThan(0);
  });
});
