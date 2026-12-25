// Several builds, several conditions, three runs of each in turns (a change in the machine's load hits all alike),
// and the median of every figure: node research/design-iteration/bench/medians.mjs <out.md> <name=built dir>...
// CONFIGS=chromium4,chromium1,phone4,webkit  RUNS=3  ONLY=chat,dashboard  N=1000 (the chat's length)
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { fileURLToPath } from "node:url";

const [out, ...builds] = process.argv.slice(2);
const run = fileURLToPath(new URL("run.mjs", import.meta.url));
const CONFIGS = { chromium4: { THROTTLE: "4" }, chromium1: { THROTTLE: "1" }, phone4: { THROTTLE: "4", PHONE: "1" }, webkit: { ENGINE: "webkit" } };
const configs = (process.env.CONFIGS ?? Object.keys(CONFIGS).join(",")).split(",");
const rounds = Number(process.env.RUNS ?? 3);
const data = {}; // config -> screen|step -> metric -> build -> values
const loads = [];
for (let round = 0; round < rounds; round++) for (const config of configs) for (const build of builds) {
  const [name, dir] = build.split("=");
  loads.push(loadavg()[0]);
  let text = "";
  try { text = execFileSync("node", [run, dir, "screens"], { env: { ...process.env, ...CONFIGS[config] }, encoding: "utf8", timeout: 900000 }); }
  catch (error) { text = `${error.stdout ?? ""}`; console.log(config, name, "failed:", String(error.stderr ?? error.message).split("\n").find((l) => /Error/.test(l))); }
  let screen = "";
  for (const line of text.split("\n")) {
    const head = line.match(/^(\w+) (mount=.*)$/);
    const step = line.match(/^ {2}(.{26}) (commits=.*)$/);
    if (head) screen = head[1];
    const key = head ? `${screen}|mount` : step ? `${screen}|${step[1].trim()}` : null;
    if (!key) continue;
    for (const [, metric, value] of (head ? head[2] : step[2].replace(/ top=.*?(?= layouts=|$)/, "")).matchAll(/(\w+)=(-?[\d.]+)/g)) (((((data[config] ??= {})[key] ??= {})[metric] ??= {})[name] ??= [])).push(Number(value));
  }
  console.log(`round ${round + 1} ${config} ${name} done, load ${loadavg()[0].toFixed(0)}`);
}
const median = (values) => (values ? [...values].sort((a, b) => a - b)[values.length >> 1] : "-");
const names = builds.map((b) => b.split("=")[0]);
const SHOWN = ["mount", "nodes", "listeners", "observers", "commitMs", "renders", "dropped", "longest", "inp", "busyPct", "layouts", "styleMs"];
let md = `Median of ${rounds}; load average while running ${Math.min(...loads).toFixed(0)}-${Math.max(...loads).toFixed(0)}. Each cell: ${names.join(" / ")}.\n`;
for (const config of configs) {
  md += `\n#### ${config}\n\n| screen, step | ${SHOWN.slice(4).join(" | ")} |\n| --- |${" --: |".repeat(SHOWN.length - 4)}\n`;
  for (const [key, metrics] of Object.entries(data[config] ?? {})) {
    if (key.endsWith("|mount")) md += `| ${key.replace("|", ", ")}: ${SHOWN.slice(0, 4).filter((m) => metrics[m]).map((m) => `${m} ${names.map((n) => median(metrics[m][n])).join(" / ")}`).join(", ")} |${" |".repeat(SHOWN.length - 4)}\n`;
    else md += `| ${key.replace("|", ", ")} | ${SHOWN.slice(4).map((m) => (metrics[m] ? names.map((n) => median(metrics[m][n])).join(" / ") : "")).join(" | ")} |\n`;
  }
}
writeFileSync(out, md);
console.log("written", out);
