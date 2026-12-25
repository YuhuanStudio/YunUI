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

  it("keeps every element when the host passes its functions inline", () => {
    const content = "See [one](/a) here.\n\n```ts\nconst a = 1;\n```\n\n![x](/x.png)";
    const page = (word: string) => (
      <MarkdownRenderer content={content} onCodeEdit={() => {}} urlTransform={(url) => url} diagramSize={() => undefined} renderLink={({ href }) => <b>{href + word}</b>} />
    );
    const { container, rerender } = render(page("1"));
    const kept = () => [container.querySelector(".leading-relaxed > div"), container.querySelector("pre"), container.querySelector("img")];
    const before = kept();
    expect(before).not.toContain(null);
    rerender(page("2"));
    expect(kept()).toEqual(before);
    kept().forEach((node, i) => expect(node).toBe(before[i]));
    // and a function that answers differently is still heard
    expect(container.querySelector("b")).toHaveTextContent("/a2");
  });

  it("parses again when the host rewrites a URL to something else, and only then", () => {
    const page = (host: string) => <MarkdownRenderer content="![x](/x.png)" urlTransform={(url) => host + url} />;
    const { container, rerender } = render(page("https://a.com"));
    rerender(page("https://b.com"));
    expect(container.querySelector("img")).toHaveAttribute("src", "https://b.com/x.png");
  });

  it.each([
    ["a bracket and a tag inside code", "First.\n\n```js\nconst r = /[^a]/;\n<div>\n```\n\nLast", " one."],
    ["an HTML block that is closed", "First.\n\n<details><summary>S</summary>\n\nin\n\n</details>\n\nLast", " one."],
    ["a second heading of the same name", "First.\n\n## Example\n\na\n\n## Example\n\nLast", " one."],
    ["a list of sources at the end", "First.\n\nSee [1].\n\nLast", "\n\n[1]: https://a.com"],
  ])("does not rebuild the answer for %s", (_, start, more) => {
    const { container, rerender } = render(<MarkdownRenderer streaming content={start} />);
    const first = container.querySelector(".leading-relaxed > div")!;
    const word = first.firstChild;
    rerender(<MarkdownRenderer streaming content={start + more} />);
    expect(container.querySelector(".leading-relaxed > div")).toBe(first);
    expect(first.firstChild).toBe(word);
  });

  it("shows a diagram as code until its fence is closed", () => {
    const { container, rerender } = render(<MarkdownRenderer streaming content={"a\n\n```mermaid\ngraph TD; A-->"} />);
    expect(container.querySelector("pre")).toHaveTextContent("graph TD; A-->");
    rerender(<MarkdownRenderer streaming content={"a\n\n```mermaid\ngraph TD; A-->B\n```\n\nb"} />);
    expect(container.querySelector("pre code")).toBeNull();
  });

  it("numbers repeated anchors as one parse would", () => {
    const root = html("## Example\n\na\n\n## Example\n\nb\n\n## Example");
    expect([...root.querySelectorAll("h2")].map((h) => h.id.replace(/^user-content-/, ""))).toEqual(["example", "example-1", "example-2"]);
  });
});
