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
    // the streaming reply may catch up here, as its words reached it without the transcript being drawn
    expect(drawn.filter((text) => text.startsWith("finished"))).toEqual([]);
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

// As hosts write it: every function inline, elements per message built again on each render.
describe("AgentChat with everything inline", () => {
  it("holds finished answers while another streams, and is not stale", () => {
    const drawnBodies: string[] = [];
    const Body = ({ text, tone }: { text: string; tone: string }) => { drawnBodies.push(text); return <p data-tone={tone}>{text}</p>; };
    function Inline({ reply, tone, liked }: { reply: string; tone: string; liked: boolean }) {
      const rows: AgentChatMessage[] = Array.from({ length: 10 }, (_, i) => ({
        id: `m${i}`, role: "assistant", content: `answer ${i}`, sources: [{ id: "s", name: "Page", href: "https://a.example" }],
        actions: <button type="button" onClick={() => {}}>{liked && i === 3 ? "Liked" : "Like"}</button>,
      }));
      return <AgentChat messages={[...rows, { id: "live", role: "assistant", content: reply, streaming: true }]} renderContent={(text) => <Body text={text} tone={tone} />} renderBadges={(id) => <span>badge {id}</span>} composer={{ value: "", onChange: () => {}, onSend: () => {} }} />;
    }
    const { rerender } = render(<Inline reply="a" tone="plain" liked={false} />);
    drawnBodies.length = 0;
    rerender(<Inline reply="a b" tone="plain" liked={false} />);
    expect(drawnBodies.filter((text) => text.startsWith("answer"))).toEqual([]);
    rerender(<Inline reply="a b" tone="plain" liked />);
    expect(screen.getByRole("button", { name: "Liked" })).toBeInTheDocument();
    rerender(<Inline reply="a b" tone="loud" liked />);
    expect(drawnBodies.filter((text) => text.startsWith("answer"))).toHaveLength(10);
    expect(screen.getByText("badge m3")).toBeInTheDocument();
  });
});
