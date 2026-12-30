import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActionBar } from "../patterns/action-bar";

describe("ActionBar with a selection", () => {
    it("says what is chosen, offers all and clear before the actions, and is away with nothing chosen", () => {
        const onSelectAll = vi.fn();
        const onClear = vi.fn();
        const bar = (count: number) => <ActionBar selection={{ count, total: 5, onSelectAll, onClear }} actions={<button type="button">Delete</button>} />;
        const { rerender } = render(bar(0));
        const group = () => document.querySelector('[data-yunui="action-bar"]')!;
        expect(group().getAttribute("data-open")).toBe("false");
        expect(screen.getByRole("status").textContent).toBe("");
        rerender(bar(3));
        expect(group().getAttribute("data-open")).toBe("true");
        expect(screen.getByRole("status").textContent).toBe("3 selected");
        fireEvent.click(screen.getByRole("button", { name: "Select all" }));
        fireEvent.click(screen.getByRole("button", { name: "Clear" }));
        expect(onSelectAll).toHaveBeenCalledOnce();
        expect(onClear).toHaveBeenCalledOnce();
        expect(Array.from(group().querySelectorAll("button"), (b) => b.textContent)).toEqual(["Select all", "Clear", "Delete"]);
        rerender(bar(5));
        expect(screen.queryByRole("button", { name: "Select all" })).toBeNull();
    });

    it("takes the host's words", () => {
        render(<ActionBar selection={{ count: 2, onClear: () => {}, onSelectAll: () => {}, labels: { selected: (n) => `${n} 件`, selectAll: "全部", clear: "取消" } }} />);
        expect(screen.getByRole("status").textContent).toBe("2 件");
        expect(screen.getByRole("button", { name: "全部" })).toBeTruthy();
        expect(screen.getByRole("button", { name: "取消" })).toBeTruthy();
    });
});
