#!/usr/bin/env node
/*
 * Tiles for the brands LobeHub's set does not have, drawn from extra-icons.json into icons/providers/<slug>.webp
 * (256 px, a full square, like the lobe avatars) and named for the lookup in src/ai/icon-extras.generated.ts.
 *
 *   node scripts/extra-icons.mjs            draws the ones that are not there yet
 *   node scripts/extra-icons.mjs --force    draws all of them again
 *   node scripts/extra-icons.mjs --names    only writes the generated file
 *   node scripts/extra-icons.mjs --replaced draws the older names of replaced-icons.json again: files hosts may name that
 *                                           LobeHub has no picture for, each with where its picture comes from
 *
 * Where a mark comes from: models.dev (MIT), Simple Icons (CC0, on the brand's own colour), the brand's own picture on
 * Hugging Face or its site, or this repository. See THIRD_PARTY_NOTICES.md.
 * Needs the site's Playwright (Chromium draws and encodes them).
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SIMPLE_ICONS = "16.42.0";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const LUCIDE = "1.28.0";
const list = JSON.parse(readFileSync(join(root, "scripts/extra-icons.json"), "utf8"));
const older = JSON.parse(readFileSync(join(root, "scripts/replaced-icons.json"), "utf8"));
const file = (slug) => join(root, "icons/providers", `${slug}.webp`);
const force = process.argv.includes("--force");
const TYPES = { webp: "image/webp", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", svg: "image/webp" };
const todo = process.argv.includes("--names") ? []
  : process.argv.includes("--replaced") ? Object.entries(older).map(([path, { hex, ...where }]) => {
    const [from, ref] = Object.entries(where)[0];
    // shown at 16-64 px; a PNG of 256 would be five times the bytes
    return { slug: path, path: join(root, "icons", path), type: TYPES[path.split(".").pop()], from, ref, hex, side: path.endsWith(".webp") ? 256 : 128 };
  })
  : list.filter(({ slug }) => force || !existsSync(file(slug))).map((one) => ({ ...one, path: file(one.slug), type: TYPES.webp }));

async function get(url) {
  const answer = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(40_000) });
  if (!answer.ok) throw new Error(`${answer.status} ${url}`);
  return Buffer.from(await answer.arrayBuffer());
}

const source = {
  "models.dev": ({ ref }) => get(`https://models.dev/logos/${ref}.svg`),
  "simple-icons": ({ ref }) => get(`https://cdn.jsdelivr.net/npm/simple-icons@${SIMPLE_ICONS}/icons/${ref}.svg`),
  huggingface: async ({ ref }) => {
    const { avatarUrl } = JSON.parse(await get(`https://huggingface.co/api/organizations/${ref}/overview`));
    return get(new URL(avatarUrl, "https://huggingface.co").href);
  },
  site: ({ ref }) => get(ref),
  lucide: ({ ref }) => get(`https://cdn.jsdelivr.net/npm/lucide-static@${LUCIDE}/icons/${ref}.svg`),
  tile: ({ ref }) => readFileSync(file(ref)),
  // no picture free to use: the letter the components draw for a brand they do not know
  letter: ({ ref }) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><rect width="256" height="256" fill="#f4f4f5"/><text x="128" y="172" font-family="Helvetica,Arial" font-size="124" font-weight="600" text-anchor="middle" fill="#71717a">${ref}</text></svg>`),
  own: ({ ref }) => readFileSync(join(root, ref)),
};

const kind = (b) => (b[0] === 0x89 ? "png" : b[0] === 0xff ? "jpeg" : b.subarray(8, 12).toString() === "WEBP" ? "webp" : b.subarray(0, 3).toString() === "GIF" ? "gif" : b[0] === 0 && b[2] === 1 ? "x-icon" : "svg+xml");

/** In the page: one mark on its tile, as a data URL. */
async function tile({ src, hex, room: asked, type, side = 256 }) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const S = 1024;
  const canvas = (size) => Object.assign(document.createElement("canvas"), { width: size, height: size }).getContext("2d", { willReadFrequently: true });
  const fit = Math.min(S / (img.width || S), S / (img.height || S));
  const [w, h] = [(img.width || S) * fit, (img.height || S) * fit];
  const big = canvas(S);
  big.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
  const pixels = big.getImageData(0, 0, S, S);
  const { data } = pixels;
  // a picture on white is a mark on white: what is white at its edge counts as nothing, so that the mark gets its room
  const edge = [0, S - 1, S * (S - 1), S * S - 1].map((i) => i * 4);
  if (!hex && edge.every((i) => data[i + 3] > 250 && data[i] > 248 && data[i + 1] > 248 && data[i + 2] > 248)) {
    for (let i = 0; i < data.length; i += 4) if (data[i] > 248 && data[i + 1] > 248 && data[i + 2] > 248) data[i + 3] = 0;
    big.putImageData(pixels, 0, 0);
  }
  let [x0, y0, x1, y1, inked] = [S, S, 0, 0, 0];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (data[(y * S + x) * 4 + 3] < 24) continue;
    inked++;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const [bw, bh] = [x1 - x0 + 1, y1 - y0 + 1];
  const out = canvas(side);
  out.scale(side / 256, side / 256);
  out.imageSmoothingQuality = "high";
  // a picture that has its own ground, or a mark that is a whole square or disc, fills the tile; any other stands in it
  const whole = !hex && inked / (bw * bh) > 0.76 && Math.abs(bw - bh) < 24;
  const at = (x, y) => [...data.slice((y * S + x) * 4, (y * S + x) * 4 + 3)];
  const middle = Math.round((y0 + y1) / 2);
  const ground = hex ? `#${hex}` : whole && inked / (bw * bh) > 0.99 ? `rgb(${at(x0 + 4, y0 + 4)})` : !hex && inked / (bw * bh) > 0.99 ? `rgb(${at(x0 + 4, middle)})` : "#fff";
  out.fillStyle = ground;
  out.fillRect(0, 0, 256, 256);
  if (hex) {
    // the mark takes white or near-black, whichever reads on the brand's colour
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    big.globalCompositeOperation = "source-in";
    big.fillStyle = (r * 299 + g * 587 + b * 114) / 1000 > 175 ? "#0a0a0a" : "#fff";
    big.fillRect(0, 0, S, S);
  }
  const opaque = inked / (bw * bh) > 0.99;
  const room = asked ?? (whole || opaque ? 256 : 168);
  const k = Math.min(room / bw, room / bh);
  out.drawImage(big.canvas, x0, y0, bw, bh, (256 - bw * k) / 2, (256 - bh * k) / 2, bw * k, bh * k);
  return out.canvas.toDataURL(type, 0.9);
}

if (todo.length) {
  const { chromium } = createRequire(join(root, "site/package.json"))("@playwright/test");
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const failed = [];
  const queue = [...todo];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let one = queue.shift(); one; one = queue.shift()) {
      try {
        const bytes = await source[one.from](one);
        const drawn = await page.evaluate(tile, { src: `data:image/${kind(bytes)};base64,${bytes.toString("base64")}`, hex: one.hex, room: one.room, type: one.type, side: one.side });
        writeFileSync(one.path, one.path.endsWith(".svg")
          ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><image width="256" height="256" href="${drawn}"/></svg>\n`
          : Buffer.from(drawn.split(",")[1], "base64"));
      } catch (error) {
        failed.push(`${one.slug}: ${error.message}`);
      }
    }
  }));
  await browser.close();
  console.log(`drew ${todo.length - failed.length} tiles`);
  if (failed.length) { console.error(failed.join("\n")); process.exitCode = 1; }
}

const drawn = list.filter(({ slug }) => existsSync(file(slug)));
const names = Object.fromEntries(drawn.flatMap(({ slug, aka = [] }) => aka.map((other) => [other, slug])));
writeFileSync(join(root, "src/ai/icon-extras.generated.ts"), `// AUTO-GENERATED by scripts/extra-icons.mjs — do not edit by hand.
/** Brands beyond the lobe set for which icons/providers/<slug>.webp exists. */
export const EXTRA_ICON_SLUGS: ReadonlySet<string> = /* @__PURE__ */ new Set(${JSON.stringify(drawn.map(({ slug }) => slug).join(" "))}.split(" "));
/** Other names of the same brands. */
export const EXTRA_ICON_NAMES: Readonly<Record<string, string>> = ${JSON.stringify(names, null, 2)};
`);
console.log(`${drawn.length} slugs, ${Object.keys(names).length} other names`);
