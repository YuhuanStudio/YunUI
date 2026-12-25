// A host app like a consumer's: the built dist and the shipped CSS as the README says, React's profiling build.
// node research/design-iteration/bench/build.mjs [outDir]
// PROFILE=0 takes React as hosts ship it: for frames and times. The profiling build adds its own timers to every
// component (a third of a long commit at 4x) and is for commit times and counts.
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const repo = fileURLToPath(new URL("../../..", import.meta.url));
const out = process.argv[2] ?? "/tmp/yunui-bench";
mkdirSync(out, { recursive: true });
const fromRepo = createRequire(`${repo}package.json`);
const fromSite = createRequire(`${repo}site/package.json`);
const esbuild = createRequire(fromRepo.resolve("tsup"))("esbuild");

await esbuild.build({
  entryPoints: [`${here}app.jsx`], bundle: true, minify: true, keepNames: true, format: "esm", splitting: true,
  outdir: out, jsx: "automatic", nodePaths: [`${repo}node_modules`], logLevel: "error",
  alias: process.env.PROFILE === "0" ? {} : { "react-dom/client": "react-dom/profiling" },
  define: { "process.env.NODE_ENV": '"production"' },
  external: ["next"],
});

const postcss = createRequire(fromSite.resolve("@tailwindcss/postcss"))("postcss");
const tailwind = fromSite("@tailwindcss/postcss");
const input = `@import "tailwindcss";\n@import "${repo}styles/yunui.css";\n@import "${repo}styles/content.css";\n@source "${repo}dist";\n@source "${here}app.jsx";\n`;
const css = await postcss([tailwind({ base: `${repo}site`, optimize: true })]).process(input, { from: `${repo}site/bench.css` });
writeFileSync(`${out}/app.css`, css.css);
writeFileSync(`${out}/instrument.js`, readFileSync(`${here}instrument.js`));
writeFileSync(`${out}/index.html`, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/app.css"><body class="bg-background text-foreground"><div id="root"></div><script src="/instrument.js"></script><script type="module" src="/app.js"></script>`);
console.log(`built ${out}: css ${(css.css.length / 1024).toFixed(0)} KB`);
