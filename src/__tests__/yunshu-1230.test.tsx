import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { missingMessages, yunuiMessages } from "../adapters";
import { CodeBlock } from "../patterns/code-block";
import { MediaGallery } from "../patterns/media-gallery";
import { StatusPill } from "../patterns/status-pill";
import { CommandPalette } from "../primitives/command-palette";
import { CopyButton } from "../primitives/copy-button";
import { Dialog, DialogContent, DialogTitle } from "../primitives/dialog";
import { Modal } from "../primitives/modal/Modal";
import { NavItem } from "../primitives/nav-item";
import { Sheet } from "../primitives/sheet";

describe("code that is drawn again with the same text", () => {
    it("keeps its elements: a page that updates every second must not empty the block", () => {
        const { container, rerender } = render(<CodeBlock language="text" code="one line" />);
        const inside = container.querySelector("pre code")!.firstChild;
        rerender(<CodeBlock language="text" code="one line" className="again" />);
        expect(container.querySelector("pre code")!.firstChild).toBe(inside);
    });
});

describe("a window over a Dialog", () => {
    function Over({ kind, onDialog }: { kind: "modal" | "sheet" | "palette"; onDialog: (open: boolean) => void }) {
        const [open, setOpen] = useState(false);
        const [text, setText] = useState("");
        const shut = () => setOpen(false);
        const field = <input aria-label="Name" value={text} onChange={(event) => setText(event.target.value)} />;
        return (
            <>
                <Dialog open onOpenChange={onDialog}>
                    <DialogContent aria-describedby={undefined}>
                        <DialogTitle>Under</DialogTitle>
                        <button type="button" onClick={() => setOpen(true)}>Open it</button>
                    </DialogContent>
                </Dialog>
                {kind === "modal" && <Modal isOpen={open} onClose={shut} title="Over">{field}</Modal>}
                {kind === "sheet" && <Sheet open={open} onClose={shut} title="Over">{field}</Sheet>}
                {kind === "palette" && <CommandPalette open={open} onClose={shut} query={text} onQueryChange={setText} items={[]} />}
            </>
        );
    }
    it.each(["modal", "sheet", "palette"] as const)("%s can be typed in, and a press in it leaves the dialog open", async (kind) => {
        const onDialog = vi.fn();
        render(<Over kind={kind} onDialog={onDialog} />);
        await userEvent.click(screen.getByRole("button", { name: "Open it" }));
        const field = await waitFor(() => kind === "palette" ? screen.getByRole("combobox") : screen.getByRole("textbox", { name: "Name" }));
        await userEvent.click(field);
        expect(field).toHaveFocus();
        await userEvent.keyboard("abc");
        expect(field).toHaveValue("abc");
        expect(onDialog).not.toHaveBeenCalled();
    });
});

describe("NavItem with a link", () => {
    it("runs onClick as well as following the link", () => {
        const onClick = vi.fn();
        render(<NavItem label="Models" href="#models" onClick={onClick} />);
        fireEvent.click(screen.getByRole("link", { name: "Models" }));
        expect(onClick).toHaveBeenCalledOnce();
    });
    it("is a link and a folder at once: the link opens it, the arrow folds it", async () => {
        render(<NavItem label="Docs" href="#docs" foldLabel="Pages of Docs" items={[{ label: "Start", href: "#start" }]} />);
        const arrow = screen.getByRole("button", { name: "Pages of Docs" });
        expect(arrow).toHaveAttribute("aria-expanded", "false");
        await userEvent.click(screen.getByRole("link", { name: "Docs" }));
        expect(arrow).toHaveAttribute("aria-expanded", "true");
        await userEvent.click(arrow);
        expect(arrow).toHaveAttribute("aria-expanded", "false");
    });
});

describe("small parts", () => {
    it("CopyButton holds no room for the words of a failure", () => {
        render(<CopyButton value="x" labels={{ failed: "The clipboard could not be written" }} />);
        expect(screen.queryByText("The clipboard could not be written")).toBeNull();
    });
    it("StatusPill colours the value when asked", () => {
        render(<ul><StatusPill label="Queue" value="9" tone="danger" toneValue /></ul>);
        expect(screen.getByText("9")).toHaveStyle({ color: "var(--error)" });
    });
    it("a sound in the grid can be ticked, its box coming with the pointer like a picture's", async () => {
        const onSelectionChange = vi.fn();
        render(<MediaGallery items={[{ id: "a", url: "/a.mp3", kind: "audio", prompt: "A song" }]} selectedIds={[]} onSelectionChange={onSelectionChange} />);
        const box = screen.getByRole("checkbox", { name: /A song/ });
        expect(box.parentElement!.parentElement!.className).toContain("group-hover:opacity-100");
        await userEvent.click(box);
        expect(onSelectionChange).toHaveBeenCalled();
    });
});

describe("messages a host has to translate", () => {
    it("names what is missing, from nested and flat files", () => {
        expect(missingMessages(yunuiMessages)).toEqual([]);
        const { "common.select": select, ...rest } = yunuiMessages;
        expect(missingMessages({ ...rest, common: { ...rest.common, select: { ...select, search: undefined } } })).toEqual(["common.select.search"]);
    });
});
