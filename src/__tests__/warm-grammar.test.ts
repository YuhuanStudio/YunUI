// The first block of code in a language must not compile its grammar in one task, nor compile what it does not use.
// Counted, not timed.
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine, defaultJavaScriptRegexConstructor } from "shiki/engine/javascript";
import { describe, expect, it, vi } from "vitest";
import { yieldingEngine } from "../content/warm-grammar";

const CODE = {
    tsx: 'import * as React from "react";\nexport function A({ a = 1, ...p }: { a?: number }) {\n  const [x, setX] = React.useState<string[]>([]); // hi\n  return <div className="x" onClick={() => setX([...x, `${a}`])}>{x.map((y) => <b key={y}>{y}</b>)}</div>;\n}',
    bash: 'for i in 1 2; do echo "$i ${HOME}" | grep -v x; done # end\ncat <<EOF\nhi $USER\nEOF',
    python: 'class A(B):\n    """doc"""\n    async def f(self, a: int = 1) -> str:\n        return f"{a:>3}" # hi',
    markdown: '# Title\n\n- **a** `b`\n\n```tsx\nconst a = <b>1</b>;\n```\n',
};
const themes = { light: "github-light-default", dark: "github-dark-default" };
const construct = (pattern: string) => defaultJavaScriptRegexConstructor(pattern, { target: "auto" });
const loaded = async (engine: ReturnType<typeof createJavaScriptRegexEngine>) => createHighlighterCore({
    engine,
    langs: [import("shiki/langs/tsx.mjs"), import("shiki/langs/bash.mjs"), import("shiki/langs/python.mjs"), import("shiki/langs/markdown.mjs")],
    themes: [import("shiki/themes/github-light-default.mjs"), import("shiki/themes/github-dark-default.mjs")],
});

describe("colouring in turns", () => {
    it("writes what Shiki writes, for every language and again the second time", async () => {
        const plain = await loaded(createJavaScriptRegexEngine());
        const cache = new Map<string, RegExp | Error>();
        const { engine, run } = yieldingEngine(createJavaScriptRegexEngine({ cache }), cache, construct);
        const ours = await loaded(engine);
        for (let round = 0; round < 2; round++) {
            for (const [lang, code] of Object.entries(CODE)) {
                expect(await run(() => ours.codeToHtml(code, { lang, themes })), lang).toBe(plain.codeToHtml(code, { lang, themes }));
            }
        }
    });

    it("compiles only what the code uses, before the run that uses it", async () => {
        const used = new Map<string, RegExp | Error>();
        (await loaded(createJavaScriptRegexEngine({ cache: used }))).codeToHtml(CODE.tsx, { lang: "tsx", themes });
        const cache = new Map<string, RegExp | Error>();
        const { engine, run } = yieldingEngine(createJavaScriptRegexEngine({ cache }), cache, construct);
        const ours = await loaded(engine);
        let before = 0;
        await run(() => { before = cache.size; return ours.codeToHtml(CODE.tsx, { lang: "tsx", themes }); });
        expect([...cache.keys()].sort()).toEqual([...used.keys()].sort());
        // the run that came through found everything there
        expect(before).toBe(cache.size);
    });

    it("takes blocks in turn, and one that fails does not hold up the next", async () => {
        const { run } = yieldingEngine({ createScanner: vi.fn() }, new Map(), construct);
        const order: string[] = [];
        const first = run(() => { order.push("first"); throw new Error("no"); });
        const second = run(() => order.push("second"));
        await expect(first).rejects.toThrow("no");
        await second;
        expect(order).toEqual(["first", "second"]);
    });

    it("leaves a rule that cannot be built to the engine", async () => {
        const createScanner = vi.fn((patterns: string[]) => patterns.length);
        const { engine, run } = yieldingEngine({ createScanner: createScanner as (patterns: never) => number }, new Map(), () => { throw new Error("bad"); });
        expect(await run(() => engine.createScanner(["("] as never))).toBe(1);
        expect(createScanner).toHaveBeenCalledTimes(1);
    });
});
