import { render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// The HTML parser is fetched when an answer has a tag. Until then, and when it cannot be fetched, nothing of the
// answer's HTML may become an element.
describe("an answer with HTML before its parser is here", () => {
  it("shows tags as text, and still runs nothing", async () => {
    vi.resetModules();
    vi.doMock("rehype-raw", () => { throw new Error("offline"); });
    const { MarkdownRenderer } = await import("../content/markdown-renderer");
    const bad = 'a <img src=x onerror="window.hit=1"> <script>window.hit=1</script>\n\n<iframe src="https://e.com"></iframe>\n\n[x](javascript:window.hit=1)';
    const { container } = render(<MarkdownRenderer content={bad} />);
    const check = () => {
      expect(container.querySelector("script, iframe, [onerror]")).toBeNull();
      for (const a of container.querySelectorAll("a")) expect(a.getAttribute("href") ?? "").not.toMatch(/^javascript:/i);
      expect((window as { hit?: number }).hit).toBeUndefined();
    };
    check();
    await waitFor(() => expect(container.textContent).toContain("a"));
    await new Promise((r) => setTimeout(r, 50));
    check();
    vi.doUnmock("rehype-raw");
  });
});
