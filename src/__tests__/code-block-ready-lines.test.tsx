import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CodeBlock as ContentCodeBlock } from "../content/code-block";
import { CodeBlock as PatternCodeBlock, type CodeLine } from "../patterns/code-block";

const writeText = vi.fn().mockResolvedValue(undefined);
Object.assign(navigator, { clipboard: { writeText } });

const lines: CodeLine[] = [
    { key: "a", content: <span>const a = 1;</span>, kind: "remove", oldNumber: 7, number: null },
    { key: "b", content: <span>const a = 2;</span>, kind: "add", oldNumber: null, number: 7 },
];

describe.each([
    ["patterns", (p: { lines: CodeLine[]; code?: string }) => <PatternCodeBlock lines={p.lines} code={p.code} showLineNumbers />],
    ["content", (p: { lines: CodeLine[]; code?: string }) => <ContentCodeBlock lines={p.lines} showLineNumbers>{p.code}</ContentCodeBlock>],
])("%s CodeBlock with ready lines", (_, block) => {
    it("keeps a finished line's node across an append", () => {
        const { container, rerender } = render(block({ lines }));
        const first = container.querySelector("[data-line-content] span")!;
        rerender(block({ lines: [...lines, ...Array.from({ length: 30 }, (_, i) => ({ key: i, content: `line ${i}` }))] }));
        expect(container.querySelector("[data-line-content] span")).toBe(first);
        expect(container.querySelectorAll("[data-line-content]")).toHaveLength(32);
    });

    it("marks the diff for eyes and ears, and copies the text alone", async () => {
        const { container } = render(block({ lines }));
        expect(screen.getByText("Removed:")).toBeTruthy();
        expect(screen.getByText("Added:")).toBeTruthy();
        expect(container.querySelector('[data-line-kind="add"]')!.textContent).toBe("7+Added: const a = 2;");
        fireEvent.click(screen.getByRole("button", { name: "Copy full code" }));
        await waitFor(() => expect(writeText).toHaveBeenLastCalledWith("const a = 1;\nconst a = 2;"));
    });

    it("copies the code string when given", async () => {
        render(block({ lines, code: "raw" }));
        fireEvent.click(screen.getByRole("button", { name: "Copy full code" }));
        await waitFor(() => expect(writeText).toHaveBeenLastCalledWith("raw"));
    });
});
