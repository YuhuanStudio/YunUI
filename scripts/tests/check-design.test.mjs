// The guards against second copies: each one is broken by a file made for it, and its home is left alone.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../check-design.mjs", import.meta.url));

/** The script's report on a tree holding only these files. */
function check(files) {
    const root = mkdtempSync(join(tmpdir(), "design-"));
    mkdirSync(join(root, "src"));
    for (const [path, text] of Object.entries(files)) {
        mkdirSync(dirname(join(root, path)), { recursive: true });
        writeFileSync(join(root, path), text);
    }
    const { status, stdout } = spawnSync(process.execPath, [script, "--all"], { cwd: root, encoding: "utf8" });
    rmSync(root, { recursive: true, force: true });
    return { status, stdout };
}

const BROKEN = [
    ["spinner drawn by hand", "src/x.tsx", 'export const X = () => <Loader2 className="animate-spin" />;', "src/primitives/spinner.tsx"],
    ["copying by hand", "src/x.ts", "export const copy = (t) => navigator.clipboard.writeText(t);", "src/lib/clipboard.ts"],
    ["bar drawn by hand", "src/x.tsx", 'export const X = () => <div className="h-1 overflow-hidden rounded-full" />;', "src/primitives/progress.tsx"],
    ["formatter written again", "src/x.ts", "function formatTokenCount(n) { return `${n}`; }", "src/lib/format.ts"],
    ["layout effect helper written again", "src/x.ts", 'const use = typeof window === "undefined" ? useEffect : useLayoutEffect;', "src/lib/motion-env.ts"],
    ["layout effect helper written again", "src/x.tsx", "const use = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;", "src/lib/motion-env.ts"],
    ["menu with keys of its own", "src/x.tsx", 'export const X = () => <div role="menu" onKeyDown={move} />;', null],
    ["button without a shared focus or part", "src/x.tsx", 'export const X = () => <button type="button" className="h-6">x</button>;', null],
];

for (const [rule, path, text, home] of BROKEN) {
    test(`check-design fails on: ${rule}`, () => {
        const { status, stdout } = check({ [path]: text });
        assert.equal(status, 1, stdout);
        assert.match(stdout, new RegExp(rule));
        if (home) assert.equal(check({ [home]: text }).status, 0, `${home} is where it is written`);
        assert.equal(check({ [path]: `// design-ok: a reason\n${text}` }).status, rule.startsWith("menu") ? 1 : 0);
    });
}

test("check-design lets the shared menus and tab triggers be", () => {
    assert.equal(check({
        "src/a.tsx": 'const m = useMenu();\nexport const A = () => <div role="menu" />;',
        "src/b.tsx": 'export const B = () => <button type="button" className={tabsTriggerClass(segment)}>b</button>;',
    }).status, 0);
});

const LINE = "line across a surface";
const TILE = "tile behind an icon";

for (const [rule, text] of [
    [LINE, 'const a = <div className="border-t border-hairline pt-2" />;'],
    [LINE, 'const a = <div className="border-b" />;'],
    [LINE, 'const a = <ul className="divide-y divide-hairline" />;'],
    [LINE, 'const a = <thead className="[&_tr]:border-b [&_tr]:border-border" />;'],
    [LINE, "const a = <Separator />;"],
    ["line drawn as a bar", 'const a = <div className="my-1 h-px bg-hairline" />;'],
    [TILE, "const a = <IconTile size={32}><Bot /></IconTile>;"],
    [TILE, 'const a = <span className="flex size-7 items-center justify-center rounded-lg bg-tile">{icon}</span>;'],
    [TILE, 'const a = <span className="bg-error-soft grid h-10 w-10 place-items-center rounded-xl">{icon}</span>;'],
]) {
    test(`check-design fails on: ${rule} (${text.slice(10, 60)})`, () => {
        for (const path of ["src/x.tsx", "site/components/x.tsx"]) {
            const { status, stdout } = check({ "src/keep.ts": "", [path]: text });
            assert.equal(status, 1, stdout);
            assert.match(stdout, new RegExp(rule));
            assert.equal(check({ "src/keep.ts": "", [path]: `// design-ok: a reason\n${text}` }).status, 0);
        }
    });
}

test("check-design leaves side rules, spinner arcs, round grounds and the parts themselves alone", () => {
    const { status, stdout } = check({
        "src/a.tsx": 'const a = <div className="border-l border-border border-t-transparent divide-x h-px w-4 bg-foreground" />;',
        "src/b.tsx": 'const b = <span className="flex size-7 items-center justify-center rounded-full bg-tile">YH</span>;',
        "src/c.tsx": 'const c = <button type="button" className="focus-ring flex size-8 items-center justify-center rounded-full hover:bg-hover" />;',
        "src/primitives/separator.tsx": 'const d = <div className="h-px w-full bg-border" />;',
    });
    assert.equal(status, 0, stdout);
});

test("check-design looks for lines in the artwork files too", () => {
    const { status, stdout } = check({ "src/patterns/oauth-buttons.tsx": 'const a = <div className="h-px flex-1 bg-border" />;' });
    assert.equal(status, 1, stdout);
    assert.match(stdout, /line drawn as a bar/);
});
