// The source tests never run what is published: the bundle, its shared chunks and the pass over them in tsup.config.
// This builds the package into a scratch folder, loads every public entry and renders what can render alone.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = fileURLToPath(new URL("../..", import.meta.url));
// Under node_modules, so the built files find their dependencies.
const out = "node_modules/.cache/yunui-dist-load";
const require = createRequire(`${repo}package.json`);

test("the built entries load and their components run", { timeout: 300_000 }, async () => {
  rmSync(`${repo}${out}`, { recursive: true, force: true });
  execFileSync(process.execPath, [require.resolve("tsup/dist/cli-default.js"), "--no-dts"], { cwd: repo, env: { ...process.env, YUNUI_OUT: out }, stdio: "pipe" });
  const { createElement } = require("react");
  const { renderToString } = require("react-dom/server");
  const manifest = JSON.parse(readFileSync(`${repo}package.json`, "utf8"));
  const entries = Object.values(manifest.exports).map((e) => e?.import).filter(Boolean);
  const broken = [];
  let rendered = 0;
  for (const entry of entries) {
    const module = await import(pathToFileURL(`${repo}${entry.replace("./dist", out)}`).href);
    assert.ok(Object.keys(module).length, `${entry} exports nothing`);
    for (const [name, value] of Object.entries(module)) {
      if (!/^[A-Z][a-z]/.test(name) || !value?.displayName) continue;
      try {
        renderToString(createElement(value, { children: "x" }));
        rendered++;
      } catch (error) {
        // A part that needs its parent or its data may refuse. Calling what is not a function, or naming what is
        // not there, is a fault of the build.
        if (error instanceof ReferenceError || /^[\w$]+ is not a function/.test(error.message)) broken.push(`${entry} ${name}: ${error.message}`);
      }
    }
  }
  assert.deepEqual(broken, []);
  assert.ok(rendered > 20, `only ${rendered} components rendered`);
  await checkFetched(`${repo}${out}`);
  rmSync(`${repo}${out}`, { recursive: true, force: true });
});

// What a component fetches when it is needed is a file of its own under dist/parts. Only a host's build would notice
// one that is missing, so it is checked here.
async function checkFetched(dist) {
  const files = readdirSync(dist, { recursive: true }).map((f) => String(f).replaceAll("\\", "/"));
  const read = (file) => readFileSync(join(dist, file), "utf8");
  const scripts = files.filter((f) => f.endsWith(".js"));
  const fetched = new Set();
  for (const file of scripts) {
    for (const [, path] of read(file).matchAll(/\bimport\(\s*["'](\.{1,2}\/[^"']+)["']\s*\)/g)) {
      const target = resolve(dist, dirname(file), path);
      assert.ok(existsSync(target), `${file} fetches ${path}, which is not in the build`);
      fetched.add(relative(dist, target).replaceAll("\\", "/"));
    }
  }
  assert.ok([...fetched].some((f) => f.startsWith("parts/")), "nothing is fetched: this check no longer checks anything");
  for (const file of fetched) assert.ok(Object.keys(await import(pathToFileURL(join(dist, file)).href)).length, `${file} exports nothing`);

  const kept = files.filter((f) => f.startsWith("parts/") && /\.[a-z]+(\.map)?$/.test(f));
  assert.deepEqual(kept.filter((f) => !fetched.has(f.replace(/\.map$/, ""))), [], "files in dist/parts that nothing fetches");

  // A fetched part must work with the same contexts and module state as the entries: it takes them from the shared
  // chunks and has no copy of its own.
  const functions = (code) => [...code.matchAll(/^(?:export )?(?:async )?function ([\w$]+)\(/gm)].map((m) => m[1]);
  const shared = new Set(scripts.filter((f) => /^chunk-/.test(f)).flatMap((f) => functions(read(f))));
  for (const file of [...fetched].filter((f) => f.startsWith("parts/"))) {
    const code = read(file);
    assert.ok(code.startsWith('"use client";'), `${file} lacks "use client"`);
    // one that needs nothing of ours (React alone) has nothing to share
    if (/from ['"]\./.test(code)) assert.match(code, /from ['"](\.\.\/)+chunk-/, `${file} imports no shared chunk`);
    assert.doesNotMatch(code, /createContext\(/, `${file} makes a context of its own`);
    assert.deepEqual(functions(code).filter((name) => shared.has(name)), [], `${file} holds a second copy`);
  }
}
