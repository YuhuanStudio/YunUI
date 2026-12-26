import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Profiler } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { layoutWorkflow } from "../workflow/layout";
import { WorkflowCanvas, type WorkflowLink, type WorkflowStep } from "../workflow/workflow-canvas";

afterEach(cleanup);

const steps: WorkflowStep[] = [
    { id: "a", title: "New order", kind: "Trigger", status: "done" },
    { id: "b", title: "Check total", status: "running" },
    { id: "c", title: "Send invoice" },
    { id: "d", title: "Cancel", status: "failed" },
];
const links: WorkflowLink[] = [{ from: "a", to: "b" }, { from: "b", to: "c", label: "Paid" }, { from: "b", to: "d", label: "Unpaid" }];
const card = (id: string) => document.querySelector<HTMLElement>(`[data-step="${id}"]`)!;

describe("layoutWorkflow", () => {
    it("puts each step below what leads to it and branches side by side", () => {
        const at = layoutWorkflow(steps, links);
        expect(at.get("b")!.y).toBeGreaterThan(at.get("a")!.y);
        expect(at.get("c")!.y).toBe(at.get("d")!.y);
        expect(at.get("c")!.x).toBeLessThan(at.get("d")!.x);
        expect(at.get("d")!.x - at.get("c")!.x).toBeGreaterThanOrEqual(208);
        expect(at.get("a")!.x).toBe(at.get("b")!.x);
    });

    /** How many pairs of lines between two rows cross. */
    const crossings = (at: Map<string, { x: number; y: number }>, list: { from: string; to: string }[]) => {
        let n = 0;
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
            const [a, b, c, d] = [at.get(list[i].from)!, at.get(list[i].to)!, at.get(list[j].from)!, at.get(list[j].to)!];
            if (a.y === c.y && b.y === d.y && (a.x - c.x) * (b.x - d.x) < 0) n++;
        }
        return n;
    };
    /** A tree of `count` steps, each with up to three children, listed row by row. */
    const tree = (count: number) => ({
        steps: Array.from({ length: count }, (_, i) => ({ id: String(i) })),
        links: Array.from({ length: count - 1 }, (_, i) => ({ from: String(Math.floor(i / 3)), to: String(i + 1) })),
    });
    const apart = (at: Map<string, { x: number; y: number }>) => {
        const all = [...at.values()];
        return all.every((a, i) => all.every((b, j) => i === j || a.y !== b.y || Math.abs(a.x - b.x) >= 208));
    };

    it("crosses no lines in a plain tree and centres every parent over its children", () => {
        for (const count of [9, 40, 121]) {
            const { steps: nodes, links: lines } = tree(count);
            const at = layoutWorkflow(nodes, lines);
            expect(crossings(at, lines)).toBe(0);
            expect(apart(at)).toBe(true);
            for (const node of nodes) {
                const xs = lines.filter((l) => l.from === node.id).map((l) => at.get(l.to)!.x);
                if (xs.length) expect(Math.abs(at.get(node.id)!.x - (Math.min(...xs) + Math.max(...xs)) / 2)).toBeLessThanOrEqual(1);
            }
        }
    });

    it("centres a diamond: the two ways apart, and where they meet under the question", () => {
        const at = layoutWorkflow(["if", "yes", "no", "end"].map((id) => ({ id })), [{ from: "if", to: "yes" }, { from: "if", to: "no" }, { from: "yes", to: "end" }, { from: "no", to: "end" }]);
        expect(at.get("yes")!.x).toBeLessThan(at.get("if")!.x);
        expect(at.get("no")!.x).toBeGreaterThan(at.get("if")!.x);
        expect(at.get("end")!.x).toBe(at.get("if")!.x);
    });

    it("keeps room beside a row for a link that skips it", () => {
        const at = layoutWorkflow(["if", "review", "ship"].map((id) => ({ id })), [{ from: "if", to: "review" }, { from: "if", to: "ship" }, { from: "review", to: "ship" }]);
        expect(at.get("review")!.x).toBeLessThan(at.get("if")!.x);
        expect(at.get("ship")!.x).toBe(at.get("if")!.x);
    });

    it("orders branches so that the ways which meet again do not cross", () => {
        const lines = [{ from: "a", to: "b" }, { from: "a", to: "c" }, { from: "a", to: "d" }, { from: "b", to: "end" }, { from: "d", to: "end" }];
        const at = layoutWorkflow(["a", "b", "c", "d", "end"].map((id) => ({ id })), lines);
        expect(crossings(at, lines)).toBe(0);
        expect(apart(at)).toBe(true);
    });

    it("lays 200 steps out in a few milliseconds", () => {
        const { steps: nodes, links: lines } = tree(200);
        const meeting = [...lines, ...Array.from({ length: 20 }, (_, i) => ({ from: String(60 + i * 3), to: String(150 + i * 2) }))];
        layoutWorkflow(nodes, meeting);
        const start = performance.now();
        const at = layoutWorkflow(nodes, meeting);
        expect(performance.now() - start).toBeLessThan(60);
        expect(apart(at)).toBe(true);
    });

    it("survives loops, links to nowhere and a very long chain", () => {
        expect(layoutWorkflow([{ id: "a" }, { id: "b" }], [{ from: "a", to: "b" }, { from: "b", to: "a" }, { from: "a", to: "zz" }]).size).toBe(2);
        const many = Array.from({ length: 5000 }, (_, i) => ({ id: String(i) }));
        expect(layoutWorkflow(many, many.slice(1).map((s, i) => ({ from: String(i), to: s.id }))).size).toBe(5000);
    });
});

describe("WorkflowCanvas", () => {
    it("places the cards, draws the lines and writes their labels", () => {
        render(<WorkflowCanvas steps={steps} links={links} />);
        expect(card("b").style.transform).toMatch(/^translate\(/);
        const paths = document.querySelectorAll("path[d]");
        expect([...paths].filter((p) => p.getAttribute("d")?.startsWith("M")).length).toBeGreaterThanOrEqual(3);
        expect(screen.getByTitle("Unpaid")).toBeTruthy();
    });

    it("reads as a list to a screen reader", () => {
        render(<WorkflowCanvas steps={steps} links={links} />);
        const list = screen.getByRole("list", { name: "Workflow steps" });
        expect(list.textContent).toContain("Step 2 of 4. Check total. Running. Next: Paid: Send invoice, Unpaid: Cancel");
        expect(list.textContent).toContain("Last step");
    });

    it("moves along the lines with the arrows and selects with Enter", () => {
        const onSelect = vi.fn();
        render(<WorkflowCanvas steps={steps} links={links} onSelect={onSelect} />);
        expect(card("a").tabIndex).toBe(0);
        card("a").focus();
        fireEvent.keyDown(card("a"), { key: "ArrowDown" });
        expect(document.activeElement).toBe(card("b"));
        fireEvent.keyDown(card("b"), { key: "ArrowDown" });
        fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
        expect(document.activeElement).toBe(card("d"));
        fireEvent.keyDown(card("d"), { key: "ArrowUp" });
        expect(document.activeElement).toBe(card("b"));
        fireEvent.keyDown(card("b"), { key: "Enter" });
        expect(onSelect).toHaveBeenCalledWith("b");
        expect(card("b").getAttribute("aria-pressed")).toBe("true");
    });

    it("nudges with Shift and an arrow only when editable", () => {
        const onMove = vi.fn();
        const at = { a: { x: 0, y: 0 } };
        const { rerender } = render(<WorkflowCanvas steps={steps} links={links} positions={at} onMove={onMove} />);
        fireEvent.keyDown(card("a"), { key: "ArrowRight", shiftKey: true });
        expect(onMove).not.toHaveBeenCalled();
        rerender(<WorkflowCanvas steps={steps} links={links} positions={at} onMove={onMove} editable />);
        fireEvent.keyDown(card("a"), { key: "ArrowRight", shiftKey: true });
        expect(onMove).toHaveBeenCalledWith("a", { x: 20, y: 0 });
        expect(card("a").style.transform).toBe("translate(20px, 0px)");
    });

    it("drags a card without drawing anything in React", async () => {
        const commits = vi.fn();
        const onMove = vi.fn();
        const onSelect = vi.fn();
        render(<Profiler id="w" onRender={commits}><WorkflowCanvas editable steps={steps} links={links} positions={{ a: { x: 0, y: 0 } }} onMove={onMove} onSelect={onSelect} /></Profiler>);
        const before = commits.mock.calls.length;
        const at = (type: string, x: number) => fireEvent(card("a"), Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 0, button: 0 }), { pointerId: 1 }));
        at("pointerdown", 0);
        at("pointermove", 30);
        at("pointermove", 60);
        at("pointerup", 60);
        expect(card("a").style.transform).toBe("translate(60px, 0px)");
        expect(onMove).toHaveBeenCalledWith("a", { x: 60, y: 0 });
        expect(onSelect).not.toHaveBeenCalled();
        expect(commits.mock.calls.length).toBe(before);
    });

    it("leaves a press on a card's own control to the control", () => {
        const onSelect = vi.fn();
        const onClick = vi.fn();
        render(<WorkflowCanvas editable steps={[{ id: "a", title: "A", body: <button type="button" onClick={onClick}>Edit</button> }]} links={[]} onSelect={onSelect} />);
        const button = screen.getByRole("button", { name: "Edit" });
        fireEvent.pointerDown(button, { pointerId: 1, button: 0 });
        fireEvent.pointerUp(button, { pointerId: 1, button: 0 });
        fireEvent.click(button);
        expect(onClick).toHaveBeenCalled();
        expect(onSelect).not.toHaveBeenCalled();
    });

    it("says when there is nothing", () => {
        render(<WorkflowCanvas steps={[]} links={[]} labels={{ empty: "Nothing yet" }} />);
        expect(screen.getByText("Nothing yet")).toBeTruthy();
    });
});
