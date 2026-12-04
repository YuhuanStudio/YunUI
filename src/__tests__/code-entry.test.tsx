import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as code from "../content/code";

describe("code-only entry", () => {
    it("exports CodeBlock and InlineCode", () => {
        expect(typeof code.CodeBlock).toBe("function");
        expect(typeof code.InlineCode).toBe("function");
    });
    it("does not import the markdown, math or diagram stack", () => {
        const source = readFileSync("src/content/code-block.tsx", "utf8");
        for (const heavy of ["react-markdown", "katex", "mermaid", "remark", "rehype"]) expect(source).not.toContain(`from "${heavy}`);
    });
});
