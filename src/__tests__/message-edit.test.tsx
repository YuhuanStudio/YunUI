import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { AgentChat, type AgentChatMessage } from "../ai/agent-chat";
import { ChatComposer } from "../chat/chat-composer";
import { MessageVersions } from "../chat/message-edit";

const composer = { value: "", onChange: () => {}, onSend: () => {}, placeholder: "Type here" };

describe("MessageVersions", () => {
  it("renders nothing for a single version, and steps within bounds", async () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<MessageVersions index={0} count={1} onChange={onChange} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<MessageVersions index={0} count={3} onChange={onChange} />);
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous version" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Next version" }));
    expect(onChange).toHaveBeenCalledWith(1);
    rerender(<MessageVersions index={2} count={3} onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Next version" })).toBeDisabled();
  });
});

describe("AgentChat edit and versions", () => {
  const rows = (onSubmit: (t: string) => void): AgentChatMessage[] => [
    { id: "u1", role: "user", content: "first prompt", edit: { onSubmit }, versions: { index: 1, count: 2, onChange: () => {} } },
    { id: "a1", role: "assistant", content: "answer", versions: { index: 0, count: 3, onChange: () => {} } },
  ];
  it("opens the editor, disables an unchanged save, and submits trimmed text", async () => {
    const onSubmit = vi.fn();
    render(<AgentChat messages={rows(onSubmit)} composer={composer} />);
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Edit message" }));
    const field = screen.getByRole("textbox", { name: "Edit message" });
    expect(field).toHaveValue("first prompt");
    expect(screen.getByRole("button", { name: "Save and send" })).toBeDisabled();
    await userEvent.type(field, " edited ");
    await userEvent.keyboard("{Meta>}{Enter}{/Meta}");
    expect(onSubmit).toHaveBeenCalledWith("first prompt edited");
    expect(screen.queryByRole("textbox", { name: "Edit message" })).toBeNull();
  });
  it("Escape cancels without submitting", async () => {
    const onSubmit = vi.fn();
    render(<AgentChat messages={rows(onSubmit)} composer={composer} />);
    await userEvent.click(screen.getByRole("button", { name: "Edit message" }));
    await userEvent.keyboard("x{Escape}");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.queryByRole("textbox", { name: "Edit message" })).toBeNull();
  });
  it("can be opened by the host (controlled editingId)", () => {
    function Host() {
      const [id, setId] = useState<string | null>("u1");
      return <AgentChat messages={rows(() => {})} composer={composer} editingId={id} onEditingChange={setId} />;
    }
    render(<Host />);
    expect(screen.getByRole("textbox", { name: "Edit message" })).toBeInTheDocument();
  });
});

describe("ChatComposer files and Up Arrow", () => {
  it("hands pasted files to the host and leaves text paste alone", () => {
    const onFiles = vi.fn();
    render(<ChatComposer {...composer} onFiles={onFiles} />);
    const box = screen.getByRole("textbox");
    const file = new File(["x"], "a.png", { type: "image/png" });
    fireEvent.paste(box, { clipboardData: { files: [file], types: ["Files"] } });
    expect(onFiles).toHaveBeenCalledWith([file]);
    onFiles.mockClear();
    fireEvent.paste(box, { clipboardData: { files: [], types: ["text/plain"] } });
    expect(onFiles).not.toHaveBeenCalled();
  });
  it("shows the drop hint while files are dragged over and hands the dropped files over", () => {
    const onFiles = vi.fn();
    const { container } = render(<ChatComposer {...composer} onFiles={onFiles} labels={{ drop: "Drop here" }} />);
    const root = container.querySelector('[data-yunui="chat-composer"]')!;
    const file = new File(["x"], "a.pdf", { type: "application/pdf" });
    const dt = { types: ["Files"], files: [file] };
    fireEvent.dragEnter(root, { dataTransfer: dt });
    expect(screen.getByText("Drop here")).toBeInTheDocument();
    fireEvent.drop(root, { dataTransfer: dt });
    expect(onFiles).toHaveBeenCalledWith([file]);
    expect(screen.queryByText("Drop here")).toBeNull();
  });
  it("ignores a drag without files", () => {
    const { container } = render(<ChatComposer {...composer} onFiles={() => {}} />);
    fireEvent.dragEnter(container.querySelector('[data-yunui="chat-composer"]')!, { dataTransfer: { types: ["text/plain"], files: [] } });
    expect(container.querySelector('[data-yunui="chat-composer-drop"]')).toBeNull();
  });
  it("Up Arrow in an empty prompt asks the host to edit the last message; not when text is present", async () => {
    const onEditLast = vi.fn();
    const { rerender } = render(<ChatComposer {...composer} onEditLast={onEditLast} />);
    await userEvent.type(screen.getByRole("textbox"), "{ArrowUp}");
    expect(onEditLast).toHaveBeenCalledTimes(1);
    rerender(<ChatComposer {...composer} value="draft" onEditLast={onEditLast} />);
    await userEvent.type(screen.getByRole("textbox"), "{ArrowUp}");
    expect(onEditLast).toHaveBeenCalledTimes(1);
  });
});

import { ChatAttachment, ChatAttachmentList } from "../chat/chat-attachment";

describe("ChatAttachmentList", () => {
  it("is a labelled list with one item per attachment, and nothing when empty", () => {
    const { container, rerender } = render(<ChatAttachmentList label="Files to send" />);
    expect(container).toBeEmptyDOMElement();
    rerender(
      <ChatAttachmentList label="Files to send">
        <ChatAttachment name="a.pdf" />
        <ChatAttachment name="b.png" />
        {null}
      </ChatAttachmentList>,
    );
    const list = screen.getByRole("list", { name: "Files to send" });
    expect(list.querySelectorAll("li")).toHaveLength(2);
    expect(screen.getByText("b.png")).toBeInTheDocument();
  });
});
