import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "styles/yunui.css"), "utf8");

describe("motion tokens (YunDesign timings)", () => {
    it("generates one family of motion tokens; the legacy names alias them", () => {
        const tokens = readFileSync(resolve(process.cwd(), "styles/tokens.css"), "utf8");
        expect(tokens).toMatch(/--ease-out:\s*cubic-bezier\(0\.16, 1, 0\.3, 1\)/);
        expect(tokens).toMatch(/--ease-standard:\s*cubic-bezier\(0\.2, 0, 0, 1\)/);
        expect(tokens).toMatch(/--ease-in:\s*cubic-bezier\(0\.4, 0, 1, 1\)/);
        for (const [n, v] of [["instant", 80], ["fast", 120], ["base", 200], ["slow", 280]]) expect(tokens).toMatch(new RegExp(`--dur-${n}:\\s*${v}ms`));
        expect(tokens).toMatch(/--enter-offset:\s*6px/);
        expect(tokens).toMatch(/--enter-blur:\s*4px/);
        expect(css).toMatch(/--duration-hover:\s*var\(--dur-fast\)/);
    });
    it("never animates `all`, and every duration in the stylesheet is a token", () => {
        const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
        expect(text).not.toMatch(/transition:\s*all/);
        // Looped ambient animations (skeleton sweep, marquee, caret) carry their own period; the
        // reduced-motion reset and the view-transition group zero durations on purpose.
        const once = text.split("\n").filter((l) => !/infinite|0\.01ms|animation-duration: 0s/.test(l)).join("\n");
        const literal = once.match(/(?:transition|animation)(?:-duration)?:[^;{}]*\b\d*\.?\d+m?s\b/g) ?? [];
        expect(literal).toEqual([]);
    });
    it("provides the motion utilities", () => {
        for (const c of [".motion-enter", ".motion-exit", ".motion-pop", ".motion-collapse", ".motion-press"]) expect(css).toContain(c);
    });
    it("gives buttons hover (+2%) and pressed (+4%) steps", () => {
        expect(css).toMatch(/\.btn:hover:not\(:disabled\):not\(:active\)[^}]*0\.02/);
        expect(css).toMatch(/\.btn:active:not\(:disabled\)[^{}]*\{[^}]*0\.04/);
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
