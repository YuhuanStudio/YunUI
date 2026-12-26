import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SortableList } from "../primitives/sortable-list";

const items = [{ id: "a", name: "Alpha" }, { id: "b", name: "Beta" }, { id: "c", name: "Gamma" }];
const names = () => screen.getAllByRole("listitem").map((li) => li.textContent);
const list = (extra: Partial<React.ComponentProps<typeof SortableList<(typeof items)[number]>>> = {}) =>
  render(<SortableList defaultItems={items} getName={(i) => i.name} renderItem={(i) => i.name} {...extra} />);
const key = (k: string) => act(() => { fireEvent.keyDown(document.activeElement!, { key: k }); });
const handle = (name: string) => screen.getByRole("button", { name: `Move ${name}` });

describe("SortableList", () => {
  it("moves a row by keyboard and says where it is", () => {
    const onReorder = vi.fn();
    list({ onReorder });
    handle("Alpha").focus();
    key(" ");
    expect(screen.getByRole("status")).toHaveTextContent("Picked up. Alpha, position 1 of 3.");
    key("ArrowDown");
    key("ArrowDown");
    expect(screen.getByRole("status")).toHaveTextContent("Alpha, position 3 of 3.");
    key("Enter");
    expect(names()).toEqual(["Beta", "Gamma", "Alpha"]);
    expect(onReorder).toHaveBeenCalledWith([items[1], items[2], items[0]], { id: "a", from: 0, to: 2 });
    expect(handle("Alpha")).toHaveFocus();
    for (const li of screen.getAllByRole("listitem")) expect(li.style.transform).toBe("");
  });

  it("puts it back on Escape, and on blur", () => {
    const onReorder = vi.fn();
    list({ onReorder });
    handle("Beta").focus();
    key("Enter");
    key("ArrowUp");
    key("Escape");
    expect(screen.getByRole("status")).toHaveTextContent("Cancelled. Beta, position 2 of 3.");
    key("Enter");
    key("ArrowDown");
    act(() => handle("Beta").blur());
    expect(onReorder).not.toHaveBeenCalled();
    expect(names()).toEqual(["Alpha", "Beta", "Gamma"]);
  });

  it("keeps pinned rows where they are", () => {
    const onReorder = vi.fn();
    list({ onReorder, canMove: (i) => i.id !== "a" });
    expect(screen.queryByRole("button", { name: "Move Alpha" })).toBeNull();
    handle("Gamma").focus();
    key(" ");
    key("Home");
    key(" ");
    expect(names()).toEqual(["Alpha", "Gamma", "Beta"]);
  });

  it("drags with a pointer without rendering the rows", () => {
    const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const at = this.tagName === "LI" ? Array.from(this.parentElement!.children).indexOf(this) : 0;
      return { top: at * 50, bottom: at * 50 + 40, height: 40, left: 0, right: 100, width: 100, x: 0, y: at * 50, toJSON: () => ({}) };
    });
    const renderItem = vi.fn((i: (typeof items)[number]) => i.name);
    const onReorder = vi.fn();
    list({ onReorder, renderItem });
    renderItem.mockClear();
    const pointer = (target: Element | Window, type: string, clientY: number) => act(() => { fireEvent(target, new MouseEvent(type, { bubbles: true, clientY, button: 0 })); });
    // jsdom has no PointerEvent fields
    Object.defineProperty(MouseEvent.prototype, "isPrimary", { configurable: true, get: () => true });
    Object.defineProperty(MouseEvent.prototype, "pointerId", { configurable: true, get: () => 1 });
    pointer(handle("Alpha"), "pointerdown", 20);
    pointer(window, "pointermove", 75);
    expect(screen.getAllByRole("listitem")[1].style.transform).toBe("translateY(-50px)");
    expect(renderItem).not.toHaveBeenCalled();
    pointer(window, "pointerup", 75);
    expect(names()).toEqual(["Beta", "Alpha", "Gamma"]);
    rect.mockRestore();
    delete (MouseEvent.prototype as { isPrimary?: unknown }).isPrimary;
    delete (MouseEvent.prototype as { pointerId?: unknown }).pointerId;
  });

  it("takes the host's words and says when it is empty", () => {
    const { unmount } = list({ labels: { handle: (n) => `拖動 ${n}` } });
    expect(screen.getByRole("button", { name: "拖動 Alpha" })).toBeInTheDocument();
    unmount();
    render(<SortableList items={[]} renderItem={() => null} labels={{ empty: "Empty" }} />);
    expect(screen.getByText("Empty")).toBeInTheDocument();
  });
});
