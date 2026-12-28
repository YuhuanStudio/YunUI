// Which props of a component Swift has, which it does by hand, and which it leaves out. A prop that nobody has said anything
// about is an error: that is how a prop added to YunUI is noticed here.
import { createRequire } from "node:module";
import path from "node:path";
import { coverage, partOf } from "./coverage.mjs";

const root = path.join(import.meta.dirname, "..");

/** The props a component declares itself (not what every HTML element takes), and the words each may be. */
export function declared(sources) {
    const ts = createRequire(path.join(root, "package.json"))("typescript"), files = [...new Set(Object.values(sources).map(([f]) => path.join(root, "src", f)))];
    const program = ts.createProgram(files, { jsx: ts.JsxEmit.ReactJSX, skipLibCheck: true, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022, strict: true });
    const checker = program.getTypeChecker(), out = {};
    for (const [name, [file, exported]] of Object.entries(sources)) {
        const symbol = checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(path.join(root, "src", file)))).find((s) => s.name === exported);
        if (!symbol) throw new Error(`${file} has no ${exported}`);
        const type = checker.getTypeOfSymbol(symbol), inner = type.getProperty("type"), call = type.getCallSignatures()[0] ?? checker.getTypeOfSymbol(inner).getCallSignatures()[0];
        const props = checker.getTypeOfSymbol(call.getParameters()[0]).getApparentProperties();
        const values = (p) => { const t = checker.getNonNullableType(checker.getTypeOfSymbol(p)); return t.isUnion() && t.types.every((x) => x.isStringLiteral()) ? t.types.map((x) => x.value) : null; };
        out[name] = Object.fromEntries(props.filter((p) => p.declarations?.some((d) => d.getSourceFile().fileName.startsWith(path.join(root, "src")))).filter((p) => p.name !== "className").sort((a, b) => a.name.localeCompare(b.name)).map((p) => [p.name, values(p)]));
    }
    return out;
}

/** What is said in `coverage.mjs` against what YunUI has. Returns what is wrong, and the table for COVERAGE.md. */
export function covered(components) {
    const has = declared(Object.fromEntries(Object.entries(coverage).map(([k, c]) => [k, c.from]))), wrong = [], rows = [];
    for (const k of Object.keys(components)) if (!coverage[k] && !partOf[k]) wrong.push(`${k}: not in coverage.mjs`);
    for (const [k, c] of Object.entries(coverage)) {
        const said = [...c.has, ...(c.hand ?? []), ...(c.later ?? []), ...Object.keys(c.web ?? {})], real = Object.keys(has[k]);
        for (const p of real) if (!said.includes(p)) wrong.push(`${k}: YunUI has the prop "${p}"; say in coverage.mjs what Swift does about it`);
        for (const p of said) if (!real.includes(p)) wrong.push(`${k}: "${p}" is no prop of YunUI's`);
        // the words of a prop are the values of an axis of the same name
        for (const [p, values] of Object.entries(has[k])) for (const v of values ?? []) { const drawn = Object.values(components[k]?.axes ?? {}).flat(); if (c.has.includes(p) && !drawn.includes(v) && !c.values?.[p]?.[v]) wrong.push(`${k}: ${p}="${v}" is not drawn; add it to specs.tsx, or say in coverage.mjs what stands for it`); }
        const list = (x) => (x?.length ? x.map((p) => `\`${p}\``).join(", ") : "—");
        rows.push(`| ${k} | ${c.used ? `\`${c.used}\`` : "—"} | ${list(c.has)} | ${list(c.hand)} | ${list(c.later)} |`);
    }
    return { wrong, text: `<!-- Written by index.mjs from coverage.mjs. -->\n# What Swift has of YunUI\n\nIn use: the public view that draws with the generated look. Where there is none, the look is ready and compared with the web's, and waits for its view.\n\n| Component | In use | Has | By hand | Not yet |\n| --- | --- | --- | --- | --- |\n${rows.join("\n")}\n` };
}
