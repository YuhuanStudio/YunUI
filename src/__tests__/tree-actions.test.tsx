import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tree } from "../primitives/tree";

describe("buttons of a tree row", () => {
    it("are pressed without choosing, opening, renaming or dragging the row", async () => {
        const more = vi.fn();
        const spies = { onSelectedChange: vi.fn(), onActivate: vi.fn(), onExpandedChange: vi.fn(), onMove: vi.fn(), onRenamingChange: vi.fn() };
        render(<Tree nodes={[{ id: "a", label: "src", children: [], actions: <button type="button" onClick={more}>More</button> }]} onRename={() => {}} {...spies} />);
        const button = screen.getByRole("button", { name: "More" });
        await userEvent.dblClick(button);
        expect(more).toHaveBeenCalledTimes(2);
        button.focus();
        fireEvent.keyDown(button, { key: "Enter" });
        fireEvent.keyDown(button, { key: "ArrowRight" });
        Object.values(spies).forEach((spy) => expect(spy).not.toHaveBeenCalled());
    });
    it("take the row along: it is the one in the Tab order", () => {
        const act = (name: string) => <button type="button">{name}</button>;
        render(<Tree nodes={[{ id: "a", label: "one", actions: act("A") }, { id: "b", label: "two", actions: act("B") }]} />);
        fireEvent.focus(screen.getByRole("button", { name: "B" }));
        expect(screen.getByRole("treeitem", { name: /two/ })).toHaveAttribute("tabindex", "0");
    });
});
