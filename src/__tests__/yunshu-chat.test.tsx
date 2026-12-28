import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState, type ReactElement } from "react";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { AgentChat, AgentReply } from "../ai/agent-chat";
import { ModelMultiSelect } from "../ai/model-multi-select";
import { ChatComposer } from "../chat/chat-composer";
import { ChatHeader } from "../chat/chat-header";
import { ChatSources } from "../chat/chat-sources";
import { ConversationList } from "../chat/conversation-list";
import { MarkdownRenderer } from "../content/markdown-renderer";

const base = { value: "", onChange: () => {}, onSend: () => {} };
const source = (file: string) => readFileSync(`src/${file}`, "utf8");

describe("D3: optional parts are not in the first load", () => {
  it.each([
    ["chat/chat-composer.tsx", ["primitives/dropdown-menu", "primitives/step-slider", "composer-connectors"]],
    ["ai/agent-chat.tsx", ["agent-plan"]],
  ])("%s only imports them as types", (file, parts) => {
    const text = source(file);
    for (const part of parts) expect(text).not.toMatch(new RegExp(`^import (?!type)[^;]*from "[^"]*${part}";`, "m"));
  });

  it("opens a menu pressed before it arrived", async () => {
    render(<ChatComposer {...base} tools={[{ id: "web", label: "Web search", icon: <svg />, onToggle: () => {} }]} />);
    // pressed in the same turn: the menu cannot be there yet
    const add = screen.getByRole("button", { name: "Tools" });
    expect(add).toHaveAttribute("aria-haspopup", "menu");
    fireEvent.pointerDown(add, { button: 0 });
    await act(async () => {
      await import("../primitives/dropdown-menu");
      fireEvent.focus(screen.getByRole("textbox"));
    });
    expect(await screen.findByRole("menuitemcheckbox", { name: "Web search" })).toBeInTheDocument();
  });

  it("opens the effort slider", async () => {
    render(<ChatComposer {...base} effort={{ value: "low", options: [{ value: "low", label: "Low" }, { value: "high", label: "High" }], onChange: () => {} }} />);
    fireEvent.click(screen.getByRole("button", { name: "Effort: Low" }));
    expect(await screen.findByRole("slider", { name: "Effort" })).toBeInTheDocument();
  });

  it("draws a plan part", async () => {
    await act(async () => { render(<AgentReply parts={[{ id: "p", type: "plan", items: [{ id: "1", label: "Read the file", status: "active" }] }]} />); });
    expect(await screen.findByText("Read the file")).toBeInTheDocument();
  });
});

describe("D8: the dock stands in by the scrollbar's room", () => {
  it("on both breakpoints", () => {
    const { container } = render(<AgentChat messages={[{ id: "1", role: "user", content: "Hi" }]} composer={base} />);
    const dock = container.querySelector("[data-chat-dock]")!.className;
    expect(dock).toContain("px-[calc(1rem+var(--yunui-scrollbar,0px))]");
    expect(dock).toContain("md:px-[calc(1.5rem+var(--yunui-scrollbar,0px))]");
  });
});

describe("D11: an empty header slot takes no gap", () => {
  it("hides empty slots and keeps the end at the end", () => {
    const { container } = render(<ChatHeader left={<b>Title</b>} />);
    const slots = [...container.firstElementChild!.children];
    expect(slots).toHaveLength(3);
    for (const slot of slots) expect(slot.className).toContain("empty:hidden");
    expect(container.firstElementChild!.className).toContain("has-[>:first-child:empty]:justify-end");
  });
});

describe("W18: a second line on a conversation row", () => {
  const items = [{ id: "a", title: "Budget", meta: "12 messages", text: "the quarterly forecast" }];
  it("shows meta, and the words found by a search instead", () => {
    const { rerender } = render(<ConversationList items={items} />);
    expect(screen.getByText("12 messages")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Budget.*12 messages/ })).toBeInTheDocument();
    rerender(<ConversationList items={items} query="forecast" />);
    return waitFor(() => {
      expect(screen.queryByText("12 messages")).toBeNull();
      expect(screen.getByText("forecast")).toBeInTheDocument();
    });
  });
});

describe("W20: the same model twice", () => {
  const options = [{ id: "a", label: "Alpha", group: "one" }, { id: "b", label: "Beta", group: "one" }];
  function Host({ spy, max }: { spy: (ids: string[]) => void; max?: number }) {
    const [value, setValue] = useState(["a"]);
    return <ModelMultiSelect allowRepeat max={max} options={options} value={value} onChange={(ids) => { setValue(ids); spy(ids); }} />;
  }
  it("adds another, removes one by its chip and all by its row", async () => {
    const spy = vi.fn();
    render(<Host spy={spy} />);
    fireEvent.click(screen.getByRole("button", { expanded: false, name: /Select models/ }));
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
    // only a chosen row offers it, and the list itself holds options only
    expect(screen.getAllByRole("button", { name: "Add another" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Add another" }));
    expect(spy).toHaveBeenLastCalledWith(["a", "a"]);
    expect(within(screen.getByRole("listbox")).queryByRole("button")).toBeNull();
    expect(screen.getByRole("option", { name: /Alpha.*×2/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remove Alpha (2)" }));
    expect(spy).toHaveBeenLastCalledWith(["a"]);
    fireEvent.click(screen.getByRole("button", { name: "Add another" }));
    fireEvent.click(screen.getByRole("option", { name: /Alpha/ }));
    expect(spy).toHaveBeenLastCalledWith([]);
  });
  it("stops at max", async () => {
    const spy = vi.fn();
    render(<Host spy={spy} max={1} />);
    fireEvent.click(screen.getByRole("button", { expanded: false, name: /Select models/ }));
    const add = await screen.findByRole("button", { name: "Add another" });
    expect(add).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(add);
    expect(spy).not.toHaveBeenCalled();
  });
});

describe("W21: the chosen source", () => {
  const sources = [{ id: "1", name: "Guide", href: "/docs/guide" }, { id: "2", name: "Note" }];
  it("is reported for a plain press, not for one that opens it elsewhere", () => {
    const onSelect = vi.fn();
    render(<ChatSources sources={sources} onSelect={onSelect} defaultOpen />);
    const link = screen.getByRole("link", { name: "Guide" });
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link, { metaKey: true });
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(link);
    expect(onSelect).toHaveBeenCalledWith(sources[0]);
    expect(link).toHaveAttribute("href", "/docs/guide");
    fireEvent.click(screen.getByRole("button", { name: "Note" }));
    expect(onSelect).toHaveBeenLastCalledWith(sources[1]);
  });
  it("reaches the reply", () => {
    const onSelect = vi.fn();
    render(<AgentReply content="Done" sources={sources} onSourceSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "2 sources" }));
    fireEvent.click(screen.getByRole("button", { name: "Note" }));
    expect(onSelect).toHaveBeenCalledWith(sources[1]);
  });
});

describe("W26: pickers while the field is disabled", () => {
  const props = {
    ...base,
    disabled: true,
    modes: { value: "ask", options: [{ value: "ask", label: "Ask first" }, { value: "auto", label: "Act" }], onChange: () => {} },
    modelItems: [{ id: "a", label: "Model A" }],
    selectedModelId: "a",
    onModelChange: () => {},
  };
  it("are off by default and usable with keepPickers, send staying off", async () => {
    await act(async () => { await import("../primitives/dropdown-menu"); });
    let rerender!: (ui: ReactElement) => void;
    await act(async () => { ({ rerender } = render(<ChatComposer {...props} />)); });
    expect(screen.getByRole("button", { name: "Permissions: Ask first" })).toBeDisabled();
    await act(async () => { rerender(<ChatComposer {...props} keepPickers />); });
    expect(screen.getByRole("button", { name: "Permissions: Ask first" })).toBeEnabled();
    expect(screen.getByRole("button", { name: /Select a model/ })).toBeEnabled();
    expect(screen.getByRole("textbox")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });
});

describe("W27: every newest chunk of a streaming answer is a new element", () => {
  it("leaves settled text and earlier elements alone", async () => {
    const { container, rerender } = render(<MarkdownRenderer streaming content="One **bold** two " />);
    await act(async () => {});
    rerender(<MarkdownRenderer streaming content="One **bold** two three " />);
    const first = container.querySelector(".yunui-chunk-a, .yunui-chunk-b")!;
    const settled = container.querySelector("strong")!;
    expect(first.textContent).toBe(" three");
    rerender(<MarkdownRenderer streaming content="One **bold** two three four " />);
    const next = container.querySelector(".yunui-chunk-a, .yunui-chunk-b")!;
    expect(next.textContent).toBe(" four");
    expect(next).not.toBe(first);
    expect(first.isConnected).toBe(false);
    expect(container.querySelector("strong")).toBe(settled);
  });
});
