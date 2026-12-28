import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModelEntity } from "../ai/model-entity";
import { GenerationStats } from "../chat/generation-stats";
import { formatBytes, formatDuration } from "../lib/format";
import { DataTable, sortRows, type DataTableColumn } from "../patterns/data-table";
import { MetricBar } from "../patterns/metric-bar";
import { StatCard } from "../patterns/stat-card";
import { TraceTimeline } from "../patterns/trace-timeline";
import { StatusIndicator } from "../primitives/chip";
import { EmptyState } from "../primitives/empty-state";
import { IconTile } from "../primitives/icon-tile";
import { TableRow } from "../primitives/table";

const css = readFileSync(resolve("styles/yunui.css"), "utf8");

interface Row { id: string; name: string; score: number }
const columns: DataTableColumn<Row>[] = [
    { id: "name", header: "Name", cell: (row) => row.name },
    { id: "score", header: "Score", width: "content", sortable: true, cell: (row) => row.score },
];
const rows: (Row | null)[] = [{ id: "a", name: "Ada", score: 3 }, null, { id: "c", name: "Cy", score: 1 }];
const drawn = () => Array.from(document.querySelectorAll("tbody tr"), (tr) => tr.getAttribute("data-row") ?? "slot");

afterEach(() => vi.restoreAllMocks());

describe("W1 StatusIndicator shape", () => {
    it("draws each form in one box, decorative until it is named", () => {
        const { container } = render(<>
            {(["dot", "ring", "paused", "dash"] as const).map((shape) => <StatusIndicator key={shape} shape={shape} />)}
            <StatusIndicator shape="ring" label="Waiting" />
        </>);
        const marks = container.querySelectorAll("[data-shape]");
        expect(marks).toHaveLength(5);
        marks.forEach((mark) => expect(mark.className).toContain("size-2"));
        expect(screen.getAllByRole("img")).toEqual([marks[4]]);
        expect(screen.getByRole("img", { name: "Waiting" }).getAttribute("title")).toBe("Waiting");
        expect(marks[0].querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    });

    it("keeps the small dot without one", () => {
        const { container } = render(<StatusIndicator>Up</StatusIndicator>);
        expect(container.querySelector("svg")).toBeNull();
        expect(container.querySelector(".size-1\\.5")).not.toBeNull();
    });
});

describe("W2 ModelEntity inline", () => {
    it("is one row as tall as its icon", () => {
        const { container } = render(<ModelEntity layout="inline" name="Qwen" id="q-1" eyebrow="x" size="row" />);
        const root = container.firstElementChild!;
        expect(root.getAttribute("data-layout")).toBe("inline");
        expect(root.className).toContain("h-7");
        expect(root.textContent).toContain("q-1");
        // the unknown model keeps the icon box, with its glyph sized to it
        expect(container.querySelector("[data-fallback]")!.className).toContain("[&>svg]:size-3.5");
    });
});

describe("W3 DataTable slots", () => {
    it("leaves a null row where it is, hidden and unreachable", () => {
        const onRowClick = vi.fn();
        render(<DataTable columns={columns} rows={rows} rowHeight={48} selectable onRowClick={onRowClick} />);
        expect(drawn()).toEqual(["a", "slot", "c"]);
        const slot = document.querySelector<HTMLElement>(".yunui-dt-slot")!;
        expect(slot.getAttribute("aria-hidden")).toBe("true");
        expect(slot.querySelector("td")!.style.height).toBe("48px");
        expect(screen.getByRole("table").style.getPropertyValue("--dt-row")).toBe("48px");
        expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("3");
        expect(document.querySelector('tr[data-row="c"]')!.getAttribute("aria-rowindex")).toBe("3");
        const first = document.querySelector<HTMLElement>('tr[data-row="a"]')!;
        first.focus();
        fireEvent.keyDown(first, { key: "ArrowDown" });
        expect(document.activeElement!.getAttribute("data-row")).toBe("c");
        fireEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
        expect(screen.getAllByText("2 selected").length).toBeGreaterThan(0);
    });

    it("sorts round the slot", () => {
        expect(sortRows(rows, columns, { column: "score", direction: "asc" }).map((r) => r?.id ?? "slot")).toEqual(["c", "slot", "a"]);
    });
});

describe("W22 DataTable content columns", () => {
    it("uses the browser's layout, with no least width of pixels", () => {
        render(<DataTable columns={columns} rows={rows} />);
        const table = screen.getByRole("table");
        expect(table.getAttribute("data-fit")).toBe("true");
        expect(table.className).not.toContain("table-fixed");
        expect(table.style.minWidth).toBe("");
        expect(document.querySelector('td[data-col="name"]')!.className).toContain("yunui-dt-cut");
        expect(document.querySelector('td[data-col="score"]')!.className).not.toContain("yunui-dt-cut");
        // a content column is not resized by hand
        expect(screen.queryByRole("separator", { name: /Score/ })).toBeNull();
    });

    it("leaves a column out of a narrow table", () => {
        vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(500);
        render(<DataTable columns={[columns[0], { ...columns[1], hideBelow: 600 }]} rows={rows} />);
        expect(document.querySelector('[data-col="score"]')).toBeNull();
        expect(document.querySelector('[data-col="name"]')).not.toBeNull();
    });

    it("adds the host's attributes to a row and keeps its own", () => {
        const onRowClick = vi.fn();
        const theirs = vi.fn();
        render(<DataTable columns={columns} rows={rows} onRowClick={onRowClick} rowProps={(row) => ({ "data-state": row.id === "a" ? "done" : undefined, className: "mine", onClick: theirs })} />);
        const first = document.querySelector<HTMLElement>('tr[data-row="a"]')!;
        expect(first.getAttribute("data-state")).toBe("done");
        expect(first.className).toContain("mine");
        expect(first.className).toContain("yunui-dt-row");
        fireEvent.click(first);
        expect(theirs).toHaveBeenCalledOnce();
        expect(onRowClick).toHaveBeenCalledOnce();
    });
});

describe("W4 formatBytes base", () => {
    it("steps by 1024 and writes KB", () => {
        expect(formatBytes(16 * 1024 ** 3, "en-US", { base: 1024 })).toBe("16 GB");
        expect(formatBytes(2048, "en-US", { base: 1024 })).toBe("2 KB");
        expect(formatBytes(16 * 1024 ** 3)).toBe("17 GB");
    });
});

// Already true before this change: the host had not found that `size` takes a number.
describe("W5 IconTile", () => {
    it("is exactly the number of px asked for", () => {
        const { container } = render(<IconTile size={24} />);
        expect((container.firstElementChild as HTMLElement).style.width).toBe("24px");
    });
});

describe("W6 hover only on what can be pressed", () => {
    const filled = "hover:[--row-fill:var(--color-hover)]";
    it("fills a table row that can be pressed, and can be told either way", () => {
        render(<table><tbody>
            <TableRow data-testid="still" />
            <TableRow data-testid="press" onClick={() => {}} />
            <TableRow data-testid="focus" tabIndex={0} />
            <TableRow data-testid="off" onClick={() => {}} interactive={false} />
            <TableRow data-testid="on" interactive />
        </tbody></table>);
        const has = (id: string) => screen.getByTestId(id).className.includes(filled);
        expect([has("still"), has("press"), has("focus"), has("off"), has("on")]).toEqual([false, true, true, false, true]);
    });

    it("leaves a plain card still", () => {
        expect(css).not.toMatch(/^\.card:hover \{/m);
        expect(css).toMatch(/^button\.card:hover/m);
    });
});

describe("W10 TraceTimeline", () => {
    const trace = { label: "t", tracks: [{ id: "a", label: "A" }], spans: [{ id: "s", track: "a", start: 0, end: 5, label: "x" }] };
    it("fits its column unless a least width is asked for", () => {
        const { container, rerender } = render(<TraceTimeline {...trace} />);
        expect(container.innerHTML).not.toContain("min-w-[30rem]");
        rerender(<TraceTimeline {...trace} minWidth={480} />);
        expect(container.querySelector<HTMLElement>('[style*="min-width"]')!.style.minWidth).toBe("480px");
    });
});

describe("W12 inline EmptyState", () => {
    it("reads up to 28rem", () => {
        const { container } = render(<EmptyState size="inline" title="沒有任何紀錄" />);
        const root = container.firstElementChild!;
        expect(root.className).not.toContain("max-w-[260px]");
        expect(root.className).toContain("[--state-width:28rem]");
        expect(screen.getByText("沒有任何紀錄").className).toContain("text-balance");
    });
});

describe("W13 chart colour 3", () => {
    it("has 3:1 on white", () => {
        const hex = /--chart-3: (#[0-9a-f]{6});/.exec(css)![1];
        const [r, g, b] = [1, 3, 5].map((at) => {
            const c = parseInt(hex.slice(at, at + 2), 16) / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        expect(1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)).toBeGreaterThan(3);
    });
});

describe("W14 formatDuration", () => {
    it("writes one short reading", () => {
        expect([40, 2400, 125_000, 3_960_000, 120_000].map((ms) => formatDuration(ms))).toEqual(["40 ms", "2.4 s", "2m 5s", "1h 6m", "2m"]);
        expect(formatDuration(999.6)).toBe("1 s");
        expect(formatDuration(3_599_700)).toBe("1h");
        expect(formatDuration(125_000, "zh-CN")).toBe("2分钟5秒");
        expect(formatDuration(125_000, "zh-TW")).toMatch(/^2 ?分鐘 ?5 ?秒$/);
        expect(formatDuration(2400, "zh-TW")).toBe("2.4 秒");
    });

    it("is what GenerationStats writes from a minute on, unless the host has its own units", () => {
        const { container, rerender } = render(<GenerationStats latencyMs={125_000} />);
        expect(container.textContent).toContain("2m 5s");
        rerender(<GenerationStats latencyMs={125_000} labels={{ seconds: "秒" }} />);
        expect(container.textContent).toContain("125.0 秒");
        rerender(<GenerationStats latencyMs={1200} />);
        expect(container.textContent).toContain("1.2 s");
    });
});

describe("W15 StatCard wrapSubtext", () => {
    it("is left out of the one-line rule", () => {
        const { container } = render(<StatCard label="l" value="1" subtext="a long reading" wrapSubtext />);
        expect(container.querySelector(".yunui-stat-sub")!.getAttribute("data-wrap")).toBe("true");
        expect(css).toContain(".yunui-stat-sub[data-wrap]");
    });
});

describe("W28 MetricBar", () => {
    it("reserves room for the value and moves the fill, not its width", () => {
        render(<MetricBar label="Memory" value="9 GB" valueWidth={8} percentage={40} />);
        expect(screen.getByText("9 GB").style.minWidth).toBe("8ch");
        const bar = screen.getByRole("progressbar");
        expect(bar.style.width).toBe("");
        expect(bar.style.getPropertyValue("--bar-back")).toBe("-60%");
    });
});
