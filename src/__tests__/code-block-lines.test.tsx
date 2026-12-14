import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CodeBlock } from "../patterns/code-block";

describe("CodeBlock lines", () => {
  it("renders the highlighted rows inside a block-level <code>, so table-row lines stack", () => {
    const { container } = render(<CodeBlock code={"a \\\n  b\nc"} language="bash" />);
    const code = container.querySelector("pre > code");
    expect(code).toHaveClass("block");
    expect(code?.querySelectorAll(":scope > div.table-row")).toHaveLength(3);
  });
});
