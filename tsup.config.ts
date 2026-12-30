import { defineConfig } from "tsup";
import { readdirSync } from "node:fs";
import { readFile, writeFile, readdir, rm } from "node:fs/promises";
import { markPure } from "./scripts/mark-pure.mjs";

/** What consumers import (package.json `exports`). */
const PUBLIC = {
  index: "src/index.ts",
  adapters: "src/adapters/index.ts",
  // the palette list and applyTheme alone, for code that must not pull the whole barrel in
  theme: "src/lib/theme.ts",
  patterns: "src/patterns/index.ts",
  ai: "src/ai/index.ts",
  // The language picker alone: a host that shows it on every page imports it without the rest of the AI entry.
  language: "src/ai/language-switcher.tsx",
  // The model pickers (ModelSelect, ModelMultiSelect): large, and a page that only shows model names should not load them.
  pickers: "src/ai/pickers.ts",
  // Model name + id + icon blocks: tiny, shown on nearly every page of a model-aware host.
  model: "src/ai/model.ts",
  // The model card: a models page loads it, a page that only shows model names does not.
  "model-card": "src/ai/model-card-entry.ts",
  content: "src/content/index.ts",
  code: "src/content/code.ts",
  chat: "src/chat/index.ts",
  // The history of conversations: a sidebar or a sheet shows it, not every chat page.
  conversations: "src/chat/conversations.ts",
  motion: "src/motion.ts",
  charts: "src/charts.ts",
  // The workflow canvas: only an editor or a run view draws one.
  workflow: "src/workflow.ts",
  // The agent as light on squares, and a live call round it: only a voice screen has them.
  voice: "src/voice.ts",
};

/**
 * Every source module as an entry too. Next.js decides per FILE what a page loads: with only the
 * public entries, esbuild put all primitives into two shared chunks, and a page with one button
 * downloaded every select, menu and chart (45-60 KB gzipped on each page of Yunxin). As entries,
 * modules keep a chunk each, and the public barrels re-export from them.
 */
const PARTS = "parts";
/** Where the build goes. The test that loads a build (scripts/tests/dist-load.test.mjs) builds its own. */
const OUT = process.env.YUNUI_OUT ?? "dist";
function modules() {
  const sources = readdirSync("src", { recursive: true })
    .map((file) => String(file).replaceAll("\\", "/"))
    .filter((file) => /\.tsx?$/.test(file) && !/\.(test|spec|d)\.tsx?$|(^|\/)(_deferred|__tests__)\//.test(file))
    // Directory order differs between systems, and the order of entries decides what the chunks look like.
    .sort();
  return Object.fromEntries(sources.map((file) => [`${PARTS}/${file.replace(/\.tsx?$/, "")}`, `src/${file}`]));
}

export default defineConfig({
  entry: { ...PUBLIC, ...modules() },
  format: ["esm"],
  dts: { entry: PUBLIC },
  sourcemap: true,
  clean: true,
  treeshake: true,
  // Code-split so shared modules (notably the adapter React context) are emitted
  // ONCE as a shared chunk and imported by every entry. Without this each entry
  // inlines its own copy of the context, so YunUIProvider and consumers end up on
  // different React contexts and injected adapters never reach components.
  splitting: true,
  outDir: OUT,
  // Never bundle these — they ship as deps so the consumer resolves a single
  // copy (no duplicate Radix/framer instances, and the SAME versions Yunxin
  // uses, so interactions/animations are byte-identical, not version-drifted).
  external: [
    "react",
    "react-dom",
    "tailwindcss",
    "next",
    "next-themes",
    "framer-motion",
    "lucide-react",
    "sonner",
    "clsx",
    "tailwind-merge",
    "class-variance-authority",
    /^@radix-ui\//,
  ],
  // esbuild's bundler strips module-level "use client" directives. YunUI is an
  // all-client library, so re-add the directive to the top of every emitted .js
  // (entries AND shared chunks) so Next.js App Router treats them as client.
  async onSuccess() {
    const directive = '"use client";\n';
    // The public entries only re-export from modules that carry the directive themselves. With the directive on the
    // entry too, Turbopack takes the whole barrel as one client boundary: a server component that imports one button
    // from the root sends every component to the browser (Next 16.3: 299 KB gzipped for the page instead of 178).
    const isBarrel = (name, code) => name.replace(/\.js$/, "") in PUBLIC &&
      /^(?:\s|\/\/[^\n]*|(?:import|export)\s*(?:\*|\{[^}]*\})?\s*(?:from\s*)?['"]\.\/[^'"]+['"];|export\s*\{[^}]*\};|import\s*\{[^}]*\}\s*from\s*['"]\.\/[^'"]+['"];|"use client";)*$/.test(code);
    const files = (await readdir(OUT)).filter((f) => f.endsWith(".js"));
    // The parts are there to give each module its own chunk. Only those a module fetches by `import()` stay: esbuild
    // writes such an import with the part's own path, since the module it names is an entry.
    const fetched = new Set<string>();
    for (const name of files) {
      for (const [, path] of (await readFile(`${OUT}/${name}`, "utf8")).matchAll(/import\(\s*["']\.\/(parts\/[^"']+\.js)["']\s*\)/g)) fetched.add(path);
    }
    const parts = (await readdir(`${OUT}/${PARTS}`, { recursive: true }).catch(() => [])).map((f) => String(f).replaceAll("\\", "/"));
    for (const part of parts) {
      const path = `${PARTS}/${part}`;
      if (!/\.[a-z]+(\.map)?$/.test(part)) continue;
      if (!fetched.has(path.replace(/\.map$/, ""))) await rm(`${OUT}/${path}`, { force: true });
      else if (path.endsWith(".js")) {
        const code = await readFile(`${OUT}/${path}`, "utf8");
        if (!code.startsWith('"use client";')) await writeFile(`${OUT}/${path}`, '"use client";\n' + code);
      }
    }
    for (const name of files) {
      const file = `${OUT}/${name}`;
      const code = await readFile(file, "utf8");
      const marked = markPure(code);
      if (isBarrel(name, marked)) {
        const plain = marked.replace(/^"use client";\n/, "");
        await writeFile(file, plain);
        // webpack's RSC build does the opposite: without the directive a server component's import keeps every
        // module of the barrel (308 KB instead of 176). It gets its own copy, picked by the `webpack` condition.
        await writeFile(file.replace(/\.js$/, ".webpack.js"), directive + plain.replace(/\n\/\/# sourceMappingURL=.*$/m, ""));
      } else await writeFile(file, marked.startsWith(directive.trim()) ? marked : directive + marked);
    }
  },
});
