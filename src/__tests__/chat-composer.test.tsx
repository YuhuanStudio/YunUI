import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatComposer } from "../chat/chat-composer";

describe("ChatComposer IME keyboard handling", () => {
  it("does not send the final IME Enter event identified by legacy keyCode 229", () => {
    const onSend = vi.fn();
    render(<ChatComposer value="draft" onChange={() => {}} onSend={onSend} />);
    const input = screen.getByRole("textbox");

    fireEvent.keyDown(input, { key: "Enter", code: "Enter", keyCode: 229, which: 229, isComposing: false });

    expect(onSend).not.toHaveBeenCalled();
  });

  it("still sends ordinary Enter and leaves Shift+Enter as a newline", () => {
    const onSend = vi.fn();
    render(<ChatComposer value="draft" onChange={() => {}} onSend={onSend} />);
    const input = screen.getByRole("textbox");

    fireEvent.keyDown(input, { key: "Enter", code: "Enter", keyCode: 13, which: 13, isComposing: false });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter", keyCode: 13, which: 13, shiftKey: true, isComposing: false });

    expect(onSend).toHaveBeenCalledOnce();
  });
});

describe("ChatComposer model trigger", () => {
  it("shows the selected model's icon next to its name", () => {
    render(
      <ChatComposer
        value=""
        onChange={() => {}}
        onSend={() => {}}
        modelItems={[
          { id: "a", label: "Qwen", icon: <svg data-testid="qwen-icon" /> },
          { id: "b", label: "Gemini", icon: <svg data-testid="gemini-icon" /> },
        ]}
        selectedModelId="a"
        onModelChange={() => {}}
      />,
    );
    const trigger = document.querySelector("[data-model-trigger]")!;
    expect(trigger.textContent).toContain("Qwen");
    expect(trigger.querySelector("[data-testid=qwen-icon]")).not.toBeNull();
  });
});

describe("ChatComposer menus", () => {
  it("opens the commands list as wide as the composer and lets a long description wrap to two lines", () => {
    render(
      <ChatComposer
        value=""
        onChange={() => {}}
        onSend={() => {}}
        commandItems={[{ id: "plan", label: "/plan", description: "Plan today or the run-up to an exam, with the time you really have", insertText: "/plan " }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /command/i }));
    const list = screen.getByRole("listbox");
    expect(list.className).toContain("inset-x-0");
    expect(list.className).not.toMatch(/w-\[min/);
    const desc = screen.getByText(/Plan today or the run-up/);
    expect(desc.className).toContain("line-clamp-2");
    expect(desc.className).not.toContain("truncate");
  });

  it("anchors the model list to the whole composer, so it opens above the text box instead of over it", () => {
    const { container } = render(<ChatComposer value="" onChange={() => {}} onSend={() => {}} modelItems={[{ id: "a", label: "Model A" }]} selectedModelId="a" />);
    fireEvent.click(container.querySelector("[data-model-trigger]") as HTMLElement);
    const list = screen.getAllByRole("listbox").find((el) => el.getAttribute("aria-label") !== null) as HTMLElement;
    expect(list.parentElement?.className ?? "").not.toContain("relative");
  });

  it("keeps the model list open when a press inside it leaves focus nowhere (WebKit does not focus a clicked button)", () => {
    const onModelChange = vi.fn();
    const models = [{ id: "a", label: "Model A" }, { id: "b", label: "Model B" }];
    const { container } = render(<ChatComposer value="" onChange={() => {}} onSend={() => {}} modelItems={models} selectedModelId="a" onModelChange={onModelChange} />);
    fireEvent.click(container.querySelector("[data-model-trigger]") as HTMLElement);
    const a = screen.getByRole("option", { name: "Model A" });
    act(() => a.focus());
    fireEvent.pointerDown(screen.getByRole("option", { name: "Model B" }));
    fireEvent.blur(a, { relatedTarget: null });
    fireEvent.click(screen.getByRole("option", { name: "Model B" }));
    expect(onModelChange).toHaveBeenCalledWith("b");
  });

  it("still closes the model list when focus moves out of it", () => {
    const models = [{ id: "a", label: "Model A" }, { id: "b", label: "Model B" }];
    const { container } = render(<><ChatComposer value="" onChange={() => {}} onSend={() => {}} modelItems={models} selectedModelId="a" onModelChange={() => {}} /><button>elsewhere</button></>);
    fireEvent.click(container.querySelector("[data-model-trigger]") as HTMLElement);
    fireEvent.blur(screen.getByRole("option", { name: "Model A" }), { relatedTarget: screen.getByRole("button", { name: "elsewhere" }) });
    expect(screen.queryByRole("option", { name: "Model A" })).toBeNull();
  });
});

describe("ChatComposer commands, as in a terminal", () => {
  const commands = [
    { id: "a", label: "/preview", insertText: "/preview " },
    { id: "b", label: "/handout-view", insertText: "/handout-view " },
    { id: "c", label: "/view", insertText: "/view " },
    { id: "d", label: "/notes", description: "a view of the week", insertText: "/notes " },
  ];
  function Host({ onSend }: { onSend: () => void }) {
    const [value, setValue] = useState("");
    return <ChatComposer value={value} onChange={setValue} onSend={onSend} commandItems={commands} />;
  }
  const type = (value: string) => {
    const input = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(input, { target: { value, selectionStart: value.length, selectionEnd: value.length } });
    return input;
  };

  it("lists the best match first: the name, its start, a word in it, any part, then the description", () => {
    render(<Host onSend={() => {}} />);
    type("/view");
    expect(screen.getAllByRole("option").map((o) => commands.find((c) => o.textContent?.startsWith(c.label))?.label)).toEqual(["/view", "/handout-view", "/preview", "/notes"]);
  });

  it("Tab and Enter take the best match; a name typed in full is sent", () => {
    const onSend = vi.fn();
    render(<Host onSend={onSend} />);
    let input = type("/hand");
    fireEvent.keyDown(input, { key: "Tab" });
    expect(input.value).toBe("/handout-view ");
    input = type("/no");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input.value).toBe("/notes ");
    expect(onSend).not.toHaveBeenCalled();
    input = type("/view");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSend).toHaveBeenCalledOnce();
  });
});
