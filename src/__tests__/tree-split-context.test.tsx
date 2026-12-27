import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextMenu } from "../primitives/context-menu";
import { DropdownMenuItem } from "../primitives/dropdown-menu";
import { moveTreeNodes, Tree, type TreeNode, type TreeProps } from "../primitives/tree";
import { SplitPane, SplitPanes } from "../patterns/split-panes";
import { DataTable } from "../patterns/data-table";

afterEach(cleanup);

const NODES: TreeNode[] = [
    { id: "src", label: "src", children: [{ id: "a", label: "alpha.ts" }, { id: "b", label: "beta.ts" }] },
    { id: "docs", label: "docs", hasChildren: true },
    { id: "z", label: "zed.md" },
];
const row = (id: string) => document.querySelector<HTMLElement>(`[data-id="${id}"]`)!;
const key = (id: string, k: string, more: object = {}) => fireEvent.keyDown(row(id), { key: k, ...more });
const tree = (props: Partial<TreeProps> = {}) => render(<Tree aria-label="Files" nodes={NODES} {...props} />);

describe("Tree", () => {
    it("says its structure and moves as a WAI-ARIA tree does", () => {
        tree();
        expect(screen.getByRole("tree")).toBeTruthy();
        expect(row("src").getAttribute("aria-level")).toBe("1");
        expect(row("src").getAttribute("aria-setsize")).toBe("3");
        row("src").focus();
        key("src", "ArrowRight");
        expect(row("src").getAttribute("aria-expanded")).toBe("true");
        key("src", "ArrowRight");
        expect(document.activeElement).toBe(row("a"));
        key("a", "ArrowDown");
        expect(document.activeElement).toBe(row("b"));
        key("b", "ArrowLeft");
        expect(document.activeElement).toBe(row("src"));
        key("src", "End");
        expect(document.activeElement).toBe(row("z"));
        key("z", "Home");
        key("src", "z");
        expect(document.activeElement).toBe(row("z"));
    });

    it("chooses several, joins their lines and marks a shut folder that holds them", () => {
        const change = vi.fn();
        tree({ selectionMode: "multiple", defaultExpanded: ["src"], onSelectedChange: change });
        fireEvent.click(row("a"));
        key("a", "ArrowDown", { shiftKey: true });
        expect(change).toHaveBeenLastCalledWith(["a", "b"]);
        expect(row("a").hasAttribute("data-join-after")).toBe(true);
        expect(row("b").hasAttribute("data-join-before")).toBe(true);
        fireEvent.click(row("src").querySelector("[data-twist]")!);
        expect(row("src").querySelector("[data-holds]")).toBeTruthy();
        expect(row("src").textContent).toContain("2 chosen");
    });

    it("asks once for children that are not there, and says when it failed", async () => {
        const load = vi.fn(() => Promise.reject(new Error("no")));
        tree({ onLoadChildren: load });
        await act(async () => { fireEvent.click(row("docs")); });
        expect(load).toHaveBeenCalledTimes(1);
        expect(row("docs").textContent).toContain("Could not load");
        await act(async () => { fireEvent.click(row("docs")); });
        expect(load).toHaveBeenCalledTimes(2);
    });

    it("renames where the name stands", () => {
        const rename = vi.fn();
        tree({ onRename: rename });
        row("z").focus();
        key("z", "F2");
        const field = screen.getByRole("textbox", { name: "New name for zed.md" });
        fireEvent.change(field, { target: { value: " notes.md " } });
        fireEvent.keyDown(field, { key: "Enter" });
        expect(rename).toHaveBeenCalledWith("z", "notes.md");
        expect(screen.queryByRole("textbox")).toBeNull();
    });

    it("moves with Alt and the arrows, and the move can be applied", () => {
        function Kept() {
            const [nodes, setNodes] = useState(NODES);
            return <Tree aria-label="Files" nodes={nodes} defaultExpanded={["src"]} onMove={(move) => setNodes((now) => moveTreeNodes(now, move))} />;
        }
        render(<Kept />);
        row("b").focus();
        key("b", "ArrowUp", { altKey: true });
        expect(row("b").getAttribute("aria-posinset")).toBe("1");
        key("b", "ArrowLeft", { altKey: true });
        expect(row("b").getAttribute("aria-level")).toBe("1");
        expect(row("b").getAttribute("aria-posinset")).toBe("2");
    });

    it("draws only what is near out of 5000 rows", () => {
        vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
        render(<Tree aria-label="Big" nodes={Array.from({ length: 5000 }, (_, i) => ({ id: `n${i}`, label: `Node ${i}` }))} />);
        expect(screen.getAllByRole("treeitem").length).toBeLessThan(100);
        row("n0").focus();
        key("n0", "End");
        expect(document.activeElement).toBe(row("n4999"));
        vi.unstubAllGlobals();
    });
});

describe("SplitPanes", () => {
    const panes = (onSizesChange = vi.fn()) => {
        render(
            <SplitPanes onSizesChange={onSizesChange}>
                <SplitPane id="list" label="List" defaultSize={200} collapsible>list</SplitPane>
                <SplitPane id="page" label="Page">page</SplitPane>
            </SplitPanes>,
        );
        return { handle: screen.getByRole("separator", { name: "Resize List" }), onSizesChange };
    };

    it("is moved, shut, opened and put back from the keyboard", () => {
        const { handle, onSizesChange } = panes();
        expect(handle.getAttribute("aria-valuenow")).toBe("200");
        fireEvent.keyDown(handle, { key: "ArrowRight" });
        expect(onSizesChange).toHaveBeenLastCalledWith({ list: 216 });
        fireEvent.keyDown(handle, { key: "Enter" });
        expect(onSizesChange).toHaveBeenLastCalledWith({ list: 0 });
        fireEvent.keyDown(handle, { key: "Enter" });
        expect(onSizesChange).toHaveBeenLastCalledWith({ list: 216 });
        fireEvent.doubleClick(handle);
        // back to where it started: the host has nothing left to keep
        expect(onSizesChange).toHaveBeenLastCalledWith({});
    });
});

describe("ContextMenu", () => {
    const view = (selected = vi.fn()) => render(
        <ContextMenu menu={(target) => (target.closest("[data-file]") ? <DropdownMenuItem onSelect={selected}>Delete</DropdownMenuItem> : null)}>
            <ul>
                <li data-file="a"><button type="button">a.ts</button></li>
                <li>nothing</li>
            </ul>
        </ContextMenu>,
    );

    it("comes on a right press, marks the row and runs the item", async () => {
        const selected = vi.fn();
        view(selected);
        let notCancelled = true;
        // awaited: the menu's own half is fetched on the first press
        await act(async () => { notCancelled = fireEvent.contextMenu(screen.getByText("a.ts")); });
        expect(notCancelled).toBe(false);
        expect(screen.getByText("a.ts").closest("li")!.hasAttribute("data-menu-for")).toBe(true);
        fireEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));
        expect(selected).toHaveBeenCalled();
        expect(screen.getByText("a.ts").closest("li")!.hasAttribute("data-menu-for")).toBe(false);
    });

    it("leaves the browser's menu where there is none of its own", () => {
        view();
        expect(fireEvent.contextMenu(screen.getByText("nothing"))).toBe(true);
        expect(screen.queryByRole("menu")).toBeNull();
    });

    it("comes with Shift+F10 on what has the focus", async () => {
        view();
        const button = screen.getByText("a.ts");
        button.focus();
        fireEvent.keyDown(button, { key: "F10", shiftKey: true });
        expect(await screen.findByRole("menuitem", { name: "Delete" })).toBeTruthy();
    });

    it("comes on the rows of a DataTable that has a row menu", async () => {
        render(<DataTable<{ id: string }> rows={[{ id: "one" }]} columns={[{ id: "id", header: "Id", cell: (r) => r.id }]} rowMenu={(r) => <DropdownMenuItem>Open {r.id}</DropdownMenuItem>} />);
        fireEvent.contextMenu(screen.getByRole("cell", { name: "one" }));
        expect(await screen.findByRole("menuitem", { name: "Open one" })).toBeTruthy();
    });
});

describe("Tree, dragged", () => {
    const flat: TreeNode[] = [{ id: "one", label: "one" }, { id: "two", label: "two" }, { id: "three", label: "three" }];
    const drag = (onMove: (move: unknown) => void, apply: boolean) => {
        function Kept() {
            const [nodes, setNodes] = useState(flat);
            return <Tree aria-label="t" nodes={nodes} onMove={(move) => { onMove(move); if (apply) setNodes((now) => moveTreeNodes(now, move)); }} />;
        }
        render(<Kept />);
        // jsdom has no layout: every box is at 0 and a row is 32 px
        fireEvent.pointerDown(row("one"), { button: 0, isPrimary: true, pointerId: 1, pointerType: "mouse", clientX: 0, clientY: 16 });
        fireEvent.pointerMove(window, { pointerId: 1, clientX: 0, clientY: 48 });
    };

    it("is taken into the hand, closes its place and lands where the place opened", () => {
        vi.useFakeTimers();
        const move = vi.fn();
        drag(move, true);
        const held = document.querySelector(".yunui-tree-held")!;
        expect(held.getAttribute("aria-hidden")).toBe("true");
        expect(held.textContent).toBe("one");
        expect(row("one").hasAttribute("data-moving")).toBe(true);
        expect(row("two").style.transform).toBe("translateY(-32px)");
        fireEvent.pointerUp(window, { pointerId: 1 });
        expect(move).toHaveBeenCalledWith({ ids: ["one"], parentId: null, index: 1 });
        expect(Array.from(document.querySelectorAll("[role=treeitem]"), (node) => (node as HTMLElement).dataset.id)).toEqual(["two", "one", "three"]);
        act(() => { vi.advanceTimersByTime(300); });
        expect(document.querySelector(".yunui-tree-held")).toBeNull();
        expect(document.querySelector("[data-moving]")).toBeNull();
        expect(row("two").style.transform).toBe("");
        vi.useRealTimers();
    });

    it("goes home when the host does not take the move, and on Escape", () => {
        vi.useFakeTimers();
        for (const how of ["refused", "escape"]) {
            const move = vi.fn();
            drag(move, false);
            if (how === "escape") fireEvent.keyDown(window, { key: "Escape" });
            else fireEvent.pointerUp(window, { pointerId: 1 });
            expect(move).toHaveBeenCalledTimes(how === "escape" ? 0 : 1);
            act(() => { vi.advanceTimersByTime(300); });
            expect(document.querySelector(".yunui-tree-held, [data-moving], [data-drop-parent]")).toBeNull();
            expect(row("two").style.transform).toBe("");
            cleanup();
        }
        vi.useRealTimers();
    });
});
