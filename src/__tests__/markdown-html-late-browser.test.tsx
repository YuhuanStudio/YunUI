// The same order as a browser sees it, without `act`: the block is coloured while it waits for the HTML parser, and
// stays the same block once the parser is here.
import { waitFor } from "@testing-library/react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { MarkdownRenderer } from "../content/markdown-renderer";

const parser = vi.hoisted(() => {
    let arrive!: () => void;
    return { wait: new Promise<void>((done) => (arrive = done)), arrive: () => arrive() };
});
vi.mock("rehype-raw", async (original) => {
    await parser.wait;
    return await original();
});

const source = ['```ts showLineNumbers {2} filename="<img>"', "const first = 1;", "const second = 2;", "```"].join("\n");

it("colours a code block before and after the HTML parser arrives", async () => {
    const environment = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
    const before = environment.IS_REACT_ACT_ENVIRONMENT;
    environment.IS_REACT_ACT_ENVIRONMENT = false;
    const container = document.body.appendChild(document.createElement("div"));
    const root = createRoot(container);
    const coloured = () => expect(container.querySelectorAll(".shiki-wrapper .highlighted-line")).toHaveLength(1);
    try {
        root.render(<MarkdownRenderer content={source} />);
        await waitFor(coloured, { timeout: 8000 });
        const first = container.querySelector(".shiki-wrapper");
        parser.arrive();
        await parser.wait;
        await new Promise((done) => setTimeout(done, 200));
        expect(container.querySelector(".shiki-wrapper")).toBe(first);
        await waitFor(coloured, { timeout: 8000 });
    } finally {
        root.unmount();
        container.remove();
        environment.IS_REACT_ACT_ENVIRONMENT = before;
    }
});
