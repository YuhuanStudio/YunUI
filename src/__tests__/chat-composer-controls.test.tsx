import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatAttachment } from "../chat/chat-attachment";
import { ChatComposer, type ChatComposerProps } from "../chat/chat-composer";
import { MessageEditor } from "../chat/message-edit";

const base: ChatComposerProps = { value: "", onChange: () => {}, onSend: () => {} };

describe("ChatComposer attach", () => {
  it("opens a file picker and hands the picked files to onFiles", async () => {
    const onFiles = vi.fn();
    const { container } = render(<ChatComposer {...base} attach={{ accept: "image/*", multiple: false }} onFiles={onFiles} />);
    const input = container.querySelector("input[type=file]") as HTMLInputElement;
    expect(input.accept).toBe("image/*");
    expect(input.multiple).toBe(false);
    const open = vi.spyOn(input, "click");
    await userEvent.click(screen.getByRole("button", { name: "Add files" }));
    expect(open).toHaveBeenCalled();
    const file = new File(["x"], "a.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFiles).toHaveBeenCalledWith([file]);
  });

  it("takes several files by default and is off without onFiles", () => {
    const { container } = render(<ChatComposer {...base} attach labels={{ attach: "Attach" }} />);
    expect(container.querySelector("input[type=file]")).toHaveProperty("multiple", true);
    expect(screen.getByRole("button", { name: "Attach" })).toBeDisabled();
  });
});

describe("ChatComposer tools", () => {
  afterEach(() => vi.restoreAllMocks());
  const toggle = vi.fn();
  const tools = [
    { id: "web", label: "Web search", icon: <svg />, active: true, onToggle: toggle },
    { id: "code", label: "Code", icon: <svg />, onToggle: toggle },
  ];

  it("wait in the plus menu, and one that is on is a chip that turns it off", async () => {
    // the menu is fetched when there is something for it
    await act(async () => { render(<ChatComposer {...base} tools={tools} />); });
    expect(screen.queryByRole("button", { name: "Code" })).toBeNull();
    const web = screen.getByRole("button", { name: "Web search" });
    expect(web).toHaveAttribute("aria-pressed", "true");
    expect(web).toHaveTextContent("Web search");
    await userEvent.click(screen.getByRole("button", { name: "Tools" }));
    await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Code" }));
    expect(toggle).toHaveBeenCalled();
  });

  /** jsdom lays nothing out: give the row and its left group the widths of a narrow composer. */
  function narrow() {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(240);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) {
      return this.querySelectorAll("button").length * 32;
    });
  }

  it("fold into the attach button's menu when the line is too narrow", async () => {
    narrow();
    const open = vi.spyOn(HTMLInputElement.prototype, "click").mockImplementation(() => {});
    const onToggle = vi.fn();
    render(<ChatComposer {...base} attach onFiles={() => {}} modelItems={[{ id: "a", label: "Model A" }]} selectedModelId="a"
      tools={[{ ...tools[0], onToggle }, { ...tools[1], onToggle }]} />);
    expect(screen.queryByRole("button", { name: "Web search" })).toBeNull();
    const add = screen.getByRole("button", { name: "Add files and tools" });
    await userEvent.click(add);
    expect(open).not.toHaveBeenCalled();
    const web = screen.getByRole("menuitemcheckbox", { name: "Web search" });
    expect(web).toHaveAttribute("aria-checked", "true");
    expect(web.className).toContain("active");
    await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Code" }));
    expect(onToggle).toHaveBeenCalledOnce();
    await userEvent.click(add);
    await userEvent.click(screen.getByRole("menuitem", { name: "Add files" }));
    expect(open).toHaveBeenCalled();
  });

  it("then fold @ and / into the same menu", async () => {
    narrow();
    render(<ChatComposer {...base} tools={tools} sourceItems={[{ id: "docs", label: "Docs" }]} commandItems={[]} modelItems={[]} />);
    expect(screen.queryByRole("button", { name: "Sources" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Tools" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Sources" }));
    expect(screen.getByRole("listbox", { name: "Sources" })).toBeInTheDocument();
  });
});

describe("ChatComposer connectors and modes", () => {
  const connectors = {
    items: [
      { id: "github", label: "GitHub", description: "26 tools", enabled: true },
      { id: "calendar", label: "Calendar", enabled: false },
      { id: "db", label: "Postgres", status: "disconnected" as const, enabled: true },
      { id: "files", label: "Files", status: "connecting" as const },
    ],
    onToggle: vi.fn(), onConnect: vi.fn(), onManage: vi.fn(),
  };

  it("counts what is on, switches what is connected and offers to connect the rest", async () => {
    render(<ChatComposer {...base} connectors={connectors} />);
    // the rows are fetched when a host first has connectors
    await act(async () => { await import("../chat/composer-connectors"); });
    // one that is not connected is never on
    const trigger = screen.getByRole("button", { name: "Connectors: 1 on" });
    await userEvent.click(trigger);
    await screen.findAllByRole("switch");
    expect(screen.getByRole("dialog", { name: "Connectors" })).toBeInTheDocument();
    expect(screen.getAllByRole("switch")).toHaveLength(2);
    expect(screen.getByRole("status")).toHaveTextContent("Connecting…");
    await userEvent.click(screen.getByRole("switch", { name: "Calendar" }));
    expect(connectors.onToggle).toHaveBeenCalledWith("calendar", true);
    await userEvent.click(screen.getByRole("button", { name: "Connect: Postgres" }));
    expect(connectors.onConnect).toHaveBeenCalledWith("db");
    await userEvent.click(screen.getByRole("button", { name: "Manage connectors" }));
    expect(connectors.onManage).toHaveBeenCalledOnce();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("names the mode in its button and changes it", async () => {
    const onChange = vi.fn();
    render(<ChatComposer {...base} modes={{ value: "ask", onChange, options: [{ value: "ask", label: "Ask first" }, { value: "full", label: "Full access", caution: true }] }} />);
    await userEvent.click(screen.getByRole("button", { name: "Permissions: Ask first" }));
    expect(screen.getByRole("menuitemradio", { name: "Ask first" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Full access" }));
    expect(onChange).toHaveBeenCalledWith("full");
  });

  it("keeps a mode's icon as quiet as those of other menus, and a cautious one in its colour", async () => {
    const icon = <svg className="lucide" />;
    render(<ChatComposer {...base} modes={{ value: "ask", onChange: vi.fn(), options: [{ value: "ask", label: "Ask first", icon }, { value: "full", label: "Full access", icon, caution: true }] }} />);
    await userEvent.click(screen.getByRole("button", { name: "Permissions: Ask first" }));
    // `.row-glyph` is what the row's stylesheet rule looks for; a `text-*` beside it switches that rule off
    const box = (name: string) => screen.getByRole("menuitemradio", { name }).querySelector("svg")!.parentElement!;
    expect(box("Ask first")).toHaveClass("row-glyph");
    expect(box("Ask first").className).not.toContain("text-");
    expect(box("Full access")).toHaveClass("row-glyph", "text-warning");
  });
});

describe("ChatComposer voice and meter", () => {
  it("shows recording as a pressed microphone, beside the meter", async () => {
    const onVoice = vi.fn();
    const { rerender } = render(<ChatComposer {...base} onVoice={onVoice} meter={<span>47%</span>} />);
    const mic = screen.getByRole("button", { name: "Voice input" });
    expect(mic).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("47%")).toBeInTheDocument();
    await userEvent.click(mic);
    expect(onVoice).toHaveBeenCalledOnce();
    rerender(<ChatComposer {...base} onVoice={onVoice} recording />);
    expect(screen.getByRole("button", { name: "Voice input" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("ChatComposer model menu", () => {
  const models = Array.from({ length: 9 }, (_, i) => ({ id: `m${i}`, label: `Model ${i}`, meta: "128K", marks: <span title="Vision" /> }));

  it("keeps effort out of the model menu, in a button and a panel of its own", async () => {
    const onChange = vi.fn();
    const models2 = models.slice(0, 2);
    const effort = { value: "high", onChange, options: [{ value: "low", label: "Low" }, { value: "high", label: "High" }] };
    const { rerender } = render(<ChatComposer {...base} modelItems={models2} selectedModelId="m0" onModelChange={() => {}} effort={effort} />);
    const model = screen.getByRole("button", { name: "Select a model: Model 0" });
    await userEvent.click(model);
    expect(screen.getAllByRole("option")).toHaveLength(2);
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    await userEvent.keyboard("{Escape}");

    const trigger = screen.getByRole("button", { name: "Effort: High" });
    await userEvent.click(trigger);
    const slider = screen.getByRole("slider", { name: "Effort" });
    expect(slider).toHaveAttribute("aria-valuetext", "High");
    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenCalledWith("low");
    expect(screen.getByRole("slider", { name: "Effort" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    rerender(<ChatComposer {...base} modelItems={models2} selectedModelId="m1" onModelChange={() => {}} />);
    expect(screen.queryByRole("button", { name: /^Effort/ })).not.toBeInTheDocument();
  });

  it("searches from nine models: arrows reach the rows, Enter takes the first match", async () => {
    const onModelChange = vi.fn();
    render(<ChatComposer {...base} modelItems={models} selectedModelId="m0" onModelChange={onModelChange} />);
    const trigger = screen.getByRole("button", { name: "Select a model: Model 0" });
    await userEvent.click(trigger);
    const search = screen.getByRole("combobox", { name: "Search models…" });
    await waitFor(() => expect(search).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    expect(search).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: /^Model 0/ }).id);
    await userEvent.type(search, "zzz");
    expect(screen.getByText("No matching models")).toBeInTheDocument();
    await userEvent.clear(search);
    await userEvent.type(search, "model 7");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await userEvent.keyboard("{Enter}");
    expect(onModelChange).toHaveBeenCalledWith("m7");
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("has no search box for eight", async () => {
    render(<ChatComposer {...base} modelItems={models.slice(0, 8)} />);
    await userEvent.click(screen.getByRole("button", { name: "Select a model" }));
    expect(screen.queryByRole("combobox", { name: "Search models…" })).toBeNull();
  });
});

describe("ChatAttachment lg", () => {
  it("is a thumbnail that keeps its name, opens and can be removed", async () => {
    const onOpen = vi.fn();
    const { container } = render(<ChatAttachment size="lg" name="cat.png" preview={<img src="x" alt="cat.png" />} onOpen={onOpen} status="loading" actions={<button>Remove</button>} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("title", "cat.png");
    expect(root.className).toContain("size-16");
    await userEvent.click(screen.getByRole("button", { name: "Open cat.png" }));
    expect(onOpen).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Remove" })).toBeInTheDocument();
  });

  it("keeps the small row as it was, with no open button unless asked", () => {
    render(<ChatAttachment name="a.pdf" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("MessageEditor save only", () => {
  it("adds a second save only when the host takes it", async () => {
    const onSubmit = vi.fn();
    const onSaveOnly = vi.fn();
    const { rerender } = render(<MessageEditor value="old" onSubmit={onSubmit} onCancel={() => {}} />);
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
    rerender(<MessageEditor value="old" onSubmit={onSubmit} onSaveOnly={onSaveOnly} onCancel={() => {}} />);
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    await userEvent.type(screen.getByRole("textbox"), " new");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSaveOnly).toHaveBeenCalledWith("old new");
    expect(onSubmit).not.toHaveBeenCalled();
    rerender(<MessageEditor value="old" onSubmit={onSubmit} onSaveOnly={onSaveOnly} onCancel={() => {}} labels={{ saveOnly: "Keep" }} />);
    expect(screen.getByRole("button", { name: "Keep" })).toBeInTheDocument();
  });
});
