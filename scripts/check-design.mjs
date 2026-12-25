#!/usr/bin/env node
// Keeps the design rules (research/design-iteration/RULES.md) true: fails when a component spells a colour, size or
// button its own way. `node scripts/check-design.mjs [--all]`. A line that must differ says why: `design-ok: reason`.
import { readdirSync, readFileSync } from "node:fs";

const RULES = [
    ["ink by its old name", /(?<![\w-])text-(?:\(--text-|\[var\(--text-|(?:popover|card|secondary)-foreground)/],
    ["surface by its old name", /(?<![\w-])bg-(?:\(--bg-(?!window)|\[var\(--bg-|secondary(?![\w-])|(?:muted|card)\/\d)/],
    ["line by its old name", /(?<![\w-])(?:border|divide)-(?:\(--border-|\[var\(--border-|border\/\d)/],
    ["ink dimmed by opacity", /(?<![\w-])text-(?:foreground|muted-foreground)\/\d/],
    ["raw colour", /(?<![\w-])(?:bg|text|border|ring|from|to|via)-(?:gray|zinc|slate|neutral|stone)-\d|(?:rgba?\(\s*\d|#[0-9a-fA-F]{6}\b)/],
    ["hand-written focus ring", /focus(?:-visible|-within)?:ring-/],
    ["type off the scale", /(?<![\w-])text-\[[\d.]+(?:px|rem)\]/],
    ["corner off the scale", /(?<![\w-])rounded(?:-[trbl]{1,2})?-\[(?!inherit|1px|1\.5px|2px)/],
    ["blur", /backdrop-blur/],
    ["capitals with tracking", /(?<![\w-])uppercase tracking-/],
    ["control that is not a capsule", /(?<![\w-])(?:h-(?:6|7|8|9|11)|size-(?:6|7|8|9)) (?:[^"`']* )?rounded-(?:md|lg|xl)\b(?=[^"`']*(?:focus-ring|hover:bg-))/],
];
const BUTTON_OK = /focus-ring|focusRing|FOCUS|focusCls|miniButton|chipClass|rowClass|sourceChip|\{\.\.\.shared\}|disclosureClass|dropdown-item|nav-item|nav-tab|field|btn\b|classes|motion\b|navButton|className=\{(?:cls|row|rowClass|trigger\w*)\}/;
// Drawings with colours of their own: brand marks, provider artwork, content rendered on a photograph.
const SKIP = /__tests__|_deferred|brand-icons|provider-icons|oauth-buttons|capability-colors|icon-slugs|mermaid-diagram|membership-card/;

const files = readdirSync("src", { recursive: true }).map(String).filter((f) => f.endsWith(".tsx") && !SKIP.test(f)).sort();
const found = [];
for (const file of files) {
    const text = readFileSync(`src/${file}`, "utf8");
    const code = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/^[ \t]*\/\/.*$/gm, "");
    const raw = text.split("\n");
    code.split("\n").forEach((line, i) => {
        if (/design-ok:/.test(raw[i]) || /design-ok:/.test(raw[i - 1] ?? "")) return;
        for (const [name, pattern] of RULES) if (pattern.test(line)) found.push([name, `src/${file}:${i + 1}`, line.trim().slice(0, 110)]);
    });
    for (const m of code.matchAll(/<button\b(?:[^>"'`{]|"[^"]*"|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*>/g)) {
        const line = code.slice(0, m.index).split("\n").length;
        if (/design-ok:/.test(raw[line - 2] ?? "")) continue;
        if (!/type=/.test(m[0])) found.push(["button without type", `src/${file}:${line}`, ""]);
        if (!BUTTON_OK.test(m[0])) found.push(["button without a shared focus or part", `src/${file}:${line}`, ""]);
    }
}
const by = Map.groupBy(found, ([name]) => name);
for (const [name, list] of by) {
    console.log(`${name}: ${list.length}`);
    for (const [, where, line] of process.argv.includes("--all") ? list : list.slice(0, 5)) console.log(`  ${where}  ${line}`);
}
console.log(found.length ? `\n${found.length} places off the design rules.` : "Design rules hold.");
process.exitCode = found.length ? 1 : 0;
