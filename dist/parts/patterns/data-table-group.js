"use client";
import { useRef, useEffect } from 'react';

var MAX_WIDTH = 800;
var groups = /* @__PURE__ */ new Map();
var due = /* @__PURE__ */ new Set();
var frame = 0;
function share(group) {
  due.add(group);
  frame ||= requestAnimationFrame(() => {
    frame = 0;
    for (const name of due) {
      const members = [...groups.get(name) ?? []];
      const widest = {};
      for (const { natural } of members) {
        for (const id in natural) widest[id] = Math.max(widest[id] ?? 0, natural[id]);
      }
      for (const member of members) member.apply(Object.fromEntries(Object.keys(member.natural).map((id) => [id, widest[id]])));
    }
    due.clear();
  });
}
function naturalWidths(table, ids, minWidths) {
  const cols = Array.from(table.querySelectorAll("col[data-col]")).filter((col) => ids.includes(col.dataset.col));
  const fill = table.querySelector("col[data-fill]");
  const before = [...cols, ...fill ? [fill] : []].map((col) => [col, col.style.width]);
  const layout = table.style.tableLayout;
  table.setAttribute("data-measuring", "");
  table.style.tableLayout = "fixed";
  cols.forEach((col) => {
    col.style.width = "1px";
  });
  if (fill) fill.style.width = "";
  const found = {};
  const range = document.createRange();
  table.querySelectorAll("th[data-col], td[data-col]").forEach((cell) => {
    const id = cell.dataset.col;
    if (!ids.includes(id)) return;
    range.selectNodeContents(cell.querySelector(".yunui-dt-field") && cell.querySelector("button") || cell);
    const inner = cell.querySelector("[data-natural]");
    const content = Math.max(inner ? Number(inner.dataset.natural) : 0, range.getBoundingClientRect?.().width ?? 0);
    if (!content) return;
    const style = getComputedStyle(cell);
    const width = Math.ceil(content + (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)) + 2;
    found[id] = Math.min(MAX_WIDTH, Math.max(found[id] ?? minWidths[id] ?? 0, width));
  });
  before.forEach(([col, width]) => {
    col.style.width = width;
  });
  table.style.tableLayout = layout;
  table.removeAttribute("data-measuring");
  return found;
}
function ColumnGroup({ group, tableRef, ids, minWidths, grow, cards, onWidths }) {
  const member = useRef({ natural: {}, apply: onWidths });
  member.current.apply = onWidths;
  const key = ids.join("");
  useEffect(() => {
    const self = member.current;
    const members = groups.get(group) ?? /* @__PURE__ */ new Set();
    groups.set(group, members.add(self));
    return () => {
      members.delete(self);
      if (!members.size) groups.delete(group);
      share(group);
    };
  }, [group]);
  useEffect(() => {
    const table = tableRef.current;
    if (!table) return;
    const self = member.current;
    self.natural = Object.fromEntries(Object.entries(self.natural).filter(([id]) => ids.includes(id)));
    const narrow = cards ? window.matchMedia?.(cards) : void 0;
    let asked = 0;
    const ask = () => {
      asked ||= requestAnimationFrame(() => {
        asked = 0;
        const found = narrow?.matches ? {} : naturalWidths(table, ids, minWidths);
        if (grow) for (const id in self.natural) found[id] = Math.max(found[id] ?? 0, self.natural[id]);
        self.natural = found;
        share(group);
      });
    };
    ask();
    narrow?.addEventListener?.("change", ask);
    const observer = new MutationObserver(ask);
    observer.observe(table, { childList: true, characterData: true, subtree: true });
    let gone = false;
    void document.fonts?.ready.then(() => {
      if (!gone) ask();
    });
    return () => {
      gone = true;
      observer.disconnect();
      narrow?.removeEventListener?.("change", ask);
      cancelAnimationFrame(asked);
    };
  }, [group, key, grow, cards]);
  return null;
}

export { ColumnGroup };
//# sourceMappingURL=data-table-group.js.map
//# sourceMappingURL=data-table-group.js.map