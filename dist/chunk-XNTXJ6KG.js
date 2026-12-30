"use client";
// src/lib/toolbar-fit.ts
var LEAST = 72;
var CONTROL = "button, a[href], [role=button]";
function fitToolbar(root) {
  const items = Array.from(root.querySelectorAll("[data-toolbar-fit]"));
  const more = root.querySelector("[data-toolbar-more]");
  for (const item of items) {
    item.removeAttribute("data-fit");
    item.style.maxWidth = "";
    if (item.hasAttribute("data-fit-title")) {
      item.removeAttribute("title");
      item.removeAttribute("data-fit-title");
    }
  }
  root.querySelectorAll("[data-toolbar-capsule][data-fit]").forEach((capsule) => capsule.removeAttribute("data-fit"));
  more?.removeAttribute("data-shown");
  if (!items.length) return;
  root.setAttribute("data-fitted", "");
  const room = root.offsetWidth;
  const before = [root.style.width, root.style.maxWidth, root.style.flex];
  root.style.width = "max-content";
  root.style.maxWidth = "none";
  root.style.flex = "0 0 auto";
  const words = Array.from(root.querySelectorAll("[data-toolbar-capsule]")).filter((capsule) => !capsule.querySelector(CONTROL) && capsule.offsetWidth > LEAST);
  words.forEach((capsule) => capsule.style.maxWidth = `${LEAST}px`);
  const over = () => root.offsetWidth - room;
  if (room > 0 && over() > 0) {
    const rank = (item) => Number(item.getAttribute("data-toolbar-priority") ?? 0);
    const order = items.map((item, at) => ({ item, at })).sort((a, b) => rank(a.item) - rank(b.item) || b.at - a.at).map((each) => each.item);
    const cut = [];
    for (const item of order) {
      if (over() <= 0) break;
      if (!item.hasAttribute("data-toolbar-truncate")) continue;
      const width = item.offsetWidth;
      if (width <= LEAST) continue;
      item.style.maxWidth = `${Math.max(LEAST, width - over())}px`;
      cut.push(item);
    }
    const mayLeave = order.filter((item) => item.hasAttribute("data-toolbar-priority"));
    for (const item of mayLeave) {
      if (over() <= 0) break;
      if (!item.hasAttribute("data-toolbar-icon")) continue;
      item.setAttribute("data-fit", "icon");
      item.style.maxWidth = "";
      if (!item.title) {
        item.title = item.getAttribute("data-toolbar-fit");
        item.setAttribute("data-fit-title", "");
      }
    }
    if (more && over() > 0 && mayLeave.length) {
      more.setAttribute("data-shown", "");
      for (const item of mayLeave) {
        if (over() <= 0) break;
        item.setAttribute("data-fit", "more");
        const capsule = item.closest("[data-toolbar-capsule]");
        if (capsule && Array.from(capsule.querySelectorAll(CONTROL)).every((each) => each.getAttribute("data-fit") === "more")) capsule.setAttribute("data-fit", "more");
      }
    }
    for (const item of cut.reverse()) {
      if (over() >= 0 || !item.style.maxWidth) continue;
      item.style.maxWidth = `${parseFloat(item.style.maxWidth) - over()}px`;
    }
  }
  words.forEach((capsule) => capsule.style.maxWidth = "");
  [root.style.width, root.style.maxWidth, root.style.flex] = before;
}

export { fitToolbar };
//# sourceMappingURL=chunk-XNTXJ6KG.js.map
//# sourceMappingURL=chunk-XNTXJ6KG.js.map