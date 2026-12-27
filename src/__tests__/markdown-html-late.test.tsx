// A block with a tag in it suspends until the HTML parser is here. In tests that decides the outcome: a synchronous
// `render()` is a synchronous `act`, and when something suspends inside one React keeps the later work in an act queue
// nobody empties, so no effect or state update runs again and the code stays uncoloured for good. That is what
// markdown-code-meta did about half the time. Here the parser is held back, so the order is not left to chance.
// A browser has no such queue (markdown-html-late-browser.test.tsx).
import { act, render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MarkdownRenderer } from "../content/markdown-renderer";

vi.mock("rehype-raw", async (original) => {
    await new Promise((done) => setTimeout(done, 150));
    return await original();
});

const source = ['```ts showLineNumbers {2} filename="<img>"', "const first = 1;", "const second = 2;", "```"].join("\n");

describe("a code block drawn before the HTML parser is here", () => {
    it("is coloured when the render is awaited", async () => {
        let container!: HTMLElement;
        await act(async () => {
            container = render(<MarkdownRenderer content={source} />).container;
        });
        await waitFor(() => expect(container.querySelectorAll(".shiki-wrapper .highlighted-line")).toHaveLength(1), { timeout: 8000 });
    });
});
