import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

// Apps use these classes and rules directly. An edit once cut two hundred lines out of the stylesheet unnoticed.
const css = readFileSync("styles/yunui.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const PUBLIC = [
  "body", ".btn", ".btn-primary", ".btn-secondary", ".btn-ghost", ".btn-outline", ".btn-accent", ".btn-sm", ".btn-lg",
  ".card", ".card-interactive", ".badge", ".input", ".nav-item", ".nav-section", ".nav-tab", ".dropdown-item", ".glass",
  ".text-label", ".heading-xl", ".heading-lg", ".heading-md", ".text-body", ".code-block", ".skeleton", ".animate-enter",
  ".hit-area", ".focus-ring", "::-webkit-scrollbar-thumb",
];

it.each(PUBLIC)("keeps a rule for %s", (selector) => {
  const name = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // its own rule at the start of a line: `.dark .card` alone does not count
  expect(css).toMatch(new RegExp(`^\\s*(?:${name}\\s*[,{]|@utility ${name.replace(/^\\\./, "")}\\s*\\{)`, "m"));
});
