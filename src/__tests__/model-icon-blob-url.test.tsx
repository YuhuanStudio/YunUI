import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { ModelIcon } from "../ai/model";

// A host that fetches an icon with its own credentials hands ModelIcon a blob: (or data:) URL. It is a
// complete image: it must reach the <img> as given, not behind the CDN / icon base path.
describe("ModelIcon uses blob: and data: URLs as given", () => {
  it.each(["blob:http://127.0.0.1:8100/6f0c", "data:image/webp;base64,AAAA"])("%s", (url) => {
    const { container } = render(<ModelIcon iconUrl={url} developer="x" provider="x" size={28} rounded />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe(url);
  });

  it("still joins a bare file name to the icon base path", () => {
    const { container } = render(<ModelIcon iconUrl="qwen.webp" developer="x" provider="x" size={28} />);
    expect(container.querySelector("img")?.getAttribute("src")).toMatch(/\/models\/qwen\.webp$/);
  });
});
