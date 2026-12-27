import { useState } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArtifactCard, type ArtifactChange } from "../ai/artifact-card";
import { ArtifactPanel } from "../ai/artifact-panel";
import { CommandOutput } from "../ai/command-output";
import { conversationText } from "../chat/conversation-export";
import { tableCsv, tableMarkdown } from "../content/table-text";
import { ansiLines, ansiStart, ansiText } from "../lib/ansi";
import { fileName } from "../lib/download";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const versions = [{ id: "a", source: "one", note: "First draft" }, { id: "b", source: "two", note: "Shorter" }];

describe("ArtifactPanel", () => {
  it("shows the newest version, goes back, and follows a new one only from the newest", () => {
    const { rerender } = render(<ArtifactPanel title="Notes" versions={versions} />);
    expect(screen.getByText("two")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Version 1 of 2" }));
    expect(screen.getByText("one")).toBeTruthy();
    const more = [...versions, { id: "c", source: "three" }];
    rerender(<ArtifactPanel title="Notes" versions={more} />);
    expect(screen.getByText("one")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Version 3 of 3" }));
    rerender(<ArtifactPanel title="Notes" versions={[...more, { id: "d", source: "four" }]} />);
    expect(screen.getByText("four")).toBeTruthy();
  });

  it("steps through the versions with the arrows and, past twelve, with a switcher", () => {
    const onVersionChange = vi.fn();
    render(<ArtifactPanel title="Notes" versions={versions} onVersionChange={onVersionChange} />);
    fireEvent.keyDown(screen.getByRole("radiogroup"), { key: "ArrowLeft" });
    expect(onVersionChange).toHaveBeenCalledWith("a");
    cleanup();
    render(<ArtifactPanel title="Notes" versions={Array.from({ length: 13 }, (_, i) => ({ id: String(i), source: "x" }))} />);
    expect(screen.queryByRole("radiogroup")).toBeNull();
    expect(screen.getByText("13 / 13")).toBeTruthy();
  });

  it("closes by its button and by Escape, and only when the host can close it", () => {
    const onOpenChange = vi.fn();
    render(<ArtifactPanel title="Notes" versions={versions} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.keyDown(screen.getByRole("region", { name: "Notes" }), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledTimes(2);
    cleanup();
    render(<ArtifactPanel title="Notes" versions={versions} />);
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("does not begin as a sheet over a phone's page: it comes when the reader asks", async () => {
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(360);
    const onOpenChange = vi.fn();
    const Host = () => {
      const [open, setOpen] = useState(true);
      return <><button type="button" onClick={() => setOpen(true)}>card</button><ArtifactPanel title="Notes" versions={versions} open={open} onOpenChange={(next) => { onOpenChange(next); setOpen(next); }}>thread</ArtifactPanel></>;
    };
    // the sheet is fetched when it is first needed
    await import("../ai/artifact-sheet");
    await act(async () => { render(<Host />); });
    expect(onOpenChange.mock.calls).toEqual([[false]]);
    expect(screen.queryByRole("dialog")).toBeNull();
    await act(async () => { fireEvent.click(screen.getByText("card")); });
    await vi.waitFor(() => expect(document.querySelector("[role=dialog]")).not.toBeNull(), 4000);
  });

  it("keeps the thread mounted when it is shut and opened", () => {
    const { rerender } = render(<ArtifactPanel title="Notes" versions={versions} open={false}><input aria-label="thread" /></ArtifactPanel>);
    const thread = screen.getByLabelText("thread");
    rerender(<ArtifactPanel title="Notes" versions={versions} open><input aria-label="thread" /></ArtifactPanel>);
    expect(screen.getByLabelText("thread")).toBe(thread);
    expect(screen.getByRole("separator").getAttribute("aria-valuenow")).toBe("480");
    fireEvent.keyDown(screen.getByRole("separator"), { key: "Home" });
    expect(screen.getByRole("separator").getAttribute("aria-valuenow")).toBe("320");
  });
});

const changes: ArtifactChange[] = [
  { name: "a.ts", hunks: [{ id: "h1", lines: [{ content: "x", kind: "add" }] }, { id: "h2", lines: [{ content: "y", kind: "remove" }] }] },
  { name: "b.ts", lines: [{ content: "z", kind: "add" }] },
];
const row = (name: string) => screen.getByRole("group", { name });
const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });

describe("ArtifactCard review", () => {
  const draw = async (props: Parameters<typeof ArtifactCard>[0]["review"]) => {
    await act(async () => { render(<ArtifactCard title="Change" changes={changes} review={props} />); });
    await screen.findByRole("group", { name: "a.ts, Change 1 of 2" });
  };

  it("answers with A and R, moves on to what is open, and takes an answer back with U", async () => {
    const onDecisionsChange = vi.fn();
    await draw({ onDecisionsChange });
    act(() => row("a.ts, Change 1 of 2").focus());
    press("a");
    expect(document.activeElement).toBe(row("a.ts, Change 2 of 2"));
    press("r");
    expect(document.activeElement).toBe(row("b.ts"));
    expect(onDecisionsChange).toHaveBeenLastCalledWith({ h1: "accepted", h2: "rejected" });
    expect(screen.getByText("1 of 3 left")).toBeTruthy();
    press("k");
    press("u");
    expect(onDecisionsChange).toHaveBeenLastCalledWith({ h1: "accepted" });
  });

  it("accepts all that is left and leaves what was answered", async () => {
    const onDecide = vi.fn();
    await draw({ defaultDecisions: { h1: "rejected" }, onDecide });
    fireEvent.click(screen.getByRole("button", { name: "Accept all" }));
    expect(onDecide).toHaveBeenCalledWith(["h2", "b.ts"], "accepted");
    expect(screen.getByText("2 accepted, 1 rejected")).toBeTruthy();
  });

  it("answers nothing while disabled", async () => {
    const onDecide = vi.fn();
    await draw({ disabled: true, onDecide });
    act(() => row("b.ts").focus());
    press("a");
    expect(onDecide).not.toHaveBeenCalled();
  });
});

describe("ansi", () => {
  it("colours runs, rewrites a line on a carriage return and drops other escapes", () => {
    const lines = ansiLines(ansiStart(), "\u001b[31mbad\u001b[0m ok\n10%\r100%\n\u001b[2Jx\u001b]0;title\u0007y");
    expect(lines[0]!.runs).toEqual([{ text: "bad", cls: "text-error" }, { text: " ok", cls: "" }]);
    expect(ansiText(lines)).toBe("bad ok\n100%\nxy");
  });

  it("reads a sequence that arrives in two pieces, and keeps the finished lines", () => {
    const state = ansiStart();
    const first = ansiLines(state, "a\n\u001b[3");
    const second = ansiLines(state, "a\n\u001b[32mb\n");
    expect(second[0]).toBe(first[0]);
    expect(second[1]!.runs).toEqual([{ text: "b", cls: "text-success" }]);
    expect(ansiLines(state, "new")).toHaveLength(1);
  });
});

describe("CommandOutput", () => {
  it("folds the middle of a long output and says how it ended", () => {
    const output = Array.from({ length: 500 }, (_, i) => `line ${i + 1}`).join("\n");
    render(<CommandOutput command="make" output={output} exitCode={2} duration="3s" />);
    expect(screen.getByText("Exit 2")).toBeTruthy();
    expect(screen.queryByText("line 200")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show 380 hidden lines" }));
    expect(screen.getByText("line 200")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hide 380 lines" })).toBeTruthy();
  });

  it("shows hidden characters instead of letting them reorder a line", () => {
    render(<CommandOutput output={"a\u202eb"} />);
    expect(screen.getByText("a[U+202E]b")).toBeTruthy();
  });
});

const table = (html: string) => {
  const el = document.createElement("table");
  el.innerHTML = html;
  return el;
};

describe("a table written out", () => {
  const el = table(`<thead><tr><th>Plan</th><th style="text-align: right">Price</th></tr></thead><tbody><tr><td><a href="/t">Team | A</a></td><td><strong>$12</strong></td></tr><tr><td>=SUM(A1)</td><td>-5</td></tr><tr><td>say "hi", then</td><td></td></tr></tbody>`);
  it("as Markdown keeps links, bold and alignment, and escapes pipes", () => {
    expect(tableMarkdown(el).split("\n").slice(0, 3)).toEqual(["| Plan | Price |", "| --- | ---: |", "| [Team \\| A](/t) | **$12** |"]);
  });
  it("as CSV quotes what needs it and never hands a spreadsheet a formula", () => {
    expect(tableCsv(el)).toBe('Plan,Price\r\nTeam | A,$12\r\n\'=SUM(A1),-5\r\n"say ""hi"", then",');
  });
});

describe("a conversation written out", () => {
  const words = { you: "You", assistant: "Assistant", sources: "Sources" };
  const data = { messages: [
    { id: "d", role: "marker", kind: "day" },
    { id: "u", role: "user", content: "Why?", timestamp: new Date("2026-01-02T03:04:05Z") },
    { id: "a", role: "assistant", parts: [{ type: "reasoning", content: "hm" }, { type: "text", content: "Because." }, { type: "artifact", title: "Notes", onOpen: () => {} }], sources: [{ id: "s", name: "Guide", href: "https://example.com" }], actions: <button /> },
  ] };
  it("as Markdown says who said what", () => {
    expect(conversationText("markdown", "Chat", data, words)).toBe("# Chat\n\n## You\n\nWhy?\n\n## Assistant\n\nBecause.\n\n[Notes]\n\nSources:\n\n- [Guide](https://example.com)\n");
  });
  it("as JSON holds plain data only", () => {
    expect(JSON.parse(conversationText("json", "Chat", data, words))).toEqual({ title: "Chat", messages: [
      { id: "u", role: "user", content: "Why?", timestamp: "2026-01-02T03:04:05.000Z" },
      { id: "a", role: "assistant", content: "Because.\n\n[Notes]", sources: [{ name: "Guide", url: "https://example.com" }] },
    ] });
  });
  it("makes a file name of any title", () => {
    expect(fileName('a/b: "c"? 中文', "md")).toBe("a b c 中文.md");
    expect(fileName("..", "md", "conversation")).toBe("conversation.md");
  });
});
