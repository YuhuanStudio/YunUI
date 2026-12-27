// The first block of code in a language must not compile its grammar in one task. Counted, not timed: after the
// warm-up the engine finds what it searches with already made, so colouring adds next to nothing to the cache.
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine, defaultJavaScriptRegexConstructor } from "shiki/engine/javascript";
import { describe, expect, it } from "vitest";
import { grammarPatterns, warmPatterns } from "../content/warm-grammar";

describe("warming a grammar", () => {
    it("builds every pattern of the language before the first colouring needs it", async () => {
        const cache = new Map<string, RegExp | Error>();
        const highlighter = await createHighlighterCore({ engine: createJavaScriptRegexEngine({ cache }) });
        const grammar = (await import("shiki/langs/typescript.mjs")).default;
        await highlighter.loadLanguage(grammar);
        await highlighter.loadTheme((await import("shiki/themes/github-light-default.mjs")).default);
        const patterns = grammarPatterns(grammar.at(-1));
        expect(patterns.length).toBeGreaterThan(300);
        await warmPatterns(patterns, cache, (pattern) => defaultJavaScriptRegexConstructor(pattern, { target: "auto" }));
        const made = cache.size;
        highlighter.codeToTokens("export const add = (a: number): string => `${a}`; // c\nclass X { f() {} }", { lang: "typescript", theme: "github-light-default" });
        expect(cache.size - made).toBeLessThanOrEqual(2);
    });
});
