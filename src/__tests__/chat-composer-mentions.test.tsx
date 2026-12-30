import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { AgentChat } from "../ai";
import { ChatComposer, ChatMessage, type ChatComposerMenuItem, type ChatComposerProps, type ChatMention } from "../chat";
import { conversationText } from "../chat/conversation-export";
import { standText } from "../ai/agent-chat-stand-in";

const image: ChatComposerMenuItem = { id: "image", label: "Image gen", icon: <svg />, group: "tools", keywords: ["圖", "draw"] };
const docs: ChatComposerMenuItem = { id: "docs", label: "Docs", group: "files" };
const web: ChatComposerMenuItem = { id: "web", label: "Web search" };
const locked: ChatComposerMenuItem = { id: "video", label: "Video", group: "tools", disabledReason: "Needs Pro" };

type Extra = Partial<ChatComposerProps> & { initial?: string; marks?: ChatMention[]; spy?: (value: string, mentions?: ChatMention[]) => void };
function Host({ initial = "", marks, spy, ...props }: Extra) {
  const [value, setValue] = useState(initial);
  const [mentions, setMentions] = useState(marks);
  return (
    <ChatComposer
      {...props}
      value={value}
      onChange={(next) => { spy?.(next); setValue(next); }}
      onSend={props.onSend ?? (() => {})}
      mentions={mentions}
      onMentionsChange={(next) => { spy?.("(mentions)", next); setMentions(next); }}
    />
  );
}
const box = () => screen.getByRole("textbox") as HTMLTextAreaElement;
/** Typing at the end, as a browser reports it. */
function type(text: string, caret = text.length) {
  fireEvent.change(box(), { target: { value: text, selectionStart: caret, selectionEnd: caret } });
}
const key = (name: string, more: object = {}) => fireEvent.keyDown(box(), { key: name, ...more });
const options = () => screen.queryAllByRole("option").map((option) => option.getAttribute("aria-label"));
const ready = () => waitFor(() => expect(box()).not.toHaveAttribute("readonly"));
const mirror = () => document.querySelector("[data-yunui=chat-composer-mirror]");

describe("the @ menu", () => {
  const sourceItems = [image, docs, web, locked];
  const sourceGroups = [{ id: "files", label: "Files" }, { id: "tools", label: "Tools" }];

  it("lists ungrouped rows first, then the groups in the given order, with named groups", () => {
    render(<Host sourceItems={sourceItems} sourceGroups={sourceGroups} onSourceToggle={() => {}} />);
    type("@");
    expect(options()).toEqual(["Web search", "Docs", "Image gen", "Video"]);
    expect(screen.getAllByRole("group").map((group) => document.getElementById(group.getAttribute("aria-labelledby")!)!.textContent)).toEqual(["Files", "Tools"]);
    type("@vid");
    expect(screen.getAllByRole("group")).toHaveLength(1);
  });

  it("finds by keyword and ranks it under the name", () => {
    render(<Host sourceItems={[image, { id: "d", label: "Drawing board" }]} onSourceToggle={() => {}} />);
    type("@draw");
    expect(options()).toEqual(["Drawing board", "Image gen"]);
    expect(screen.queryByText("draw")).toBeNull();
  });

  it("reaches a row with a reason, reads it, and neither Enter nor a press does anything", () => {
    const onSourceToggle = vi.fn();
    const onSend = vi.fn();
    render(<Host sourceItems={[web, locked]} onSourceToggle={onSourceToggle} onSend={onSend} />);
    type("@");
    key("ArrowDown");
    const row = screen.getByRole("option", { name: "Video" });
    expect(box().getAttribute("aria-activedescendant")).toBe(row.id);
    expect(row).toHaveAttribute("aria-disabled", "true");
    expect(row).not.toBeDisabled();
    expect(row).toHaveAccessibleDescription("Needs Pro");
    key("Enter");
    fireEvent.click(row);
    expect(onSourceToggle).not.toHaveBeenCalled();
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(box().value).toBe("@");
  });

  it("takes the best match that can be chosen", () => {
    const onSourceToggle = vi.fn();
    render(<Host sourceItems={[locked, { id: "v", label: "Video notes" }]} onSourceToggle={onSourceToggle} />);
    type("@video");
    key("Enter");
    expect(onSourceToggle).toHaveBeenCalledWith("v", true);
  });

  it.each(["幫我@", "請用，@", "（@", "한글@"])("opens after %s", (text) => {
    render(<Host sourceItems={[web]} onSourceToggle={() => {}} />);
    type(text);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it.each(["a@", "3@", "Ａ@", "幫我/"])("stays shut after %s", (text) => {
    render(<Host sourceItems={[web]} onSourceToggle={() => {}} commandItems={[{ id: "c", label: "/c" }]} />);
    type(text);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("searches several words while something matches, and closes when nothing does", () => {
    const onSend = vi.fn();
    render(<Host sourceItems={[image]} onSourceToggle={() => {}} onSend={onSend} />);
    type("@image g");
    expect(options()).toEqual(["Image gen"]);
    type("@image gem");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.queryByRole("status", { name: "Sources" })).toBeNull();
    key("Enter");
    expect(onSend).toHaveBeenCalledOnce();
    // a name written out in full is done with
    type("@Image gen ");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("names the button and its row apart from the list", () => {
    render(<Host sourceItems={[web]} labels={{ sources: "Things", sourcesButton: "Add context" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Add context" }));
    expect(screen.getByRole("listbox", { name: "Things" })).toBeInTheDocument();
  });
});

describe("Backspace at the start", () => {
  const props = { sourceItems: [web, docs], selectedSourceIds: ["web", "docs"] };
  it("takes the last chip", () => {
    const onSourceToggle = vi.fn();
    render(<Host {...props} initial="hi" onSourceToggle={onSourceToggle} />);
    box().setSelectionRange(0, 0);
    key("Backspace");
    expect(onSourceToggle).toHaveBeenCalledExactlyOnceWith("docs", false);
  });
  it("leaves them for a selection, a caret further on, a held key, and with mentions", () => {
    const onSourceToggle = vi.fn();
    const { unmount } = render(<Host {...props} initial="hi" onSourceToggle={onSourceToggle} />);
    box().setSelectionRange(0, 2);
    key("Backspace");
    box().setSelectionRange(1, 1);
    key("Backspace");
    box().setSelectionRange(0, 0);
    key("Backspace", { repeat: true });
    unmount();
    render(<Host {...props} marks={[]} onSourceToggle={onSourceToggle} />);
    key("Backspace");
    expect(onSourceToggle).not.toHaveBeenCalled();
  });
});

describe("mentions", () => {
  const start = { sourceItems: [image, web], marks: [] as ChatMention[] };

  it("makes one in place of the typed query", async () => {
    const spy = vi.fn();
    const onSourceToggle = vi.fn();
    render(<Host {...start} spy={spy} onSourceToggle={onSourceToggle} />);
    await waitFor(() => expect(mirror()).toBeNull());
    await act(() => import("../chat/composer-mentions"));
    type("幫我@ima");
    key("Enter");
    await waitFor(() => expect(box().value).toBe("幫我@Image gen "));
    expect(spy).toHaveBeenCalledWith("幫我 ");
    expect(spy).toHaveBeenCalledWith("(mentions)", [expect.objectContaining({ id: "image", label: "Image gen", at: 2 })]);
    expect(onSourceToggle).toHaveBeenCalledExactlyOnceWith("image", true);
    expect(box().selectionStart).toBe("幫我@Image gen ".length);
    expect(mirror()!.querySelector("[data-yunui=mention]")!.textContent).toBe("@Image gen");
  });

  it("never deselects, and works with no onSourceToggle", async () => {
    render(<Host {...start} />);
    await ready();
    await act(() => import("../chat/composer-mentions"));
    type("@web");
    key("Enter");
    await waitFor(() => expect(box().value).toBe("@Web search "));
  });

  const one: ChatMention[] = [{ id: "web", label: "Web search", at: 3 }];

  it("shifts with typing before it, calling each handler once", async () => {
    const spy = vi.fn();
    render(<Host initial="ab cd" marks={one} spy={spy} />);
    await ready();
    expect(box().value).toBe("ab @Web searchcd");
    type("xab @Web searchcd", 1);
    expect(spy.mock.calls).toEqual([["xab cd"], ["(mentions)", [{ id: "web", label: "Web search", at: 4 }]]]);
    spy.mockClear();
    type("xab @Web searchcd!");
    expect(spy.mock.calls).toEqual([["xab cd!"]]);
  });

  it("goes whole on Backspace, and comes back with the browser's undo", async () => {
    const spy = vi.fn();
    render(<Host initial="ab cd" marks={one} spy={spy} />);
    await ready();
    box().focus();
    box().setSelectionRange(14, 14);
    key("Backspace");
    expect([box().selectionStart, box().selectionEnd]).toEqual([3, 14]);
    type("ab cd", 3);
    expect(spy.mock.calls).toEqual([["(mentions)", []]]);
    fireEvent.input(box(), { target: { value: "ab @Web searchcd" }, inputType: "historyUndo" });
    expect(spy).toHaveBeenLastCalledWith("(mentions)", one);
    expect(mirror()!.querySelector("[data-yunui=mention]")).not.toBeNull();
  });

  it("selects it whole on Delete in front of it", async () => {
    render(<Host initial="ab cd" marks={one} />);
    await ready();
    box().focus();
    box().setSelectionRange(3, 3);
    key("Delete");
    expect([box().selectionStart, box().selectionEnd]).toEqual([3, 14]);
  });

  it("keeps the caret out of it", async () => {
    render(<Host initial="ab cd" marks={one} />);
    await ready();
    box().focus();
    box().setSelectionRange(3, 3);
    fireEvent.keyUp(box(), { key: "ArrowRight" });
    box().setSelectionRange(4, 4);
    fireEvent.keyUp(box(), { key: "ArrowRight" });
    expect(box().selectionStart).toBe(14);
    box().setSelectionRange(13, 13);
    fireEvent.keyUp(box(), { key: "ArrowLeft" });
    expect(box().selectionStart).toBe(3);
    fireEvent.pointerDown(box());
    box().setSelectionRange(12, 12);
    fireEvent.pointerUp(window);
    expect(box().selectionStart).toBe(14);
  });

  it("does not rewrite the field while an input method is writing", async () => {
    const spy = vi.fn();
    render(<Host initial="ab cd" marks={one} spy={spy} />);
    await ready();
    fireEvent.compositionStart(box());
    fireEvent.input(box(), { target: { value: "ab @Web searchㄓcd", selectionStart: 15, selectionEnd: 15 }, isComposing: true });
    expect(box().value).toBe("ab @Web searchㄓcd");
    fireEvent.input(box(), { target: { value: "ab @Web search中cd", selectionStart: 15, selectionEnd: 15 }, isComposing: true });
    fireEvent.compositionEnd(box());
    expect(box().value).toBe("ab @Web search中cd");
    expect(spy).toHaveBeenLastCalledWith("ab 中cd");
  });

  it("sends with only mentions, and does not hand Up to the host", async () => {
    const onSend = vi.fn();
    const onEditLast = vi.fn();
    render(<Host marks={[{ id: "web", label: "Web search", at: 0 }]} onSend={onSend} onEditLast={onEditLast} />);
    await ready();
    key("ArrowUp");
    key("Enter");
    expect(onSend).toHaveBeenCalledOnce();
    expect(onEditLast).not.toHaveBeenCalled();
  });

  it("follows a host that changes the value itself", async () => {
    const props = { onChange: () => {}, onSend: () => {}, mentions: one };
    const { rerender } = render(<ChatComposer {...props} value="ab cd" />);
    await ready();
    rerender(<ChatComposer {...props} value="" />);
    expect(box().value).toBe("@Web search");
    rerender(<ChatComposer {...props} mentions={[]} value="" />);
    expect(box().value).toBe("");
    expect(mirror()).toBeNull();
    expect(box().className).not.toContain("text-transparent");
  });

  it("changes nothing without the prop", () => {
    render(<ChatComposer value="plain" onChange={() => {}} onSend={() => {}} />);
    expect(box()).not.toHaveAttribute("readonly");
    expect(box().parentElement!.childElementCount).toBe(1);
  });
});

describe("a sent message", () => {
  const mentions: ChatMention[] = [{ id: "web", label: "Web search", icon: <svg />, at: 4 }];

  it("draws the capsules where they stood, as @Label to copy", async () => {
    await act(async () => void render(<ChatMessage role="user" mentions={mentions}>ask to look</ChatMessage>));
    await waitFor(() => expect(document.querySelector("[data-yunui=mention]")).not.toBeNull());
    expect(document.querySelector("[data-yunui=chat-message]")!.textContent).toContain("ask @Web searchto look");
  });

  it("does the same in AgentChat, in its stand-in and in an export", async () => {
    await act(async () => void render(<AgentChat messages={[{ id: "1", role: "user", content: "ask to look", mentions }]} />));
    await waitFor(() => expect(document.querySelector("[data-yunui=mention]")).not.toBeNull());
    const entry = { id: "1", role: "user", content: "ask to look", mentions };
    expect(standText(entry)).toBe("ask @Web searchto look");
    expect(conversationText("markdown", "T", { messages: [entry] } as never, { you: "You", assistant: "A", sources: "S" })).toContain("ask @Web searchto look");
  });
});

describe("a reply's attachments", () => {
  it("are drawn under its text, on its side", () => {
    render(<AgentChat messages={[{ id: "1", role: "assistant", content: "Here it is", attachments: <span data-testid="file">cat.png</span> }]} />);
    const file = screen.getByTestId("file");
    expect(file.closest("[data-role=assistant]")).not.toBeNull();
    expect(screen.getByText("Here it is").compareDocumentPosition(file) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it("count as an answer: no empty words beside them", () => {
    render(<AgentChat messages={[{ id: "1", role: "assistant", content: "", emptyText: "Nothing", attachments: <span>cat.png</span> }]} />);
    expect(screen.queryByText("Nothing")).toBeNull();
  });
});
