import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { DataTable, type DataTableColumn, type DataTableEdit } from "../patterns/data-table";

interface Item { id: string; name: string; seats: number }
const rows: Item[] = [{ id: "1", name: "Ada", seats: 4 }];
beforeAll(() => import("../patterns/data-table-edit"));

function table(edit: Partial<DataTableEdit<Item>> = {}, onRowClick = vi.fn()) {
    const onCommit = vi.fn(edit.onCommit);
    const columns: DataTableColumn<Item>[] = [
        { id: "seats", header: "Seats", cell: (row) => row.seats, edit: { value: (row) => String(row.seats), type: "number", ...edit, onCommit } },
    ];
    render(<DataTable columns={columns} rows={rows} rowLabel={(row) => row.name} onRowClick={onRowClick} selectable />);
    return { onCommit, onRowClick };
}
const cell = () => screen.getByRole("button", { name: "Edit Seats of Ada: 4" });
const field = () => screen.queryByRole<HTMLInputElement>("spinbutton", { name: "Edit Seats of Ada" });
const open = async () => { await act(async () => { fireEvent.doubleClick(cell()); }); return field()!; };
const key = (name: string) => act(async () => { fireEvent.keyDown(field()!, { key: name }); });

describe("an editable cell", () => {
    it("opens by a double press or a key press, without opening the row, and commits on Enter", async () => {
        const { onCommit, onRowClick } = table();
        fireEvent.click(cell(), { detail: 1 });
        expect(field()).toBeNull();
        // Enter on a button presses it with no count
        await act(async () => { fireEvent.click(cell(), { detail: 0 }); });
        expect(document.activeElement).toBe(field());
        fireEvent.change(field()!, { target: { value: "9" } });
        await key("Enter");
        expect(onCommit).toHaveBeenCalledWith(rows[0], "9");
        expect(field()).toBeNull();
        expect(onRowClick).not.toHaveBeenCalled();
    });

    it("gives up on Escape, commits on blur, and says nothing of an unchanged value", async () => {
        const { onCommit } = table();
        fireEvent.change(await open(), { target: { value: "7" } });
        await key("Escape");
        expect(field()).toBeNull();
        await open();
        await act(async () => { fireEvent.blur(field()!); });
        expect(onCommit).not.toHaveBeenCalled();
        fireEvent.change(await open(), { target: { value: "8" } });
        await act(async () => { fireEvent.blur(field()!); });
        expect(onCommit).toHaveBeenCalledWith(rows[0], "8");
    });

    it("says why a value will not do and stays open", async () => {
        const { onCommit } = table({ validate: (next) => (Number(next) < 1 ? "At least one seat" : null) });
        fireEvent.change(await open(), { target: { value: "0" } });
        await key("Enter");
        expect(screen.getByRole("alert").textContent).toBe("At least one seat");
        expect(field()!.getAttribute("aria-invalid")).toBe("true");
        expect(onCommit).not.toHaveBeenCalled();
    });

    it("waits for a promise, once, and stays open with what a refusal says", async () => {
        let refuse!: (reason: Error) => void;
        const { onCommit } = table({ onCommit: () => new Promise<void>((_, reject) => { refuse = reject; }) });
        fireEvent.change(await open(), { target: { value: "9" } });
        await key("Enter");
        expect(field()!.getAttribute("aria-busy")).toBe("true");
        await act(async () => { fireEvent.blur(field()!); });
        expect(onCommit).toHaveBeenCalledOnce();
        await act(async () => { refuse(new Error("The plan is full")); });
        expect(screen.getByRole("alert").textContent).toBe("The plan is full");
        expect(field()!.value).toBe("9");
    });
});
