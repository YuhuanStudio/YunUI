import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MarkdownRenderer } from "../content/markdown-renderer";

const html = (content: string) => render(<MarkdownRenderer content={content} />).container.firstElementChild!;

describe("MarkdownRenderer blocks", () => {
  it("keeps a finished block's elements while later text streams in", () => {
    const { container, rerender } = render(<MarkdownRenderer streaming content={"First paragraph.\n\nSecond"} />);
    const first = container.querySelector(".leading-relaxed > div")!;
    const before = first.firstChild;
    rerender(<MarkdownRenderer streaming content={"First paragraph.\n\nSecond paragraph grows."} />);
    expect(container.querySelector(".leading-relaxed > div")).toBe(first);
    expect(first.firstChild).toBe(before);
    expect(container).toHaveTextContent("Second paragraph grows.");
  });

  it("does not cut a loose list, a fence or display math with blank lines in them", () => {
    const root = html("1. one\n\n2. two\n\n   more\n\n3. three\n\n```\na\n\nb\n```\n\n$$\nx\n\ny\n$$");
    expect(root.querySelectorAll("ol")).toHaveLength(1);
    expect(root.querySelectorAll("ol > li")).toHaveLength(3);
    expect(root.querySelectorAll("pre")).toHaveLength(1);
  });

  it("resolves references, footnotes and repeated headings across blocks", () => {
    const linked = html("See [the guide][g].\n\nMore.\n\n[g]: https://example.com");
    expect(linked.querySelector("a")).toHaveAttribute("href", "https://example.com");
    const headed = html("## Notes\n\ntext\n\n## Notes");
    expect(new Set([...headed.querySelectorAll("h2")].map((h) => h.id)).size).toBe(2);
  });

  it("draws a task item as one line of text beside its box", () => {
    const root = html("- [x] Ship **now** please");
    const item = root.querySelector("li")!;
    expect(item.className).not.toMatch(/\bflex\b/);
    expect(item.querySelector("input[type=checkbox]")).toBeChecked();
  });
});
