import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ShortcutSheet } from "../patterns/shortcut-sheet";

const groups = [
  { title: "General", items: [{ label: "Command palette", keys: ["⌘", "K"] }] },
  { title: "Chat", items: [{ label: "Edit last", keys: ["↑"] }] },
];

describe("ShortcutSheet", () => {
  it("lists each group with its rows and one key cap per key", () => {
    render(<ShortcutSheet open onOpenChange={() => {}} title="Shortcuts" closeLabel="Close" groups={groups} />);
    const dialog = screen.getByRole("dialog", { name: "Shortcuts" });
    expect(within(dialog).getByRole("heading", { name: "Chat" })).toBeInTheDocument();
    expect(within(dialog).getByText("Command palette")).toBeInTheDocument();
    expect(dialog.querySelectorAll("kbd")).toHaveLength(3);
  });
  it("renders nothing while closed and reports close", async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(<ShortcutSheet open={false} onOpenChange={onOpenChange} title="Shortcuts" closeLabel="Close" groups={groups} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(<ShortcutSheet open onOpenChange={onOpenChange} title="Shortcuts" closeLabel="Close" groups={groups} />);
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
