#!/usr/bin/env node
// Guards what YunUI costs a host, without timing anything: gzipped weight of each entry and the main components,
// selectors every element of the page has to try, `transition: all`, and endless animations without a reason.
// `node scripts/check-perf.mjs` after a build. `--print` lists today's weights and selectors.
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const repo = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(`${repo}package.json`);
const esbuild = createRequire(require.resolve("tsup"))("esbuild");
const postcss = createRequire(createRequire(`${repo}site/package.json`).resolve("@tailwindcss/postcss"))("postcss");
const print = process.argv.includes("--print");
const failures = [];

/* ---------- weight: KB gzipped, imported alone, React and Next outside ---------- */
// About 5% over what it weighed when set. Raise one only with the reason in the commit.
// DataTable has a line of its own (23.3 KB alone; its body is not fetched late, since whoever renders a table shows it,
// and only its two menus are). `patterns:*`, an import of everything that no host makes, went 122 to 130.5 by the
// 8.5 KB DataTable adds to it.
// ChatComposer went 70.5 to 71.5: a tool's description, the host's own rows in the "+" menu, the send tooltip's hook.
// Node's zlib differs by version: CI's Node 22 weighs about 0.4% more than Node 26. Leave more room than that.
// `ai:*` 158 to 162 with AgentAvatarGroup and room for zlib.
// DataTable 24.5 to 26 and ChatComposer to 73.5: Spinner reads the host's words, so the adapter module comes with a lone
// import. A host with a YunUIProvider has it already.
// `adapters:*` went 2 to 2.3 with the app's own less-motion switch.
// The gap work: Input carries prefix, unit, suffix and clear; Picker typed tags; ChatComposer the queue, long paste and
// quote. The other `*` lines grew by the new components in them, each of which a host only pays for when it imports it.
// `ai:*` 162 to 171 with ArtifactPanel (and its thread of versions) and CommandOutput (and its ANSI reader): each is
// paid only by a host that imports it, the sheet and the review of changes are fetched late, and AgentChat did not move.
// `index:*` 172 to 176 with Tree and ContextMenu, `patterns:*` 136 to 141 with SplitPanes and the handle: each is paid only by a
// host that imports it. DataTable 26 to 27: a right press on a row must be answered at once (1 KB); its panel comes late.
// `patterns:Sidebar` 14.5 to 16 with folders (the fold, the rail flyout fetched late); `index:*` 176 to 178 with HoverCard,
// steps across and folding NavItem rows.
// 2026-12-27: `Tooltip` that waits until it is wanted, menus and cells that are not redrawn, grammars compiled in slices:
// about 0.3 KB each in what holds a table or a chat (DataTable 27, `index:*` 183).
// A long thread keeps its far rows as words and draws them near the screen: 4.6 KB in AgentChat (104, `ai:*` 175, `chat:*` 98)
// for 32,000 elements down to 3,500 at a thousand messages.
// Every component brings the theme watcher (src/lib/theme-still.ts, about 1.3 KB): the lines it touches went up by it.
// `adapters:*` 2.3 to 3.7: the provider holds colour transitions in shadow roots on a change of theme.
// `index:Picker` 47.25 to 47.75 with `allowRepeat` (a value chosen more than once). `ai:AgentChat` 106.5 to 95 and
// `chat:ChatComposer` 74.5 to 64.5: the menus, the effort slider, the connector panel and the plan are fetched when
// used, and these lines keep them there.
// 0.3.0: `model:*` 23.25 to 27.25, the names of 350 more brands and of the model families (nothing else loads them);
// `patterns:*` 144.5 to 147.75 and `DataTable` 28 to 29 with columns that fit their content, row slots, and the island's
// morph; `index:*` 185 to 186.5 with SkipLink, formatDuration and CalloutBlock; the rest is a rounding of 0.1 to 0.2.
// 2026-12-30, from a host's report: `Button` 11.75 to 12 with `disabledReason` (its words and bubble come late);
// `DataTable` 29 to 30.5 with headings between rows, shared widths and cells edited in place (field and sharing come
// late); `Sidebar`, `Navbar` and `index:*` with folders that are links, and windows that can stand over a Dialog;
// `patterns:*` 147.75 to 152 with ImagePreview and the header's list of actions too; `adapters:*` with `missingMessages`.
// `patterns:*` on to 175.5 with `VideoPlayer`; `chat:ChatMessage` 13.75 with the mentions of a sent message.
// `patterns:*` on to 171 with twelve new parts (AppShell, LogViewer, TraceInspector, GenerationWorkspace and the like),
// `index:*` to 190.5 with toolbars that fold: each paid only by a host that imports it. `voice` is new, and nothing loads it.
// `code:*` 21.25 to 21.5: a block compiles only the rules it uses (a second less to colour in WebKit).
const BUDGET = {
  // [entry file, export or "*"]: limit
  "index:Button": 12, "index:Card": 10.75, "index:Input": 13.25, "index:Badge": 12.25, "index:Picker": 47.75, "index:Dialog": 4,
  "index:DropdownMenu": 8, "index:Select": 9.5, "patterns:StatCard": 12.75, "patterns:DataTable": 30.5, "patterns:Sidebar": 17.75, "ai:Navbar": 20.5,
  "ai:AgentChat": 95, "chat:ChatComposer": 64.5, "chat:ChatMessage": 13.75, "model:ModelEntity": 15.5, "code:CodeBlock": 21.5, "content:MarkdownRenderer": 113,
  "index:*": 190.5, "patterns:*": 175.5, "ai:*": 178, "chat:*": 99, "content:*": 128, "code:*": 21.5, "charts:*": 29.5,
  "pickers:*": 48.5, "model:*": 27.25, "model-card:*": 18, "language:*": 15.75, "motion:*": 42.5, "workflow:*": 21, "voice:*": 47, "voice:AgentOrb": 20, "adapters:*": 3.9, "theme:*": 2.5,
};

async function weigh(entry, name) {
  const from = JSON.stringify(`./dist/${entry}.js`);
  const contents = name === "*" ? `export * from ${from}` : `export { ${name} } from ${from}`;
  const result = await esbuild.build({
    stdin: { contents, resolveDir: repo, loader: "js" }, bundle: true, minify: true, format: "esm", write: false,
    metafile: true, splitting: true, outdir: "out", logLevel: "silent", platform: "browser",
    // Our own late parts stand outside: esbuild puts what they share with an entry into a chunk the entry then imports,
    // whether it uses it or not (a lone ChatMessage counted the composer's menus). Vite and Next do not.
    plugins: [{ name: "late-parts", setup: (b) => b.onResolve({ filter: /\/parts\// }, (a) => (a.kind === "dynamic-import" ? { path: a.path, external: true } : undefined)) }],
    external: ["react", "react-dom", "next"], define: { "process.env.NODE_ENV": '"production"' }, loader: { ".css": "empty" },
  });
  // the first load only: what is behind an `import()` arrives when it is needed
  const outputs = result.metafile.outputs;
  const seen = new Set();
  const walk = (key) => {
    if (seen.has(key)) return;
    seen.add(key);
    for (const i of outputs[key].imports) if (i.kind === "import-statement" && outputs[i.path]) walk(i.path);
  };
  walk(Object.keys(outputs).find((k) => outputs[k].entryPoint === "<stdin>"));
  return [...seen].reduce((sum, key) => sum + gzipSync(result.outputFiles.find((f) => f.path.endsWith(key)).contents, { level: 9 }).length, 0) / 1024;
}

for (const [key, limit] of Object.entries(BUDGET)) {
  const [entry, name] = key.split(":");
  const kb = await weigh(entry, name);
  if (print) console.log(`${key.padEnd(24)} ${kb.toFixed(1)}`);
  else if (kb > limit) failures.push(`${key} weighs ${kb.toFixed(1)} KB gzipped, over its ${limit} KB`);
}

/* ---------- stylesheets ---------- */
// Selectors whose last part names no class, id or attribute: the browser tries them on every element of the host's
// page. These are the ones there are, each on purpose; a new rule needs a class on its last part.
const ALLOWED = new Set([
  // what a part sets on whatever is put inside it: one rule for each thing to be said, in place of one per utility
  ".yunui-fit > *", ".yunui-fit-width > *", ".yunui-lead > *", ".yunui-meta-line *", ".yunui-meta-line > *",
  "*",
  ".card-col > :where(:has(+ .card-footer))",
  ".code-block pre",
  ".code-with-line-numbers code",
  ".dark ::-webkit-scrollbar-thumb",
  ".dark ::-webkit-scrollbar-thumb:hover",
  ".mermaid-container svg",
  ".motion-collapse > *",
  ".nav-item > span",
  ".select option",
  ".shiki-wrapper code",
  ".shiki-wrapper pre",
  ".true-black .shiki:not(.not-fumadocs-codeblock *) code span",
  ".true-black ::-webkit-scrollbar-thumb",
  ".true-black ::-webkit-scrollbar-thumb:hover",
  ".true-black code.shiki:not(.not-fumadocs-code *) span",
  ".yunui-cells g",
  ".yunui-cells path",
  ".yunui-check-draw path",
  ".yunui-disclosure > *",
  ".yunui-listening > i",
  ".yunui-listening > i:nth-child(2)",
  ".yunui-listening > i:nth-child(3)",
  ".yunui-listening > i:nth-child(4)",
  ".yunui-listening > i:nth-child(even)",
  ".yunui-roll > *",
  ".yunui-table-responsive td",
  ".yunui-table-responsive td::before",
  ".yunui-table-responsive td:not([data-label])::before",
  ".yunui-table-responsive thead",
  ".yunui-table-responsive tr",
  "::-webkit-scrollbar",
  "::-webkit-scrollbar-thumb",
  "::-webkit-scrollbar-thumb:hover",
  "::-webkit-scrollbar-track",
  "::after",
  "::before",
  "::selection",
  ":is(.badge-success, .badge-warning, .badge-error, .badge-info) > svg",
  ":where([role=\"switch\"], [role=\"checkbox\"], [role=\"radio\"], summary):not(.absolute, .fixed, .sticky, .overflow-hidden, [data-no-tap-target])::after",
  ":where(button, [role=\"button\"], [role=\"tab\"], [role=\"switch\"], [role=\"checkbox\"], [role=\"radio\"], summary):not( .absolute, .fixed, .sticky, .overflow-hidden, [data-no-tap-target], .dropdown-item, .nav-item )",
  ":where(button, [role=\"button\"], [role=\"tab\"], [role=\"switch\"], [role=\"checkbox\"], [role=\"radio\"], summary):not( .absolute, .fixed, .sticky, .overflow-hidden, [data-no-tap-target], .dropdown-item, .nav-item )::after",
  "[data-accent-source=\"brand\"] ::selection",
  "[data-accent-source=\"brand\"] :is(.dark, .true-black)",
  "[data-yunui-density=\"compact\"] .shiki-wrapper code",
  "[id^=\"dyunui-mermaid-\"] *", // only under reduced motion, and only in the box Mermaid measures in
  "[data-yunui-density=\"compact\"] .yunui-progress > *",
  "[data-yunui-density=\"compact\"] .yunui-table .yunui-th button",
  "[data-yunui-density=\"compact\"] .yunui-table-responsive td::before",
  "a",
  "body",
  "button",
  "input:not([type=\"checkbox\"]):not([type=\"radio\"]):not([type=\"range\"]):not([type=\"color\"]):not([type=\"file\"])",
  "label",
  "select",
  "select.input option",
  "summary",
  "textarea",
]);

/** The last compound selector: what an element is checked against first. */
function subject(selector) {
  let depth = 0, start = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (!depth && /[\s>+~]/.test(c) && selector[i - 1] !== "\\") start = i + 1;
  }
  return selector.slice(start);
}
const keyed = (compound) => /(^|[^\\])[.#[]/.test(compound.replace(/:[\w-]+\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, ""));

const found = new Set();
for (const file of readdirSync(`${repo}styles`).filter((f) => f.endsWith(".css"))) {
  const css = readFileSync(`${repo}styles/${file}`, "utf8");
  const root = postcss.parse(css);
  root.walkRules((rule) => {
    for (let p = rule.parent; p; p = p.parent) if (p.type === "atrule" && /keyframes|^utility$|^theme$|custom-variant/.test(p.name)) return;
    if (rule.parent.type === "rule") return;
    for (const raw of rule.selectors) {
      const selector = raw.replace(/\s+/g, " ").trim();
      if (selector.startsWith("&") || selector.startsWith(":root") || keyed(subject(selector))) continue;
      found.add(selector);
      if (!ALLOWED.has(selector)) failures.push(`styles/${file}:${rule.source.start.line} tried on every element: ${selector}`);
    }
  });
  root.walkDecls(/^transition(-property)?$/, (decl) => {
    if (/(^|[\s,])all([\s,]|$)/.test(decl.value)) failures.push(`styles/${file}:${decl.source.start.line} transition: all`);
  });
  // an endless animation says why, in a comment with the word "endless" in its rule or just above it
  root.walkDecls((decl) => {
    if (!/\binfinite\b/.test(decl.value)) return;
    const rule = decl.parent;
    const lines = css.split("\n").slice(Math.max(0, rule.source.start.line - 6), decl.source.start.line);
    if (!lines.join("\n").includes("endless")) failures.push(`styles/${file}:${decl.source.start.line} endless animation without an "endless: why" comment`);
  });
}
for (const file of readdirSync(`${repo}src`, { recursive: true }).map(String)) {
  if (!/\.tsx?$/.test(file) || /__tests__|_deferred/.test(file)) continue;
  readFileSync(`${repo}src/${file}`, "utf8").split("\n").forEach((line, i) => {
    if (/(?<![\w-])transition-all(?![\w-])|transition:\s*["'`]?all\b/.test(line) && !/perf-ok:/.test(line)) failures.push(`src/${file}:${i + 1} transition: all`);
  });
}

if (print) console.log(JSON.stringify([...found].sort(), null, 1));
for (const f of failures) console.log(f);
console.log(failures.length ? `\n${failures.length} things that would cost a host.` : "Performance guards hold.");
process.exitCode = failures.length && !print ? 1 : 0;
