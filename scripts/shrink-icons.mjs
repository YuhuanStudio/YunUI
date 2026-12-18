#!/usr/bin/env node
/*
 * Brand icons are shown at 16–64 px (128 at most), but the lobe sets ship 1280–2659 px originals. Every icon
 * under icons/{models,providers,apps} larger than 256 px on its long side is brought down to 256 px (2× room
 * for a 128 px use), keeping its aspect ratio and format. Same rules as the first pass (4d55c09): smaller ones
 * are left as they are, not re-encoded; one that comes out bigger keeps its original.
 *
 * Run by sync-icons.mjs after it writes new icons, so a sync never brings the originals back; or by hand:
 *   node scripts/shrink-icons.mjs [--dry]
 * Needs cwebp (libwebp) for .webp and the macOS `sips` for .png / .jpg.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, statSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX = 256;
const root = join(dirname(fileURLToPath(import.meta.url)), "..", "icons");
const dry = process.argv.includes("--dry");
const tmp = mkdtempSync(join(tmpdir(), "yunui-icons-"));

const size = (f) => {
  const out = execFileSync("sips", ["-g", "pixelWidth", "-g", "pixelHeight", f], { encoding: "utf8" });
  const n = (k) => Number(out.match(new RegExp(`${k}: (\\d+)`))?.[1] ?? 0);
  return { w: n("pixelWidth"), h: n("pixelHeight") };
};

let shrunk = 0;
let before = 0;
let after = 0;
for (const cat of ["models", "providers", "apps"]) {
  const dir = join(root, cat);
  for (const name of readdirSync(dir)) {
    const ext = extname(name).toLowerCase();
    if (![".webp", ".png", ".jpg", ".jpeg"].includes(ext)) continue;
    const file = join(dir, name);
    const { w, h } = size(file);
    if (!w || Math.max(w, h) <= MAX) continue;
    const out = join(tmp, name);
    if (ext === ".webp") execFileSync("cwebp", ["-quiet", "-q", "90", "-alpha_q", "100", "-resize", ...(w >= h ? [String(MAX), "0"] : ["0", String(MAX)]), file, "-o", out]);
    else execFileSync("sips", ["-Z", String(MAX), file, "--out", out], { stdio: "ignore" });
    const was = statSync(file).size;
    const now = statSync(out).size;
    if (now >= was) continue; // re-encoding made it bigger: keep the original
    before += was;
    after += now;
    shrunk++;
    if (!dry) renameSync(out, file);
  }
}
rmSync(tmp, { recursive: true, force: true });
console.log(`${dry ? "would shrink" : "shrank"} ${shrunk} icon(s) to ≤${MAX}px: ${(before / 1e6).toFixed(1)} MB → ${(after / 1e6).toFixed(1)} MB`);
