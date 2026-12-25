import { defineConfig } from "tsup";
import { existsSync } from "node:fs";
import { readFile, writeFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";

// Public entry points. Each one is also a declaration bundle (dts) at dist/<name>.d.ts, so the
// published type paths in package.json stay as they are.
const entries = {
  index: "src/index.ts",
  adapters: "src/adapters/index.ts",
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
  motion: "src/motion.ts",
  charts: "src/charts.ts",
  // The palette list and applyTheme alone, for code that must not pull the whole barrel in.
  theme: "src/lib/theme.ts",
};

// One output file per source module (no bundling, no shared chunks). A consumer's bundler then
// drops every module it does not use: the package declares its JS as side-effect free
// (package.json sideEffects), and a module is only kept when something imports it. Shared
// chunks made that impossible, because a chunk mixes modules whose top-level statements
// (forwardRef, cva, createContext) the bundler cannot prove pure.
const modulesGlob = ["src/**/*.{ts,tsx}", "!src/**/__tests__/**", "!src/**/*.d.ts"];

// Relative specifiers in the emitted JS, in the forms esbuild prints them:
// from "./x", import "./x", export * from "./x", import("./x").
const RELATIVE_SPECIFIER = /(\b(?:from|import)\s*\(?\s*)(["'])(\.{1,2}\/[^"'\n]+)\2/g;

async function listJs(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listJs(path)));
    else if (entry.name.endsWith(".js")) out.push(path);
  }
  return out;
}

// Node's ESM loader needs the extension and the index file spelled out; the source omits both.
// Resolution is against the emitted files, and an unresolvable specifier fails the build.
function withJsExtension(file: string, code: string): string {
  return code.replace(RELATIVE_SPECIFIER, (match, head: string, quote: string, spec: string) => {
    if (spec.endsWith(".js")) return match;
    const target = resolve(dirname(file), spec);
    if (existsSync(`${target}.js`)) return `${head}${quote}${spec}.js${quote}`;
    if (existsSync(join(target, "index.js"))) {
      const dir = spec.endsWith("/") ? spec : `${spec}/`;
      return `${head}${quote}${dir}index.js${quote}`;
    }
    throw new Error(`${file}: cannot resolve relative import ${spec}`);
  });
}

export default defineConfig({
  entry: modulesGlob,
  dts: { entry: entries },
  format: ["esm"],
  bundle: false,
  sourcemap: true,
  clean: true,
  treeshake: true,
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
  // (every module, at any depth) so Next.js App Router treats them as client.
  async onSuccess() {
    const directive = '"use client";\n';
    const files = await listJs("dist");
    for (const file of files) {
      const code = withJsExtension(file, await readFile(file, "utf8"));
      await writeFile(file, code.startsWith(directive.trim()) ? code : directive + code);
    }
  },
});
