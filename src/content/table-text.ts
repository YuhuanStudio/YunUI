// A table on the page, written out as Markdown, HTML or CSV. Fetched with the first table. Not exported from the package.
import { copyRich } from "../lib/clipboard";
import { escapeHtml } from "../lib/code-block";

type Format = "markdown" | "text" | "html";

const escapeMarkdown = (text: string) => text.replace(/[\\`*_|[\]]/g, "\\$&");

/** What a cell says, with the little it can carry: links, code, bold, italic, breaks and formulas. */
function inline(node: Node, format: Format): string {
  const words = (text: string) => (format === "markdown" ? escapeMarkdown(text) : format === "html" ? escapeHtml(text) : text);
  if (node.nodeType === 3) return words(node.textContent ?? "");
  if (!(node instanceof Element)) return "";
  // a drawn formula is many elements: what was written is in its annotation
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
    if (href) return `<a href="${escapeHtml((node as HTMLAnchorElement).href)}">${inside}</a>`;
    const tag = node.tagName.toLowerCase();
    return ["strong", "b", "em", "i", "del", "code"].includes(tag) ? `<${tag}>${inside}</${tag}>` : inside;
  }
  if (href) return `[${inside}](${href})`;
  if (node.tagName === "STRONG" || node.tagName === "B") return `**${inside}**`;
  if (node.tagName === "EM" || node.tagName === "I") return `*${inside}*`;
  if (node.tagName === "DEL") return `~~${inside}~~`;
  return inside;
}

const cells = (table: HTMLTableElement, format: Format) =>
  Array.from(table.rows, (row) => Array.from(row.cells, (cell) => inline(cell, format).trim()));

// a spreadsheet runs a cell that starts like a formula: an apostrophe keeps it words, numbers stay numbers
const formula = (text: string) => /^[=+\-@\t\r]/.test(text) && !/^[+-]?[\d.,\s]+%?$/.test(text);

export function tableMarkdown(table: HTMLTableElement) {
  const [head = [], ...rows] = cells(table, "markdown");
  const line = (row: string[]) => `| ${head.map((_, i) => (row[i] ?? "").replace(/\n/g, "<br>")).join(" | ")} |`;
  const rule = Array.from(table.rows[0]?.cells ?? [], (cell) => {
    const side = (cell as HTMLElement).style.textAlign;
    return side === "center" ? ":---:" : side === "right" ? "---:" : side === "left" ? ":---" : "---";
  });
  return `${[line(head), `| ${rule.join(" | ")} |`, ...rows.map(line)].join("\n")}\n`;
}

export function tableCsv(table: HTMLTableElement) {
  return cells(table, "text")
    .map((row) =>
      row
        .map((cell) => {
          const safe = formula(cell) ? `'${cell}` : cell;
          return /[",\r\n]|^\s|\s$/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
        })
        .join(","),
    )
    .join("\r\n");
}

/** The table alone, without the page's classes: cells for a spreadsheet, a table for a document. */
export function tableHtml(table: HTMLTableElement) {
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

/** Both at once: whoever takes HTML gets the table, whoever takes text gets Markdown. */
export const copyTable = (table: HTMLTableElement) => copyRich(tableHtml(table), tableMarkdown(table));
