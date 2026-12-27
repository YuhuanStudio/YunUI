"use client";
import { escapeHtml } from '../../chunk-2JACFU5A.js';
import { copyRich } from '../../chunk-Z7DTJZKY.js';

// src/content/table-text.ts
var escapeMarkdown = (text) => text.replace(/[\\`*_|[\]]/g, "\\$&");
function inline(node, format) {
  const words = (text) => format === "markdown" ? escapeMarkdown(text) : format === "html" ? escapeHtml(text) : text;
  if (node.nodeType === 3) return words(node.textContent ?? "");
  if (!(node instanceof Element)) return "";
  const tex = node.matches(".katex, .katex-display, mjx-container") ? node.querySelector('annotation[encoding="application/x-tex"]')?.textContent : null;
  if (tex != null) return format === "markdown" ? `$${tex}$` : words(tex);
  if (node.tagName === "BR") return format === "text" ? "\n" : "<br>";
  if (node.tagName === "IMG") return words(node.getAttribute("alt") ?? "");
  if (node.matches("[aria-hidden=true]")) return "";
  if (format === "markdown" && node.tagName === "CODE") return `\`${(node.textContent ?? "").replace(/\|/g, "\\|")}\``;
  const inside = Array.from(node.childNodes, (child) => inline(child, format)).join("");
  if (format === "text") return inside;
  const href = node.tagName === "A" ? node.getAttribute("href") : null;
  if (format === "html") {
    if (href) return `<a href="${escapeHtml(node.href)}">${inside}</a>`;
    const tag = node.tagName.toLowerCase();
    return ["strong", "b", "em", "i", "del", "code"].includes(tag) ? `<${tag}>${inside}</${tag}>` : inside;
  }
  if (href) return `[${inside}](${href})`;
  if (node.tagName === "STRONG" || node.tagName === "B") return `**${inside}**`;
  if (node.tagName === "EM" || node.tagName === "I") return `*${inside}*`;
  if (node.tagName === "DEL") return `~~${inside}~~`;
  return inside;
}
var cells = (table, format) => Array.from(table.rows, (row) => Array.from(row.cells, (cell) => inline(cell, format).trim()));
var formula = (text) => /^[=+\-@\t\r]/.test(text) && !/^[+-]?[\d.,\s]+%?$/.test(text);
function tableMarkdown(table) {
  const [head = [], ...rows] = cells(table, "markdown");
  const line = (row) => `| ${head.map((_, i) => (row[i] ?? "").replace(/\n/g, "<br>")).join(" | ")} |`;
  const rule = Array.from(table.rows[0]?.cells ?? [], (cell) => {
    const side = cell.style.textAlign;
    return side === "center" ? ":---:" : side === "right" ? "---:" : side === "left" ? ":---" : "---";
  });
  return `${[line(head), `| ${rule.join(" | ")} |`, ...rows.map(line)].join("\n")}
`;
}
function tableCsv(table) {
  return cells(table, "text").map(
    (row) => row.map((cell) => {
      const safe = formula(cell) ? `'${cell}` : cell;
      return /[",\r\n]|^\s|\s$/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    }).join(",")
  ).join("\r\n");
}
function tableHtml(table) {
  const rows = Array.from(table.rows, (row) => {
    const inside = Array.from(row.cells, (cell) => {
      const tag = cell.tagName.toLowerCase();
      const side = cell.style.textAlign;
      const said = inline(cell, "html").trim();
      return `<${tag}${side ? ` style="text-align:${side}"` : ""}>${formula(inline(cell, "text").trim()) ? "'" : ""}${said}</${tag}>`;
    });
    return `<tr>${inside.join("")}</tr>`;
  });
  return `<meta charset="utf-8"><table>${rows.join("")}</table>`;
}
var copyTable = (table) => copyRich(tableHtml(table), tableMarkdown(table));

export { copyTable, tableCsv, tableHtml, tableMarkdown };
//# sourceMappingURL=table-text.js.map
//# sourceMappingURL=table-text.js.map