import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { DataTable, type DataTableColumn } from "../patterns/data-table";

interface Item { id: string; name: string }
const columns: DataTableColumn<Item>[] = [
    { id: "name", header: "N", cell: (row) => row.name },
    { id: "fixed", header: "F", width: 90, cell: () => "x" },
];
const widths = () => Array.from(document.querySelectorAll<HTMLElement>('col[data-col="name"]'), (col) => col.style.width);
const fixed = () => Array.from(document.querySelectorAll<HTMLElement>('col[data-col="fixed"]'), (col) => col.style.width);

// fetched late: ahead of the tests, so that none of them waits on the transform
beforeAll(() => import("../patterns/data-table-group"));
const real = Range.prototype.getBoundingClientRect;
beforeEach(() => {
    // 10px a letter, as a browser would measure the words
    Range.prototype.getBoundingClientRect = function () { return { width: (this.startContainer.textContent?.length ?? 0) * 10 } as DOMRect; };
});
afterEach(() => { Range.prototype.getBoundingClientRect = real; });

describe("columnGroup", () => {
    const two = (first: string, second: string) => (
        <>
            <DataTable columns={columns} rows={[{ id: "1", name: first }]} columnGroup="g" />
            <DataTable columns={columns} rows={[{ id: "2", name: second }]} columnGroup="g" />
        </>
    );

    it("gives the same column the widest contents' width, and follows the words as they change", async () => {
        const view = await act(async () => render(two("abc", "abcdefghij")));
        // the words, jsdom's 1px of padding a side and 2px to spare
        await waitFor(() => expect(widths()).toEqual(["104px", "104px"]));
        expect(fixed()).toEqual(["90px", "90px"]);
        view.rerender(two("abc", "abcd"));
        await waitFor(() => expect(widths()).toEqual(["44px", "44px"]));
    });

    it("lets a table that leaves take its width with it", async () => {
        const view = await act(async () => render(two("abc", "abcdefghij")));
        await waitFor(() => expect(widths()).toEqual(["104px", "104px"]));
        view.rerender(<><DataTable columns={columns} rows={[{ id: "1", name: "abc" }]} columnGroup="g" /></>);
        await waitFor(() => expect(widths()).toEqual(["34px"]));
    });
});
