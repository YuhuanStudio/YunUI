#!/usr/bin/env node
// Keeps the design rules (research/design-iteration/RULES.md) true: fails when a component spells a colour, size or
// button its own way. `node scripts/check-design.mjs [--all]`. A line that must differ says why: `design-ok: reason`.
import { existsSync, readdirSync, readFileSync } from "node:fs";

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
    // One copy of each (research/design-iteration/REUSE.md): the part to use instead is named.
    ["spinner drawn by hand (SpinnerGlyph, Spinner)", /\bLoader2\b/],
    ["copying by hand (useCopy, copyToClipboard)", /navigator\.clipboard|\bsetCopied\b/],
    ["bar drawn by hand (Progress)", /(?<![\w-])h-(?:0\.5|1|1\.5)(?![\w.])(?=[^"`']*overflow-hidden)(?=[^"`']*rounded-full)/],
    ["formatter written again (lib/format, lib/code-block)", /function (?:formatTokenCount|formatCostUsd|formatTokensShort|escapeHtml)\b|const (?:formatTokenCount|formatCostUsd|formatTokensShort|escapeHtml) =/],
    ["layout effect helper written again (lib/motion-env)", /\? (?:React\.)?use(?:Layout)?Effect : (?:React\.)?use(?:Layout)?Effect/],
    ["control that is not a capsule", /(?<![\w-])(?:h-(?:6|7|8|9|11)|size-(?:6|7|8|9)) (?:[^"`']* )?rounded-(?:md|lg|xl)\b(?=[^"`']*(?:focus-ring|hover:bg-))/],
];
// A surface is one piece and an icon stands bare (RULES.md, Scale and Composition). These two hold for the site's own
// chrome and demos too, which is why they are apart. A line that stays is inset and says why: `design-ok: reason`.
const SURFACE_RULES = [
    ["line across a surface (space; a fade under a fixed head; rows of figures: an inset rule with design-ok)",
        /(?<![\w-])(?:border-[tby](?:-(?:hairline|border|edge|\d|\[[^\]]*\]))?|divide-y)(?![\w-])|<Separator\b|<hr\b|\bborder(?:Top|Bottom)\b\s*:/],
    ["line drawn as a bar (space, not a 1px block)",
        /^(?=.*(?<![\w-])h-(?:px|\[1px\])(?![\w.-]))(?=.*(?<![\w-])bg-(?:border|hairline|edge)(?![\w-]))/],
    ["tile behind an icon (an icon stands bare; only a picture has a ground)",
        /<IconTile\b|^(?=.*(?:justify-center|place-items-center))(?=.*(?<![\w-])(?:size|w)-(?:[5-9]|1\d)(?![\w./]))(?=.*(?<![\w-])rounded-(?:md|lg|xl|2xl|3xl)(?![\w-]))(?=.*(?<![\w:-])bg-(?:tile|muted(?:-soft)?|hover|selected|[a-z]+-soft)(?![\w-]))/],
];
// The divider, the tile and the brand mark that are themselves these things.
const SURFACE_HOME = /primitives\/(?:separator|icon-tile)\.tsx$|patterns\/brand-icons\.tsx$/;
const BUTTON_OK = /focus-ring|focusRing|FOCUS|focusCls|miniButton|chipClass|rowClass|sourceChip|\{\.\.\.shared\}|disclosureClass|dropdown-item|nav-item|nav-tab|tabsTriggerClass|field|btn\b|classes|motion\b|navButton|className=\{(?:cls|row|rowClass|trigger\w*)\}/;
// Drawings with colours of their own: brand marks, provider artwork, content rendered on a photograph.
const SKIP = /__tests__|_deferred|brand-icons|provider-icons|oauth-buttons|capability-colors|icon-slugs|mermaid-diagram/;

// The one place each of these is written.
const HOME = {
    "spinner drawn by hand (SpinnerGlyph, Spinner)": /primitives\/spinner\.tsx$/,
    "bar drawn by hand (Progress)": /primitives\/progress\.tsx$/,
    "copying by hand (useCopy, copyToClipboard)": /lib\/(?:clipboard|use-copy)\.ts$/,
    "formatter written again (lib/format, lib/code-block)": /lib\/(?:format|code-block)\.ts$/,
    "layout effect helper written again (lib/motion-env)": /lib\/motion-env\.ts$/,
};

const files = readdirSync("src", { recursive: true }).map(String).filter((f) => /\.tsx?$/.test(f) && !SKIP.test(f)).sort();
const found = [];
const bare = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/^[ \t]*\/\/.*$/gm, "");
const siteFiles = ["site/app", "site/components"].filter((dir) => existsSync(dir)).flatMap((dir) =>
    readdirSync(dir, { recursive: true }).map(String).filter((f) => /\.tsx?$/.test(f)).map((f) => `${dir}/${f}`)).sort();
// Artwork may keep its own colours, but not draw lines or tiles of its own.
const drawn = readdirSync("src", { recursive: true }).map(String).filter((f) => /\.tsx?$/.test(f) && !/__tests__|_deferred/.test(f)).sort();
for (const path of [...drawn.map((f) => `src/${f}`), ...siteFiles]) {
    if (SURFACE_HOME.test(path)) continue;
    const text = readFileSync(path, "utf8");
    const raw = text.split("\n");
    bare(text).split("\n").forEach((line, i) => {
        if (/design-ok:/.test(raw[i]) || /design-ok:/.test(raw[i - 1] ?? "")) return;
        for (const [name, pattern] of SURFACE_RULES) if (pattern.test(line)) found.push([name, `${path}:${i + 1}`, line.trim().slice(0, 110)]);
    });
}
for (const file of files) {
    const text = readFileSync(`src/${file}`, "utf8");
    const code = bare(text);
    const raw = text.split("\n");
    code.split("\n").forEach((line, i) => {
        if (/design-ok:/.test(raw[i]) || /design-ok:/.test(raw[i - 1] ?? "")) return;
        for (const [name, pattern] of RULES) if (pattern.test(line) && !HOME[name]?.test(file)) found.push([name, `src/${file}:${i + 1}`, line.trim().slice(0, 110)]);
    });
    // A menu moves its focus with the arrows: `useMenu` for the light ones, `DropdownMenu` for the rest.
    if (/<\w[^<>]*\srole="menu"/.test(code) && !/useMenu\(|DropdownMenu|design-ok: menu/.test(text)) found.push(["menu with keys of its own (useMenu, DropdownMenu)", `src/${file}`, ""]);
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
