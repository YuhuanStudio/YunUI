import { act, render } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import rehypeRaw from "rehype-raw";

// the HTML parser, held back until the test lets it in
const parser = vi.hoisted(() => {
  let give: (value: unknown) => void = () => {};
  const promise = new Promise<unknown>((resolve) => { give = resolve; }) as Promise<unknown> & { status?: string; value?: unknown };
  return { promise, give: (value: unknown) => { promise.status = "fulfilled"; promise.value = value; give(value); } };
});
vi.mock("../content/html-engine", () => ({ HTML: /<[A-Za-z!/?]/, loadHtml: () => parser.promise }));

import { MarkdownRenderer } from "../content/markdown-renderer";

test("a block on screen is not built anew when the HTML parser arrives late", async () => {
  const view = render(<MarkdownRenderer content={"Some <b>bold</b> words.\n```js\nconst a = 1;\n```"} />);
  const code = view.container.querySelector(".code-block, pre")!;
  const paragraph = view.container.querySelector(".mb-4")!;
  expect(view.container.querySelector("b")).toBeNull();
  await act(async () => { parser.give(rehypeRaw); await parser.promise; });
  expect(view.container.querySelector("b")).toHaveTextContent("bold");
  expect(view.container.querySelector(".code-block, pre")).toBe(code);
  expect(view.container.querySelector(".mb-4")).toBe(paragraph);
});
