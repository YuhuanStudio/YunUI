import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "styles/yunui.css"), "utf8");

describe("motion tokens (YunDesign timings)", () => {
    it("defines hover 120 ms, press 150 ms, expand 180 ms and an ease-out curve", () => {
        expect(css).toMatch(/--duration-hover:\s*120ms/);
        expect(css).toMatch(/--duration-press:\s*150ms/);
        expect(css).toMatch(/--duration-expand:\s*180ms/);
        expect(css).toMatch(/--ease-out:\s*cubic-bezier/);
    });
    it("gives buttons hover (+2%) and pressed (+4%) steps", () => {
        expect(css).toMatch(/\.btn:hover:not\(:disabled\):not\(:active\)[^}]*0\.02/);
        expect(css).toMatch(/\.btn:active:not\(:disabled\)\s*\{[^}]*0\.04/);
    });
    it("animates collapsible height and turns the mount fade off for reduced motion", () => {
        expect(css).toContain("@keyframes yunui-collapse-down");
        expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.yunui-fade-in/);
    });
});

describe("touch targets", () => {
    it("grow the hit area on phones with an invisible ::after, vertically, without moving anything", () => {
        expect(css).toMatch(/@media \(pointer: coarse\), \(max-width: 639px\)/);
        expect(css).toMatch(/\)::after \{\s*content: "";\s*position: absolute;\s*inset: -8px 0;/);
        expect(css).toMatch(/inset: -14px -6px;/);
    });
});

describe("hover on touch", () => {
    it("every plain-CSS :hover rule sits inside @media (hover: hover), so a tap leaves no sticky hover", () => {
        const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
        const stack: boolean[] = [];
        const unguarded: string[] = [];
        let prelude = "";
        for (const ch of text) {
            if (ch === "{") {
                const guarded = stack.some(Boolean) || /@media[^{]*\(hover:\s*hover\)/.test(prelude);
                if (!prelude.trim().startsWith("@") && /:hover/.test(prelude) && !guarded) unguarded.push(prelude.trim().slice(0, 80));
                stack.push(/@media[^{]*\(hover:\s*hover\)/.test(prelude));
                prelude = "";
            } else if (ch === "}") {
                stack.pop();
                prelude = "";
            } else if (ch === ";") {
                prelude = "";
            } else prelude += ch;
        }
        expect(unguarded).toEqual([]);
    });
});
