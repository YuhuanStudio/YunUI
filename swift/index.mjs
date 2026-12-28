// node swift/index.mjs <folder of YunDesign> [--check]
// Writes Sources/YunDesign/Generated from this YunUI. --check: fails when that is out of date, and writes nothing.
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { capture, open } from "./capture.mjs";
import { emit } from "./emit.mjs";
import { covered } from "./props.mjs";

const [to] = process.argv.slice(2).filter((a) => !a.startsWith("--")), checking = process.argv.includes("--check");
if (!to) throw new Error("node swift/index.mjs <folder of YunDesign> [--check]");
const folder = path.join(to, "Sources/YunDesign/Generated"), page = await open();
try {
    const read = await capture(page), { wrong, text } = covered(read.components);
    if (wrong.length) throw new Error(`Swift is behind YunUI:\n${wrong.join("\n")}`);
    const files = { ...emit(read), [path.relative(folder, path.join(import.meta.dirname, "COVERAGE.md"))]: text }, old = await readdir(folder).catch(() => []);
    let changed = old.filter((f) => !(f in files));
    for (const [f, text] of Object.entries(files)) if ((await readFile(path.join(folder, f), "utf8").catch(() => "")) !== text) changed.push(f);
    if (!checking) { await mkdir(folder, { recursive: true }); for (const f of old) if (!(f in files)) await rm(path.join(folder, f)); for (const [f, text] of Object.entries(files)) await writeFile(path.join(folder, f), text); }
    console.log(`${Object.values(read.components).reduce((t, c) => t + c.looks.length, 0)} looks of ${Object.keys(read.components).length} components; ${changed.length ? `${checking ? "out of date" : "written"}: ${changed.join(", ")}` : "nothing changed"}`);
    if (checking && changed.length) process.exitCode = 1;
} finally { await page.close(); }
