"use client";
import { ROW, DEEPEST, INDENT, isFolder, rails } from '../../chunk-X2LE7TPM.js';
import { rowsOf, glide, shiftOf, EASE, MS, settle } from '../../chunk-KYDBWVBD.js';
import { prefersReducedMotion } from '../../chunk-LDSQY7D7.js';

// src/primitives/tree-drag.ts
var SURFACE = "rounded-xl border border-border bg-card";
function keepHeld(root, row, name, count, rtl, others = []) {
  const doc = root.ownerDocument;
  const make = (tag, className) => {
    const el = doc.createElement(tag);
    el.className = className;
    return el;
  };
  const node = make("div", "yunui-tree-held");
  node.setAttribute("aria-hidden", "true");
  const body = make("div", "yunui-tree-held-body");
  for (let i = Math.min(2, count - 1); i > 0; i--) {
    const under = make("div", `yunui-tree-held-under ${SURFACE}`);
    const x = (rtl ? -4 : 4) * i;
    under.style.translate = `${x}px ${4 * i}px`;
    body.append(under);
    if (others[i - 1] !== void 0 && !prefersReducedMotion()) under.animate?.([{ translate: `0 ${others[i - 1]}px` }, { translate: `${x}px ${4 * i}px` }], { duration: MS, easing: EASE });
  }
  const card = make("div", `yunui-tree-held-card shadow-raised text-ui font-medium text-foreground ${SURFACE}`);
  card.append(make("span", "yunui-tree-held-line"));
  const icon = row.querySelector("[data-icon]")?.cloneNode(true);
  if (icon) {
    icon.classList.add("yunui-tree-held-icon");
    for (const drawing of icon.querySelectorAll("svg")) drawing.classList.add("yunui-tree-held-glyph");
    card.append(icon);
  }
  const text = make("span", "min-w-0 truncate");
  text.textContent = name;
  card.append(text);
  if (count > 1) {
    const many = make("span", "shrink-0 text-xs font-normal tabular-nums text-muted-foreground");
    many.textContent = String(count);
    card.append(many);
  }
  body.append(card);
  node.append(body);
  root.append(node);
  const from = (row.querySelector("[data-icon]") ?? row.querySelector("[data-name]") ?? row).getBoundingClientRect();
  const box = row.getBoundingClientRect();
  node.style.height = `${box.height}px`;
  node.style.maxWidth = `${Math.min(280, box.width * 0.85)}px`;
  const zero = node.getBoundingClientRect();
  const pad = 14;
  const left = (rtl ? from.right + pad - zero.width : from.left - pad) - zero.left;
  const top = box.top - zero.top;
  let at = { x: 0, y: 0 };
  const place = (dx, dy) => `translate(${left + dx}px, ${top + dy}px)`;
  const follow = (dx, dy) => {
    at = { x: dx, y: dy };
    node.style.transform = place(dx, dy);
  };
  follow(0, 0);
  const width = node.offsetWidth;
  const aside = (by) => {
    body.style.translate = by ? `${by}px 0` : "";
  };
  let timer;
  const remove = () => {
    window.clearTimeout(timer);
    node.remove();
  };
  return {
    node,
    follow,
    aside,
    box: () => {
      const x = zero.left + left + at.x;
      const y = zero.top + top + at.y;
      return { left: x, right: x + width, top: y, bottom: y + box.height };
    },
    into: (folder) => {
      node.toggleAttribute("data-into", !!folder);
      const name2 = folder?.querySelector("[data-name] .invisible")?.getBoundingClientRect();
      if (!name2) return aside(0);
      const card2 = node.getBoundingClientRect();
      const room = folder.getBoundingClientRect();
      const by = rtl ? Math.min(0, Math.max(name2.left - 10 - card2.right, room.left - card2.left)) : Math.max(0, Math.min(name2.right + 10 - card2.left, room.right - card2.right));
      aside(by);
    },
    leave: (dx, dy, shrink, done) => {
      const finish = () => {
        remove();
        done();
      };
      if (prefersReducedMotion()) return finish();
      node.setAttribute("data-landing", "");
      node.removeAttribute("data-into");
      aside(0);
      const was = place(at.x, at.y);
      node.style.transform = place(dx, dy);
      node.animate?.([{ transform: was }, { transform: place(dx, dy) }], { duration: MS, easing: EASE });
      if (shrink) body.animate?.([{ transform: "none", opacity: 1 }, { transform: "scale(0.4)", opacity: 0 }], { duration: MS, easing: EASE, fill: "forwards" });
      timer = window.setTimeout(finish, MS);
    },
    remove
  };
}
function beginDrag({ id, row, pointer, x0, y0, live, list, scroller, line, dragged, self, dropped }) {
  const rtl = getComputedStyle(list).direction === "rtl";
  const [stem, twig, through] = [".yunui-tree-drop-stem", ".yunui-tree-drop-twig", ".yunui-tree-drop-through"].map((name) => line.querySelector(name));
  const height = row.offsetHeight || ROW;
  const rowX = parseFloat(getComputedStyle(row)[rtl ? "paddingRight" : "paddingLeft"]) - Math.min(live.current.all.get(id).depth, DEEPEST) * INDENT || 14;
  let x = x0;
  let y = y0;
  let grip = 0;
  let held = null;
  let ids = [];
  let carried = /* @__PURE__ */ new Set();
  let stays = [];
  let place = /* @__PURE__ */ new Map();
  let slot = 0;
  let into = null;
  let target = null;
  let wait = null;
  let frame = 0;
  let landing = null;
  let over = false;
  const rowOf = (one) => rowsOf(list).find((node) => node.dataset.id === one);
  const shift = (one) => {
    const index = live.current.at.get(one);
    const stay = place.get(one);
    if (index === void 0 || stay === void 0) return 0;
    const closed = into !== null && slot > (place.get(into) ?? 0);
    return (stay + (!closed && stay >= slot ? 1 : 0) - index) * height;
  };
  const apply = (instant = false) => {
    for (const node of rowsOf(list)) {
      const one = node.dataset.id;
      const gone = carried.has(one);
      node.toggleAttribute("data-moving", gone);
      node.toggleAttribute("data-drop-into", one === into);
      node.toggleAttribute("data-waiting", one === wait?.id);
      if (gone) continue;
      const to = shift(one);
      if (node.dataset.shift !== String(to)) {
        node.dataset.shift = String(to);
        glide(node, instant ? to : shiftOf(node), to);
      }
    }
  };
  const sort = () => {
    const { rows, all } = live.current;
    const set = new Set(ids);
    const under = /* @__PURE__ */ new Set();
    for (const { node, parent } of rows) if (set.has(node.id) || parent !== null && under.has(parent)) under.add(node.id);
    carried = under;
    stays = rows.filter((one) => !under.has(one.node.id) && all.has(one.node.id));
    place = new Map(stays.map((one, i) => [one.node.id, i]));
  };
  const unwait = () => {
    if (!wait) return;
    window.clearTimeout(wait.timer);
    rowOf(wait.id)?.removeAttribute("data-waiting");
    wait = null;
  };
  const showLine = (depth, parent = null) => {
    const was = !line.hidden;
    line.hidden = depth === null;
    if (depth === null) return;
    const side = rtl ? -1 : 1;
    const level = Math.min(depth, DEEPEST);
    const drawn = (i) => i + (i >= slot ? 1 : 0);
    const top = parent === null ? 0 : drawn(place.get(parent)) + 1;
    let last = slot;
    stays.forEach((one, i) => {
      if (one.parent === parent) last = Math.max(last, drawn(i));
    });
    const glides = stem.style.transition;
    const all = [stem, twig];
    if (!was) for (const one of all) one.style.transition = "none";
    const across = `calc(var(--row-x) * ${side} + ${side * (7 + (level - 1) * INDENT)}px)`;
    const from = parent === null ? slot : top;
    stem.style.transform = `translate(${across}, ${from * height}px)`;
    stem.style.height = `${(parent === null ? 1 : last + 1 - from) * height}px`;
    twig.style.transform = `translate(${across}, ${slot * height + height / 2}px)`;
    through.style.transform = `translateY(${slot * height}px)`;
    through.style.setProperty("--rails", rails((stays[slot - 1]?.rails ?? 0) & (stays[slot]?.rails ?? 0)));
    const view = list.getBoundingClientRect();
    const start = (rtl ? view.right : view.left) + side * (rowX + 7 + (level - 1) * INDENT);
    const under = view.top + slot * height + height / 2;
    const copy = held.box();
    const lies = copy.top < under && copy.bottom > under && (rtl ? copy.right > start - 20 && copy.left < start : copy.left < start + 20 && copy.right > start);
    held.aside(lies ? start + side * 20 - (rtl ? copy.right : copy.left) : 0);
    if (!was) {
      void line.offsetWidth;
      for (const one of all) one.style.transition = glides;
    }
  };
  const hurry = (on) => {
    stem.style.transition = twig.style.transition = on ? "none" : "";
  };
  const aim = () => {
    const { open, all, moveTo } = live.current;
    const box = list.getBoundingClientRect();
    const centre = (y - grip + height / 2 - box.top) / height;
    const v = Math.max(0, Math.min(stays.length, Math.floor(centre)));
    const part = Math.max(0, Math.min(0.999, centre - v));
    let folder = null;
    if (centre >= stays.length + 1) slot = stays.length;
    else if (v !== slot && centre >= 0) {
      const k = v < slot ? v : v - 1;
      const one = stays[k];
      const edge = one && isFolder(one.node) ? 0.25 : 0.5;
      if (one && isFolder(one.node) && part >= 0.25 && part <= 0.75 && moveTo(ids, one.node.id, one.node.children?.length ?? 0)?.stays === false) folder = one;
      else if (k >= slot && part >= 1 - edge) slot = k + 1;
      else if (k < slot && part < edge) slot = k;
    } else if (centre < 0) slot = 0;
    into = folder?.node.id ?? null;
    held?.into(folder ? rowOf(folder.node.id) ?? null : null);
    if (folder) {
      target = moveTo(ids, folder.node.id, folder.node.children?.length ?? 0).move;
      if (!open.has(folder.node.id) && wait?.id !== folder.node.id) {
        unwait();
        const node = folder.node;
        wait = { id: node.id, timer: window.setTimeout(() => {
          unwait();
          live.current.setFolder(node, true);
        }, 700) };
      }
      showLine(null);
    } else {
      unwait();
      const above = stays[slot - 1];
      const below = stays[slot];
      const most = above ? above.depth + (isFolder(above.node) && open.has(above.node.id) ? 1 : 0) : 0;
      const least = Math.min(below?.depth ?? 0, most);
      const depth = Math.max(least, Math.min(most, all.get(id).depth + Math.round((x - x0) * (rtl ? -1 : 1) / INDENT)));
      let parent = null;
      let before2 = 0;
      if (above && depth > above.depth) parent = above.node.id;
      else if (above) {
        let entry = above;
        while (entry.depth > depth) entry = all.get(entry.parent);
        parent = entry.parent;
        before2 = entry.index + 1;
      }
      const to = moveTo(ids, parent, before2);
      target = to && !to.stays ? to.move : null;
      showLine(to ? depth : null, parent);
    }
    apply();
  };
  const autoScroll = () => {
    frame = 0;
    const box = scroller.getBoundingClientRect();
    const edge = 32;
    const by = y < box.top + edge ? -Math.ceil((box.top + edge - y) / 4) : y > box.bottom - edge ? Math.ceil((y - box.bottom + edge) / 4) : 0;
    const was = scroller.scrollTop;
    if (by) scroller.scrollTop += Math.max(-12, Math.min(12, by));
    if (scroller.scrollTop === was) return;
    hurry(true);
    aim();
    frame = requestAnimationFrame(autoScroll);
  };
  const drawnRows = typeof MutationObserver === "undefined" ? null : new MutationObserver(() => apply(true));
  const lift = () => {
    const { moving, all } = live.current;
    ids = moving(id);
    sort();
    slot = live.current.rows.slice(0, live.current.at.get(id)).filter((one) => !carried.has(one.node.id)).length;
    grip = y0 - row.getBoundingClientRect().top;
    const top = row.getBoundingClientRect().top;
    held = keepHeld(scroller, row, all.get(id).node.label, ids.length, rtl, ids.filter((one) => one !== id).slice(0, 2).map((one) => rowOf(one)?.getBoundingClientRect().top ?? top).map((y2) => y2 - top));
    dragged.current = true;
    list.setAttribute("data-dragging", "");
    scroller.setPointerCapture?.(pointer);
    drawnRows?.observe(list, { childList: true, subtree: true });
  };
  const unhear = () => {
    cancelAnimationFrame(frame);
    drawnRows?.disconnect();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", cancel);
    window.removeEventListener("keydown", keys, true);
    window.removeEventListener("selectstart", still);
  };
  const release = () => {
    const tops = /* @__PURE__ */ new Map();
    for (const node of rowsOf(list)) {
      const index = live.current.at.get(node.dataset.id);
      if (index !== void 0) tops.set(node.dataset.id, index * height + shiftOf(node));
      node.removeAttribute("data-drop-into");
      node.removeAttribute("data-waiting");
      delete node.dataset.shift;
    }
    unwait();
    showLine(null);
    list.removeAttribute("data-dragging");
    setTimeout(() => {
      dragged.current = false;
    }, 0);
    return tops;
  };
  const show = () => {
    for (const node of rowsOf(list)) node.removeAttribute("data-moving");
    over = true;
    if (self.current === session) self.current = null;
  };
  const fly = () => {
    const { at, all, rows } = live.current;
    const first = ids[0];
    const from = before.get(id) ?? 0;
    const index = at.get(id) ?? at.get(first);
    const box = list.getBoundingClientRect();
    const start = box.top + from * height;
    let to = index;
    let shrink = false;
    if (to === void 0) {
      for (let up2 = all.get(first)?.parent ?? null; up2 !== null && to === void 0; up2 = all.get(up2).parent) to = at.get(up2);
      shrink = true;
    }
    const depth = shrink ? 0 : (rows[to]?.depth ?? 0) - (before.depth ?? 0);
    held?.leave((rtl ? -1 : 1) * depth * INDENT, box.top + (to ?? from) * height - (before.top ?? start), shrink, show);
  };
  const before = { top: 0, depth: 0, get: (_) => 0 };
  const home = () => {
    const tops = release();
    const { at } = live.current;
    for (const node of rowsOf(list)) {
      const index = at.get(node.dataset.id);
      if (index !== void 0 && !carried.has(node.dataset.id)) glide(node, tops.get(node.dataset.id) - index * height, 0);
    }
    fly();
  };
  const end = (commit) => {
    unhear();
    if (!held) {
      over = true;
      if (self.current === session) self.current = null;
      return;
    }
    if (!commit || !target) return home();
    landing = { move: target, tops: release() };
    live.current.commitMove(target, false);
    dropped();
  };
  const move = (e) => {
    if (e.pointerId !== pointer) return;
    x = e.clientX;
    y = e.clientY;
    if (!held) {
      if (Math.hypot(x - x0, y - y0) < 5) return;
      before.top = row.getBoundingClientRect().top;
      before.depth = live.current.all.get(id).depth;
      const index = live.current.at.get(id);
      before.get = () => index;
      lift();
    }
    held.follow(x - x0, y - y0);
    hurry(false);
    aim();
    if (!frame) frame = requestAnimationFrame(autoScroll);
  };
  const up = (e) => {
    if (e.pointerId === pointer) end(true);
  };
  const cancel = (e) => {
    if (e.pointerId === pointer) end(false);
  };
  const keys = (e) => {
    if (e.key !== "Escape" || !held) return;
    e.preventDefault();
    e.stopPropagation();
    end(false);
  };
  const still = (e) => e.preventDefault();
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", cancel);
  window.addEventListener("keydown", keys, true);
  window.addEventListener("selectstart", still);
  const session = {
    drawn: (was) => {
      if (over || !held) return false;
      if (landing) {
        const { move: asked, tops: tops2 } = landing;
        landing = null;
        const { all, at } = live.current;
        const taken = asked.ids.every((one, i) => all.get(one)?.parent === asked.parentId && all.get(one).index === asked.index + i);
        carried = new Set(rowsOf(list).map((node) => node.dataset.id).filter((one) => asked.ids.includes(one)));
        for (const node of rowsOf(list)) node.toggleAttribute("data-moving", carried.has(node.dataset.id));
        for (const one of carried) tops2.delete(one);
        settle(list, tops2, at, height);
        if (!taken) ids = asked.ids;
        fly();
        return true;
      }
      if (!was) return true;
      const tops = /* @__PURE__ */ new Map();
      for (const node of rowsOf(list)) {
        const index = was.get(node.dataset.id);
        if (index !== void 0) tops.set(node.dataset.id, index * height + shiftOf(node));
        delete node.dataset.shift;
      }
      const front = stays[slot]?.node.id;
      sort();
      slot = front === void 0 ? stays.length : place.get(front) ?? slot;
      for (const node of rowsOf(list)) {
        node.toggleAttribute("data-moving", carried.has(node.dataset.id));
        node.dataset.shift = String(shift(node.dataset.id));
      }
      settle(list, tops, live.current.at, height, shift);
      aim();
      return true;
    },
    stop: () => {
      unhear();
      if (held) {
        release();
        held.remove();
        for (const node of rowsOf(list)) {
          node.style.transform = "";
          node.removeAttribute("data-moving");
        }
      }
      over = true;
      if (self.current === session) self.current = null;
    }
  };
  return session;
}

export { beginDrag };
//# sourceMappingURL=tree-drag.js.map
//# sourceMappingURL=tree-drag.js.map