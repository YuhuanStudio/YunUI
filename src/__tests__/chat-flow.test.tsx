import * as React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatComposer, type ChatComposerProps } from "../chat/chat-composer";
import { ChatMessageList, type ChatMessageListHandle } from "../chat/chat-message-list";
import { ChatMessage } from "../chat/chat-message";
import { ChatQuote } from "../chat/chat-quote";
import { ConversationList, type Conversation } from "../chat/conversation-list";
import { UsageDialog } from "../ai/token-usage";

function Composer(props: Partial<ChatComposerProps>) {
  const [value, setValue] = React.useState("");
  return <ChatComposer value={value} onChange={setValue} onSend={() => {}} {...props} />;
}
const paste = (text: string) => fireEvent.paste(screen.getByRole("textbox"), { clipboardData: { files: [], getData: () => text } });

describe("long paste", () => {
  it("hands over only what is over the length, and draws it as a chip that goes back as text", async () => {
    const onPaste = vi.fn();
    function Host() {
      const [items, setItems] = React.useState<{ id: string; name: string; text: string }[]>([]);
      return <Composer longPaste={{ over: 10, items, onPaste: (text) => { onPaste(text); setItems([{ id: "p", name: "Pasted text", text }]); }, onRemove: () => setItems([]) }} />;
    }
    render(<Host />);
    expect(paste("short")).toBe(true);
    expect(onPaste).not.toHaveBeenCalled();
    // the chip's part is fetched: let it arrive inside act
    let typed = true;
    await act(async () => { typed = paste("a text that is long enough"); await import("../chat/composer-extras"); });
    expect(typed).toBe(false);
    expect(onPaste).toHaveBeenCalledWith("a text that is long enough");
    // sendable with the chip alone
    expect(screen.getByRole("button", { name: "Send" })).toBeEnabled();
    fireEvent.click(await screen.findByRole("button", { name: "Put back as text" }));
    expect(screen.getByRole("textbox")).toHaveValue("a text that is long enough");
    expect(screen.queryByText("Pasted text")).toBeNull();
  });
});

describe("queue", () => {
  const items = ["one", "two", "three", "four", "five"].map((text) => ({ id: text, text }));

  it("folds beyond three, edits in place, and asks the host to delete and send", async () => {
    const host = { onEdit: vi.fn(), onRemove: vi.fn(), onSendNow: vi.fn() };
    render(<Composer queue={{ items, ...host }} />);
    const list = await screen.findByRole("list", { name: "Queued" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "2 more" }));
    expect(within(list).getAllByRole("listitem")).toHaveLength(5);

    const first = within(list).getAllByRole("listitem")[0]!;
    fireEvent.click(within(first).getByRole("button", { name: "Edit" }));
    const field = screen.getByRole("textbox", { name: "Queued message" });
    fireEvent.change(field, { target: { value: "one, better" } });
    // Enter of an input method does not save
    fireEvent.keyDown(field, { key: "Enter", keyCode: 229 });
    expect(host.onEdit).not.toHaveBeenCalled();
    fireEvent.keyDown(field, { key: "Enter" });
    expect(host.onEdit).toHaveBeenCalledWith("one", "one, better");

    fireEvent.click(within(within(list).getAllByRole("listitem")[1]!).getByRole("button", { name: "Delete" }));
    expect(host.onRemove).toHaveBeenCalledWith("two");
    fireEvent.click(within(within(list).getAllByRole("listitem")[2]!).getByRole("button", { name: "Send now" }));
    expect(host.onSendNow).toHaveBeenCalledWith("three");
  });

  it("draws no button the host cannot serve", async () => {
    render(<Composer queue={{ items: items.slice(0, 1) }} />);
    await screen.findByRole("list", { name: "Queued" });
    expect(screen.queryByRole("button", { name: /Edit|Delete|Send now|Move/ })).toBeNull();
  });
});

describe("composer", () => {
  it("shows the quote it is given and lets it go", async () => {
    const onRemove = vi.fn();
    render(<Composer quote={{ text: "the passage", onRemove }} />);
    fireEvent.click(await screen.findByRole("button", { name: "Remove quote" }));
    expect(onRemove).toHaveBeenCalled();
  });

  it("presses the button a host puts at the foot of the model menu, then closes the menu", async () => {
    const onClick = vi.fn();
    render(<Composer modelItems={[{ id: "a", label: "Alpha" }]} selectedModelId="a" onModelChange={() => {}} modelFooter={<button type="button" onClick={onClick}>All models</button>} />);
    fireEvent.click(screen.getByRole("button", { name: /Select a model/ }));
    fireEvent.click(await screen.findByRole("button", { name: "All models" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("button", { name: "All models" })).toBeNull());
  });

  it("gives the host the model button to stand a panel on", () => {
    const anchor = React.createRef<HTMLButtonElement>();
    render(<Composer modelItems={[{ id: "a", label: "Alpha" }]} selectedModelId="a" modelAnchorRef={anchor} />);
    expect(anchor.current).toBe(screen.getByRole("button", { name: /Select a model/ }));
  });
});

describe("message list", () => {
  it("goes to a message by id, and says when it is not here", () => {
    const ref = React.createRef<ChatMessageListHandle>();
    render(<ChatMessageList ref={ref}><div data-message-id="m1"><ChatMessage role="user">hi</ChatMessage></div></ChatMessageList>);
    expect(ref.current!.scrollToMessage("m1")).toBe(true);
    expect(ref.current!.scrollToMessage('no"such')).toBe(false);
  });

  it("a quote on a sent message leads back to where it came from", () => {
    render(<ChatMessageList><ChatQuote text="the passage" messageId="m1" /></ChatMessageList>);
    expect(screen.getByRole("button", { name: /the passage/ })).toHaveAttribute("title", "Go to the quoted message");
  });

  it("asks for older messages once for the same first row", () => {
    // the one observer of the page: every element it was given is reported, twice, the second time a pixel taller
    let report = () => {};
    vi.stubGlobal("ResizeObserver", class {
      seen = new Set<Element>();
      constructor(run: (entries: unknown[]) => void) { let height = 0; report = () => { height += 1; run([...this.seen].map((target) => ({ target, contentRect: { width: 1, height } }))); }; }
      observe(element: Element) { this.seen.add(element); }
      unobserve(element: Element) { this.seen.delete(element); }
      disconnect() {}
    });
    const onReachTop = vi.fn();
    render(<ChatMessageList onReachTop={onReachTop}><p>first</p></ChatMessageList>);
    act(() => { report(); report(); });
    expect(onReachTop).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});

describe("conversation list", () => {
  const now = new Date("2026-03-20T12:00:00Z");
  const data: Conversation[] = [
    { id: "a", title: "Alpha plan", updatedAt: "2026-03-20T08:00:00Z", running: true },
    { id: "b", title: "Beta notes", updatedAt: "2026-03-19T08:00:00Z", text: "we spoke of the harbour at length", unread: true },
    { id: "c", title: "Gamma", updatedAt: "2026-01-02T08:00:00Z" },
    { id: "d", title: "Delta", updatedAt: "2026-03-01T08:00:00Z", pinned: true },
    { id: "e", title: "Epsilon", updatedAt: "2026-03-01T08:00:00Z", archived: true },
  ];
  function Host({ items = data, ...rest }: { items?: Conversation[] } & Partial<React.ComponentProps<typeof ConversationList>>) {
    const [list, setList] = React.useState(items);
    const gone = React.useRef<Conversation | undefined>(undefined);
    return (
      <ConversationList
        items={list}
        now={now}
        searchable
        onRename={(id, title) => setList((all) => all.map((c) => (c.id === id ? { ...c, title } : c)))}
        onDelete={(id) => { gone.current = list.find((c) => c.id === id); setList((all) => all.filter((c) => c.id !== id)); }}
        onRestore={() => setList((all) => [...all, gone.current!])}
        onPin={(id, pinned) => setList((all) => all.map((c) => (c.id === id ? { ...c, pinned } : c)))}
        {...rest}
      />
    );
  }
  const row = (name: RegExp) => screen.getByRole("button", { name });

  it("groups by day under pinned, keeps the archive folded, and marks running and unread", () => {
    render(<Host />);
    const text = document.querySelector('[data-yunui="conversation-list"]')!.textContent!;
    const order = ["Pinned", "Delta", "Today", "Alpha", "Yesterday", "Beta", "January", "Gamma", "Archived"].map((word) => text.indexOf(word));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect(screen.queryByText("Epsilon")).toBeNull();
    expect(row(/Alpha plan.*Running/)).toHaveAttribute("aria-busy", "true");
    expect(row(/Beta notes.*Unread/)).toBeInTheDocument();
  });

  it("searches titles and text, showing the words found", async () => {
    render(<Host />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "harbour" } });
    await waitFor(() => expect(screen.queryByText("Alpha plan")).toBeNull());
    expect(document.querySelector("mark")!.textContent).toBe("harbour");
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "epsilon" } });
    // a search looks into the archive as well
    await waitFor(() => expect(document.querySelector("mark")!.textContent).toBe("Epsilon"));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    expect(await screen.findByText("No matching conversations")).toBeInTheDocument();
  });

  it("is one tab stop with arrows, renames with F2 and deletes with a way back", async () => {
    render(<Host />);
    const rows = () => [...document.querySelectorAll<HTMLElement>("[data-row]")];
    expect(rows().filter((b) => b.tabIndex === 0)).toHaveLength(1);
    rows()[0]!.focus();
    fireEvent.keyDown(rows()[0]!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(rows()[1]);

    await act(async () => { fireEvent.keyDown(rows()[1]!, { key: "F2" }); await import("../chat/conversation-extras"); });
    const field = await screen.findByRole("textbox", { name: "Conversation title" });
    fireEvent.change(field, { target: { value: "Alpha, renamed" } });
    fireEvent.keyDown(field, { key: "Enter" });
    await waitFor(() => expect(document.activeElement).toHaveTextContent("Alpha, renamed"));

    fireEvent.keyDown(document.activeElement!, { key: "Delete" });
    expect(screen.queryByText("Alpha, renamed")).toBeNull();
    expect(document.activeElement).toHaveTextContent("Beta notes");
    fireEvent.click(await screen.findByRole("button", { name: "Undo" }));
    expect(screen.getByText("Alpha, renamed")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("pins, and offers the host's rows in the menu", async () => {
    const onSelect = vi.fn();
    render(<Host actions={(c) => [{ id: "export", label: "Export", onSelect: () => onSelect(c.id) }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Pin: Gamma" }));
    expect(screen.getByRole("button", { name: "Unpin: Gamma" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "More: Gamma" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Export" }));
    expect(onSelect).toHaveBeenCalledWith("c");
  });

  it("draws a window of two thousand", () => {
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
    render(<ConversationList items={Array.from({ length: 2000 }, (_, i) => ({ id: `${i}`, title: `Talk ${i}` }))} />);
    expect(document.querySelectorAll("[data-row]").length).toBeLessThan(100);
    vi.unstubAllGlobals();
  });
});

describe("usage dialog", () => {
  it("gives the focus back to what had it, or to what the host names", async () => {
    function Host({ named }: { named?: boolean }) {
      const [open, setOpen] = React.useState(false);
      const back = React.useRef<HTMLButtonElement>(null);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Open usage</button>
          <button type="button" ref={back}>Elsewhere</button>
          <UsageDialog open={open} onOpenChange={setOpen} returnFocusRef={named ? back : undefined} />
        </>
      );
    }
    for (const [named, to] of [[false, "Open usage"], [true, "Elsewhere"]] as const) {
      const view = render(<Host named={named} />);
      screen.getByRole("button", { name: "Open usage" }).focus();
      fireEvent.click(screen.getByRole("button", { name: "Open usage" }));
      fireEvent.click(await screen.findByRole("button", { name: "Close" }));
      await waitFor(() => expect(document.activeElement).toHaveTextContent(to));
      view.unmount();
    }
  });
});
