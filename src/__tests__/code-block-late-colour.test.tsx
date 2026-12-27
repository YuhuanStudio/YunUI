import { act, render, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { CodeBlock } from "../content/code-block";

// the highlighter, answering only when the test says so
const asked = vi.hoisted(() => [] as { code: string; answer: () => void }[]);
vi.mock("shiki/engine/javascript", () => ({ createJavaScriptRegexEngine: () => ({}), defaultJavaScriptRegexConstructor: () => /x/ }));
vi.mock("shiki/core", () => ({
  createHighlighterCore: async () => ({
    getLoadedLanguages: () => [],
    getLoadedThemes: () => ["github-light-default", "github-dark-default"],
    codeToHtml: (code: string) => new Promise<string>((done) => asked.push({ code, answer: () => done(`<pre class="shiki"><code><span class="line">${code.replace(/</g, "&lt;")}</span></code></pre>`) })),
  }),
}));

test("colour that arrives for an older, shorter text takes none of the newer text off the screen", async () => {
  const view = render(<CodeBlock language="plaintext">{"const total ="}</CodeBlock>);
  await waitFor(() => expect(asked).toHaveLength(1));
  const full = "const total = a < b && c;\nreturn total;";
  view.rerender(<CodeBlock language="plaintext">{full}</CodeBlock>);
  await act(async () => { asked[0]!.answer(); });
  await waitFor(() => expect(view.container.querySelector(".shiki-wrapper")).not.toBeNull());
  expect(view.container.querySelector("pre code")!.textContent).toBe(full);
  // each line in a span of its own: a highlighted block collapses the line breaks between them
  expect([...view.container.querySelectorAll("pre code > .line")].map((line) => line.textContent)).toEqual(["const total = a < b && c;", "return total;"]);
});
