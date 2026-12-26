import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable, sortRows, type DataTableColumn } from "../patterns/data-table";
import { fittingTags } from "../primitives/tag-list";

interface Person { id: string; name: string; score: number | null; team: string }
const people: Person[] = [
    { id: "a", name: "Ada", score: 3, team: "red" },
    { id: "b", name: "bob", score: null, team: "blue" },
    { id: "c", name: "Cy", score: 1, team: "red" },
    { id: "d", name: "Dee", score: 2, team: "blue" },
];

let drawn: string[] = [];
const columns = (): DataTableColumn<Person>[] => [
    { id: "name", header: "Name", sortable: true, cell: (row) => { drawn.push(row.id); return row.name; } },
    { id: "score", header: "Score", sortable: true, align: "right", cell: (row) => row.score },
];
const label = (row: Person) => row.name;
const names = () => Array.from(document.querySelectorAll('tbody tr[data-row] td[data-col="name"]'), (td) => td.textContent);
const box = (name: string) => screen.getByRole("checkbox", { name: `Select ${name}` });

afterEach(() => { drawn = []; vi.unstubAllGlobals(); });

describe("sorting", () => {
    it("goes ascending, descending, none, with rows that have no value last", () => {
        render(<DataTable columns={columns()} rows={people} />);
        const sort = () => fireEvent.click(screen.getByRole("button", { name: /Score/ }));
        sort();
        expect(names()).toEqual(["Cy", "Dee", "Ada", "bob"]);
        expect(screen.getByRole("columnheader", { name: /Score/ }).getAttribute("aria-sort")).toBe("ascending");
        sort();
        expect(names()).toEqual(["Ada", "Dee", "Cy", "bob"]);
        sort();
        expect(names()).toEqual(["Ada", "bob", "Cy", "Dee"]);
    });

    it("leaves the order to a host that sorts", () => {
        const onSortChange = vi.fn();
        render(<DataTable columns={columns()} rows={people} manualSort sort={null} onSortChange={onSortChange} />);
        fireEvent.click(screen.getByRole("button", { name: /Name/ }));
        expect(onSortChange).toHaveBeenCalledWith({ column: "name", direction: "asc" });
        expect(names()).toEqual(["Ada", "bob", "Cy", "Dee"]);
    });

    it("compares words without regard to case", () => {
        expect(sortRows(people, columns(), { column: "name", direction: "asc" }).map((p) => p.id)).toEqual(["a", "b", "c", "d"]);
    });
});

describe("selection", () => {
    it("has a header box for none, some and all, and ranges with shift", () => {
        const onSelectedChange = vi.fn();
        render(<DataTable columns={columns()} rows={people} rowLabel={label} selectable onSelectedChange={onSelectedChange} />);
        const all = screen.getByRole("checkbox", { name: "Select all rows" });
        fireEvent.click(box("Ada"));
        expect(all.getAttribute("aria-checked")).toBe("mixed");
        fireEvent.click(box("Cy"), { shiftKey: true });
        expect(onSelectedChange).toHaveBeenLastCalledWith(["a", "b", "c"]);
        fireEvent.click(all);
        expect(onSelectedChange).toHaveBeenLastCalledWith(["a", "b", "c", "d"]);
        fireEvent.click(all);
        expect(onSelectedChange).toHaveBeenLastCalledWith([]);
    });

    it("shows the count, Clear and the host's actions in place of the filters", () => {
        const run = vi.fn();
        render(
            <DataTable columns={columns()} rows={people} rowLabel={label} selectable filters={[{ id: "all", label: "All" }]} labels={{ clear: "None" }}
                bulkActions={[{ id: "delete", label: "Delete", onSelect: run }]} />,
        );
        fireEvent.click(box("bob"));
        // the filters keep their room, unseen, under the bar
        expect(screen.getByRole("group", { name: "Filter rows" }).closest("[data-yunui=scroll-fade]")?.className).toContain("invisible");
        expect(screen.getAllByText("1 selected").length).toBeGreaterThan(0);
        fireEvent.click(screen.getByRole("button", { name: "Delete" }));
        expect(run).toHaveBeenCalledWith(["b"], expect.any(Function));
        fireEvent.click(screen.getByRole("button", { name: "None" }));
        expect(screen.getByRole("group", { name: "Filter rows" }).closest("[data-yunui=scroll-fade]")?.className).not.toContain("invisible");
    });

    it("skips rows that cannot be chosen", () => {
        const onSelectedChange = vi.fn();
        render(<DataTable columns={columns()} rows={people} selectable={(row) => row.id !== "b"} onSelectedChange={onSelectedChange} />);
        fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
        expect(onSelectedChange).toHaveBeenCalledWith(["a", "c", "d"]);
    });
});

describe("redraws", () => {
    // columns, rows' array and handlers are all new on every render of the host
    const Host = ({ tick }: { tick: number }) => {
        const [selected, setSelected] = useState<string[]>([]);
        return <DataTable columns={columns()} rows={[...people]} rowLabel={label} selectable selected={selected} onSelectedChange={setSelected} onRowClick={() => tick} rowMenu={() => tick} />;
    };

    it("choosing a row asks no column of the others, when the host holds nothing new", () => {
        const stable = columns();
        render(<DataTable columns={stable} rows={people} rowLabel={label} selectable />);
        drawn = [];
        fireEvent.click(box("Ada"));
        expect(drawn).toEqual([]);
    });

    it("with inline columns, keeps cells that would look the same", () => {
        let marks = 0;
        const Mark = () => { marks += 1; return <i />; };
        const Inline = ({ tick }: { tick: number }) => <DataTable columns={[{ id: "name", header: "Name", cell: () => <Mark /> }]} rows={[...people]} label={`t${tick}`} />;
        const { rerender } = render(<Inline tick={0} />);
        marks = 0;
        rerender(<Inline tick={1} />);
        expect(marks).toBe(0);
    });

    it("draws again what changed", () => {
        const { rerender } = render(<DataTable columns={columns()} rows={people} />);
        rerender(<DataTable columns={columns()} rows={[{ ...people[0], name: "Eve" }, ...people.slice(1)]} />);
        expect(names()[0]).toBe("Eve");
        render(<Host tick={0} />);
    });
});

describe("filters, columns and states", () => {
    const filters = [
        { id: "all", label: "All" },
        { id: "red", label: "Red", match: (p: Person) => p.team === "red" },
        { id: "none", label: "Green", match: () => false },
    ];

    it("counts and reorganises", () => {
        render(<DataTable columns={columns()} rows={people} filters={filters} />);
        expect(screen.getByRole("button", { name: /Red/ }).textContent).toBe("Red2");
        fireEvent.click(screen.getByRole("button", { name: /Red/ }));
        expect(names()).toEqual(["Ada", "Cy"]);
        fireEvent.click(screen.getByRole("button", { name: /Green/ }));
        expect(screen.getByText("No matching rows")).toBeTruthy();
    });

    it("says it is empty, loading or failed", () => {
        const retry = vi.fn();
        const { rerender } = render(<DataTable columns={columns()} rows={[]} />);
        expect(screen.getByText("No rows yet")).toBeTruthy();
        rerender(<DataTable columns={columns()} rows={[]} loading loadingRows={3} />);
        expect(document.querySelectorAll("tbody tr")).toHaveLength(3);
        expect(screen.getByRole("status").textContent).toBe("Loading rows");
        rerender(<DataTable columns={columns()} rows={[]} error="Offline" onRetry={retry} />);
        fireEvent.click(screen.getByRole("button", { name: "Retry" }));
        expect(retry).toHaveBeenCalled();
    });

    it("shows pending and failed cells, row by row", () => {
        const onRetryCell = vi.fn();
        const ai: DataTableColumn<Person> = {
            id: "ai", header: "Guess", pending: true, cell: (p) => `guess ${p.id}`,
            state: (p) => (p.id === "a" ? "ready" : p.id === "b" ? { error: "Timed out" } : undefined),
        };
        render(<DataTable columns={[...columns(), ai]} rows={people} onRetryCell={onRetryCell} />);
        const cells = Array.from(document.querySelectorAll('td[data-col="ai"]'));
        expect(cells[0].textContent).toBe("guess a");
        expect(cells[1].textContent).toContain("Timed out");
        expect(cells[2].textContent).toContain("Working");
        expect(cells[2].getAttribute("aria-busy")).toBe("true");
        fireEvent.click(within(cells[1] as HTMLElement).getByRole("button", { name: "Retry" }));
        expect(onRetryCell).toHaveBeenCalledWith("b", "ai");
    });

    it("hides columns and puts pinned ones first", () => {
        const { rerender } = render(<DataTable columns={columns()} rows={people} hiddenColumns={["score"]} />);
        expect(screen.queryByRole("columnheader", { name: /Score/ })).toBeNull();
        rerender(<DataTable columns={columns()} rows={people} pinnedColumns={["score"]} />);
        expect(document.querySelector("thead th[data-col]")?.getAttribute("data-col")).toBe("score");
    });

    it("resizes from the keyboard, within the column's limits", () => {
        const onColumnWidthsChange = vi.fn();
        render(<DataTable columns={columns()} rows={people} onColumnWidthsChange={onColumnWidthsChange} />);
        const handle = screen.getByRole("separator", { name: "Resize Name column" });
        fireEvent.keyDown(handle, { key: "ArrowRight" });
        expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ name: 196, score: 180 });
        fireEvent.keyDown(handle, { key: "Home" });
        expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ name: 80, score: 180 });
    });
});

describe("cards", () => {
    it("gathers the quiet facts in one place, worded for the card", () => {
        const facts: DataTableColumn<Person>[] = [columns()[0], { id: "score", header: "Score", card: "meta", cell: (p) => p.score, cardCell: (p) => `${p.score} points` }, { id: "team", header: "Team", card: "meta", cell: (p) => p.team }];
        render(<DataTable columns={facts} rows={people.slice(0, 1)} responsive />);
        expect(Array.from(document.querySelectorAll(".yunui-dt-facts span"), (s) => s.textContent)).toEqual(["3 points", "red"]);
    });
});

describe("one mark for one thing", () => {
    it("marks the open row with the line and a chosen one with its box alone", async () => {
        render(<DataTable columns={columns()} rows={people} selectable defaultSelected={["a"]} activeRow="b" />);
        const rows = Array.from(document.querySelectorAll("tr[data-row]"));
        expect(rows.map((r) => [r.hasAttribute("data-active"), r.getAttribute("data-state")])).toEqual([[false, "selected"], [true, null], [false, null], [false, null]]);
    });

    it("fetches its menus when they are asked for", async () => {
        const onHidden = vi.fn();
        render(<DataTable columns={columns()} rows={people} onHiddenColumnsChange={onHidden} />);
        // a press loads the menu's module; React shows what it was waiting for inside an act
        await act(async () => {
            fireEvent.keyDown(screen.getByRole("button", { name: "Columns" }), { key: "Enter" });
            await import("../patterns/data-table-menus");
        });
        fireEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Score" }));
        expect(onHidden).toHaveBeenCalledWith(["score"]);
    });
});

describe("rows that open", () => {
    it("open by click and keys, not through their controls", () => {
        const onRowClick = vi.fn();
        render(<DataTable columns={columns()} rows={people} rowLabel={label} selectable onRowClick={onRowClick} />);
        const rows = Array.from(document.querySelectorAll<HTMLElement>("tr[data-row]"));
        expect(rows.map((r) => r.tabIndex)).toEqual([0, -1, -1, -1]);
        fireEvent.click(box("Ada"));
        expect(onRowClick).not.toHaveBeenCalled();
        act(() => rows[0].focus());
        fireEvent.keyDown(rows[0], { key: "ArrowDown" });
        expect(document.activeElement).toBe(rows[1]);
        fireEvent.keyDown(rows[1], { key: "Enter" });
        expect(onRowClick).toHaveBeenCalledWith(people[1]);
        fireEvent.keyDown(rows[1], { key: " " });
        expect(rows[1].getAttribute("data-state")).toBe("selected");
    });
});

describe("many rows", () => {
    it("draws only the blocks in sight", () => {
        vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
        const many = Array.from({ length: 1000 }, (_, i) => ({ id: String(i), name: `n${i}`, score: i, team: "red" }));
        render(<DataTable columns={columns()} rows={many} />);
        expect(document.querySelectorAll("tr[data-row]")).toHaveLength(30);
        expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("1001");
    });
});

describe("tags", () => {
    it("keeps as many as fit beside the count", () => {
        expect(fittingTags([50, 50, 50], 200, 20)).toBe(3);
        expect(fittingTags([50, 50, 50], 130, 20)).toBe(2);
        expect(fittingTags([50, 50, 50], 100, 20)).toBe(1);
        expect(fittingTags([50, 50], 10, 20)).toBe(1);
    });
});
