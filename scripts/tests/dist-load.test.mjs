// The source tests never run what is published: the bundle, its shared chunks and the pass over them in tsup.config.
// This builds the package into a scratch folder, loads every public entry and renders what can render alone.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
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
  rmSync(`${repo}${out}`, { recursive: true, force: true });
});
