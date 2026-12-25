import { act, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";

const fresh = async () => {
  vi.resetModules();
  return { ...(await import("../content/markdown-renderer")), ...(await import("../content/math-engine")) };
};

test("the source stands where a formula will be until KaTeX is here", async () => {
  const { MarkdownRenderer } = await fresh();
  expect(renderToString(<MarkdownRenderer content="Sum $a+b$." />)).toContain(">a+b</code>");
  const view = await act(async () => render(<MarkdownRenderer content="Sum $a+b$." />));
  await vi.waitFor(() => expect(view.container.querySelector(".katex")).not.toBeNull());
});

test("once loaded, server output holds the formula in one pass", async () => {
  const { MarkdownRenderer, loadMath } = await fresh();
  await loadMath();
  const html = renderToString(<MarkdownRenderer content={"$$\na+b\n$$"} />);
  expect(html).toContain("katex-display");
});
