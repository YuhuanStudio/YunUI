"use client";
import { rowsOf, shiftOf, settle, leave } from './chunk-KYDBWVBD.js';
import { isFolder, rails, DEEPEST, ROW } from './chunk-XZQHODX5.js';
import { ContextMenu } from './chunk-4D5ZP6WL.js';
import { onDemand } from './chunk-ZKCJNDIN.js';
import { StateMessage } from './chunk-GA6GKSEF.js';
import { mirrorKey } from './chunk-7NZQUPSB.js';
import { WINDOW_FROM, toBlocks, RowBlock, WINDOW_BLOCK } from './chunk-N7EHUB5B.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { useOffScreen } from './chunk-LELREKYN.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { MiddleCut } from './chunk-6BNSBWFM.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { useDirection } from '@radix-ui/react-direction';
import { ChevronRight, GripVertical } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var fetchDrag = /* @__PURE__ */ onDemand(() => import('./parts/primitives/tree-drag.js'));
var WORDS = {
  empty: "Nothing here",
  emptyFolder: "Empty",
  loading: "Loading",
  failed: "Could not load",
  rename: (name) => `New name for ${name}`,
  move: (name) => `Move ${name}`,
  holds: (count) => `${count} chosen`,
  moved: (name, folder, position) => `${name} moved to ${folder ?? "the top"}, position ${position}.`,
  menu: "Context menu"
};
function moveTreeNodes(nodes, { ids, parentId, index }) {
  const taken = /* @__PURE__ */ new Map();
  const without = (list) => list.flatMap((node) => {
    const next = node.children ? { ...node, children: without(node.children) } : node;
    if (!ids.includes(node.id)) return [next];
    taken.set(node.id, next);
    return [];
  });
  const rest = without(nodes);
  const moved = ids.flatMap((id) => taken.get(id) ?? []);
  const put = (list) => [...list.slice(0, index), ...moved, ...list.slice(index)];
  if (parentId === null) return put(rest);
  const into = (list) => list.map((node) => node.id === parentId ? { ...node, children: put(node.children ?? []) } : node.children ? { ...node, children: into(node.children) } : node);
  return into(rest);
}
function useIds(given, initial, onChange) {
  const [own, setOwn] = React.useState(initial ?? []);
  const ids = given ?? own;
  const set = React.useMemo(() => new Set(ids), [ids]);
  const latest = React.useRef(ids);
  latest.current = ids;
  const write = (next) => {
    if (next.length === latest.current.length && next.every((id, i) => latest.current[i] === id)) return;
    latest.current = next;
    setOwn(next);
    onChange?.(next);
  };
  return [set, latest, write];
}
var Row = /* @__PURE__ */ React.memo(function Row2({ node, depth, branches, position, size, open, selected, stop, joinBefore, joinAfter, holds, loading, failed, renaming, movable, words, done }) {
  const folder = isFolder(node);
  const line = React.useRef(null);
  const offScreen = useOffScreen(line, loading, true);
  const empty = open && folder && !loading && !failed && node.children?.length === 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "treeitem",
      "data-id": node.id,
      "aria-level": depth + 1,
      "aria-posinset": position,
      "aria-setsize": size,
      "aria-expanded": folder ? open : void 0,
      "aria-selected": selected,
      "aria-disabled": node.disabled || void 0,
      "aria-busy": loading || void 0,
      tabIndex: stop ? 0 : -1,
      "data-join-before": joinBefore ? "" : void 0,
      "data-join-after": joinAfter ? "" : void 0,
      className: cn("nav-item yunui-tree-row", selected && "active", node.disabled && "text-muted-foreground"),
      style: { "--nav-depth": Math.min(depth, DEEPEST), "--rails": rails(branches) },
      children: [
        /* @__PURE__ */ jsx("span", { ref: line, className: "nav-state-indicator", "aria-hidden": "true", "data-active": selected ? "true" : "false", "data-running": loading ? "true" : void 0, "data-holds": !selected && holds ? "" : void 0, "data-offscreen": offScreen ? "" : void 0 }),
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", "data-twist": folder ? "" : void 0, className: "yunui-tree-twist", children: folder && /* @__PURE__ */ jsx(ChevronRight, { className: cn("size-3.5 transition-transform duration-(--dur-fast) motion-reduce:transition-none", open ? "rotate-90" : "rtl:-scale-x-100") }) }),
        node.icon != null && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", "data-icon": "", className: "flex shrink-0 text-muted-foreground [&_svg]:size-3.5", children: node.icon }),
        renaming ? /* @__PURE__ */ jsx(Rename, { name: node.label, label: words.rename(node.label), folder, done: (name) => done(node.id, name) }) : (
          // a name that does not fit is cut in the middle: its ending is what tells files apart
          /* @__PURE__ */ jsx("span", { "data-name": "", dir: "ltr", className: "flex min-w-0 flex-1 [[dir=rtl]_&]:justify-end", onPointerEnter: nameIfCut, children: /* @__PURE__ */ jsx(MiddleCut, { text: node.label, tail: endOf(node.label), title: "", className: "min-w-0" }) })
        ),
        loading && /* @__PURE__ */ jsx("span", { className: "sr-only", children: words.loading }),
        failed ? /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-1.5 text-xs font-normal text-soft", children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "size-1.5 rounded-full bg-(--error)" }),
          words.failed
        ] }) : empty ? /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs font-normal text-muted-foreground", children: words.emptyFolder }) : holds > 1 ? /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs font-normal tabular-nums text-muted-foreground", children: words.holds(holds) }) : holds === 1 ? /* @__PURE__ */ jsx("span", { className: "sr-only", children: words.holds(1) }) : node.meta != null ? /* @__PURE__ */ jsx("bdi", { className: "shrink-0 text-xs font-normal tabular-nums text-muted-foreground", children: node.meta }) : null,
        node.actions != null && !renaming && /* @__PURE__ */ jsx("span", { "data-actions": "", "data-native-menu": "", className: "yunui-tree-actions", onClick: apart, onDoubleClick: apart, onPointerDown: apart, onKeyDown: apart, children: node.actions }),
        movable && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", "data-grip": "", className: "yunui-tree-grip", title: words.move(node.label), children: /* @__PURE__ */ jsx(GripVertical, { className: "size-3.5" }) })
      ]
    }
  );
});
var apart = (event) => event.stopPropagation();
var endOf = (name) => {
  const dot = name.lastIndexOf(".");
  return dot > 0 && name.length - dot <= 8 ? name.length - dot + 3 : 6;
};
var nameIfCut = (event) => {
  const el = event.currentTarget;
  const cut = el.querySelector("[title] > [aria-hidden] + [aria-hidden]")?.textContent?.includes("\u2026");
  if (cut) el.title = el.querySelector(".sr-only")?.textContent ?? "";
  else el.removeAttribute("title");
};
function Rename({ name, label, folder, done }) {
  const field = React.useRef(null);
  const over = React.useRef(false);
  const finish = (value) => {
    if (over.current) return;
    over.current = true;
    done(value);
  };
  React.useEffect(() => {
    const timer = setTimeout(() => {
      field.current?.focus({ preventScroll: true });
      const dot = folder ? -1 : name.lastIndexOf(".");
      field.current?.setSelectionRange(0, dot > 0 ? dot : name.length);
    }, 0);
    return () => clearTimeout(timer);
  }, [name, folder]);
  return /* @__PURE__ */ jsx(
    "input",
    {
      ref: field,
      defaultValue: name,
      "aria-label": label,
      spellCheck: false,
      autoComplete: "off",
      "data-native-menu": "",
      className: "-mx-1 h-6 min-w-0 flex-1 rounded-md bg-muted px-1 text-ui font-medium text-foreground outline-none pointer-coarse:text-base",
      onKeyDown: (event) => {
        event.stopPropagation();
        if (isComposingKey(event)) return;
        if (event.key === "Enter") {
          event.preventDefault();
          finish(event.currentTarget.value);
        } else if (event.key === "Escape") {
          event.preventDefault();
          finish(null);
        }
      },
      onClick: (event) => event.stopPropagation(),
      onDoubleClick: (event) => event.stopPropagation(),
      onBlur: (event) => finish(event.currentTarget.value)
    }
  );
}
var Tree = /* @__PURE__ */ React.forwardRef(function Tree2({ nodes, expanded, defaultExpanded, onExpandedChange, selected, defaultSelected, onSelectedChange, selectionMode = "single", onActivate, onLoadChildren, onRename, renaming: givenRenaming, onRenamingChange, onMove, canMove, menu, maxHeight, labels, className, style, onKeyDown, onClick, onDoubleClick, onPointerDown, onFocus, ...props }, ref) {
  const words = mergeLabels(WORDS, labels);
  const wordsKept = React.useRef(words);
  if (labels && Object.keys(words).some((key) => typeof words[key] === "string" && words[key] !== wordsKept.current[key])) wordsKept.current = words;
  const direction = useDirection();
  const [open, openIds, setOpen] = useIds(expanded, defaultExpanded, onExpandedChange);
  const [chosen, chosenIds, setChosen] = useIds(selected, defaultSelected, onSelectedChange);
  const all = React.useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    const walk = (list2, parent, depth, passing) => list2.forEach((node, index) => {
      const own = depth > 0 && depth <= DEEPEST ? passing | 1 << depth - 1 : passing;
      map.set(node.id, { node, parent, depth, index, size: list2.length, rails: own });
      if (node.children) walk(node.children, node.id, depth + 1, index === list2.length - 1 ? passing : own);
    });
    walk(nodes, null, 0, 0);
    return map;
  }, [nodes]);
  const rows = React.useMemo(() => {
    const out = [];
    const walk = (list2) => list2.forEach((node) => {
      out.push(all.get(node.id));
      if (node.children && open.has(node.id)) walk(node.children);
    });
    walk(nodes);
    return out;
  }, [nodes, all, open]);
  const at = React.useMemo(() => new Map(rows.map((row, i) => [row.node.id, i])), [rows]);
  const holds = React.useMemo(() => {
    const count = /* @__PURE__ */ new Map();
    for (const id of chosen) {
      let outer = null;
      for (let up = all.get(id)?.parent ?? null; up !== null; up = all.get(up).parent) if (!open.has(up)) outer = up;
      if (outer !== null) count.set(outer, (count.get(outer) ?? 0) + 1);
    }
    return count;
  }, [chosen, open, all]);
  const [cursor, setCursor] = React.useState(null);
  const stop = cursor !== null && at.has(cursor) ? cursor : rows.find((row) => chosen.has(row.node.id))?.node.id ?? rows[0]?.node.id;
  const anchor = React.useRef(null);
  const root = React.useRef(null);
  const list = React.useRef(null);
  React.useImperativeHandle(ref, () => root.current);
  const wantFocus = React.useRef(false);
  const rowOf = (id) => Array.from(list.current?.querySelectorAll("[role=treeitem]") ?? []).find((row) => row.dataset.id === id);
  const go = (id) => {
    wantFocus.current = true;
    setCursor(id);
    const row = rowOf(id);
    if (row) {
      row.focus({ preventScroll: true });
      row.scrollIntoView?.({ block: "nearest" });
      wantFocus.current = false;
    }
  };
  useIsomorphicLayoutEffect(() => {
    if (!wantFocus.current || cursor === null) return;
    const row = rowOf(cursor);
    if (!row) return;
    wantFocus.current = false;
    row.focus({ preventScroll: true });
    row.scrollIntoView?.({ block: "nearest" });
  });
  const [loading, setLoading] = React.useState(() => /* @__PURE__ */ new Set());
  const [failed, setFailed] = React.useState(() => /* @__PURE__ */ new Set());
  const asked = React.useRef(/* @__PURE__ */ new Set());
  const mark = (set, id, on) => set((now) => {
    if (now.has(id) === on) return now;
    const next = new Set(now);
    if (on) next.add(id);
    else next.delete(id);
    return next;
  });
  const load = (node) => {
    if (!node.hasChildren || node.children || asked.current.has(node.id) || !onLoadChildren) return;
    asked.current.add(node.id);
    mark(setFailed, node.id, false);
    mark(setLoading, node.id, true);
    const fail = () => {
      asked.current.delete(node.id);
      mark(setLoading, node.id, false);
      mark(setFailed, node.id, true);
    };
    try {
      void Promise.resolve(onLoadChildren(node)).catch(fail);
    } catch {
      fail();
    }
  };
  React.useEffect(() => {
    for (const id of open) {
      const entry = all.get(id);
      if (entry && !failed.has(id)) load(entry.node);
    }
  }, [open, all]);
  const setFolder = (node, next) => {
    if (!isFolder(node)) return;
    if (failed.has(node.id)) {
      mark(setFailed, node.id, false);
      next = true;
    }
    if (next) load(node);
    const ids = openIds.current;
    if (ids.includes(node.id) !== next) setOpen(next ? [...ids, node.id] : ids.filter((id) => id !== node.id));
  };
  const allowed = (id) => !all.get(id)?.node.disabled;
  const choose = (id, how) => {
    if (selectionMode === "none" || !allowed(id)) return;
    if (selectionMode === "single" || how === "one") {
      anchor.current = id;
      return setChosen([id]);
    }
    if (how === "toggle") {
      anchor.current = id;
      const ids = chosenIds.current;
      return setChosen(ids.includes(id) ? ids.filter((one) => one !== id) : [...ids, id]);
    }
    const from = at.get(anchor.current ?? id) ?? at.get(id);
    const to = at.get(id);
    setChosen(rows.slice(Math.min(from, to), Math.max(from, to) + 1).map((row) => row.node.id).filter(allowed));
  };
  const [ownRenaming, setOwnRenaming] = React.useState(null);
  const renaming = givenRenaming !== void 0 ? givenRenaming : ownRenaming;
  const setRenaming = (id) => {
    setOwnRenaming(id);
    onRenamingChange?.(id);
  };
  const actions = React.useRef({ done: (_, __) => {
  } });
  actions.current.done = (id, name) => {
    const before2 = all.get(id)?.node.label;
    const inside2 = list.current?.contains(list.current.getRootNode().activeElement);
    setRenaming(null);
    const clean = name?.trim();
    if (clean && clean !== before2) onRename?.(id, clean);
    if (inside2) {
      wantFocus.current = true;
      setCursor(id);
    }
  };
  const done = React.useCallback((id, name) => actions.current.done(id, name), []);
  const [said, setSaid] = React.useState("");
  const inside = (id, ids) => {
    for (let up = id; up !== null; up = all.get(up)?.parent ?? null) if (ids.has(up)) return true;
    return false;
  };
  const moving = (id) => {
    const ids = chosen.has(id) ? Array.from(chosen).filter((one) => all.has(one) && allowed(one)) : [id];
    const set = new Set(ids);
    return ids.filter((one) => !inside(all.get(one).parent ?? "", set)).sort((a, b) => (at.get(a) ?? 0) - (at.get(b) ?? 0));
  };
  const childrenOf = (parent) => parent === null ? nodes : all.get(parent)?.node.children ?? [];
  const moveTo = (ids, parentId, before2) => {
    const set = new Set(ids);
    if (parentId !== null && inside(parentId, set)) return null;
    const siblings = childrenOf(parentId);
    const index = before2 - siblings.slice(0, before2).filter((node) => set.has(node.id)).length;
    const move = { ids, parentId, index };
    const stays = ids.every((id, i) => all.get(id).parent === parentId && all.get(id).index === index + i);
    return !stays && canMove && !canMove(move) ? null : { move, stays };
  };
  const commitMove = (move, openInto) => {
    if (move.parentId !== null && openInto) setFolder(all.get(move.parentId).node, true);
    onMove?.(move);
    setSaid(words.moved(move.ids.map((id) => all.get(id).node.label).join(", "), move.parentId === null ? null : all.get(move.parentId).node.label, move.index + 1));
  };
  const moveByKey = (id, key) => {
    if (!allowed(id)) return;
    const ids = moving(id);
    const first = all.get(ids[0]);
    const last = all.get(ids[ids.length - 1]);
    let to = null;
    if (key === "ArrowUp" && first.index > 0) to = moveTo(ids, first.parent, first.index - 1);
    else if (key === "ArrowDown" && last.parent === first.parent && last.index < last.size - 1) to = moveTo(ids, first.parent, last.index + 2);
    else if (key === "ArrowRight") {
      const before2 = childrenOf(first.parent)[first.index - 1];
      if (before2 && isFolder(before2) && (before2.children || !before2.hasChildren)) to = moveTo(ids, before2.id, before2.children?.length ?? 0);
    } else if (key === "ArrowLeft" && first.parent !== null) {
      const parent = all.get(first.parent);
      to = moveTo(ids, parent.parent, parent.index + 1);
    }
    if (!to || to.stays) return;
    carried.current = ids;
    commitMove(to.move, true);
    wantFocus.current = true;
    setCursor(id);
  };
  const live = React.useRef({ rows, at, open, moving, moveTo, commitMove, setFolder, all });
  live.current = { rows, at, open, moving, moveTo, commitMove, setFolder, all };
  const drag = React.useRef(null);
  React.useEffect(() => () => drag.current?.stop(), []);
  const dropLine = React.useRef(null);
  const dragged = React.useRef(false);
  const [, setDrops] = React.useState(0);
  React.useEffect(() => {
    if (onMove) void fetchDrag();
  }, [!onMove]);
  const startDrag = (event, row) => {
    const id = row.dataset.id;
    if (!allowed(id)) return;
    drag.current?.stop();
    const { pointerId: pointer, clientX: x0, clientY: y0 } = event;
    let up = false;
    const lifted = () => {
      up = true;
    };
    window.addEventListener("pointerup", lifted, { once: true });
    const begin = (found) => {
      window.removeEventListener("pointerup", lifted);
      if (!found || up || !row.isConnected) return;
      drag.current = found.beginDrag({
        id,
        row,
        pointer,
        x0,
        y0,
        live,
        list: list.current,
        scroller: root.current,
        line: dropLine.current,
        dragged,
        self: drag,
        dropped: () => setDrops((n) => n + 1)
      });
    };
    const ready = fetchDrag();
    if (ready.value) begin(ready.value);
    else void ready.then(begin);
  };
  const before = React.useRef(/* @__PURE__ */ new Map());
  const seen = React.useRef([]);
  const carried = React.useRef([]);
  useIsomorphicLayoutEffect(() => {
    const old = seen.current;
    seen.current = list.current ? rowsOf(list.current) : [];
    const changed = before.current !== at;
    const was = before.current;
    before.current = at;
    const session = drag.current;
    if (session?.drawn(changed ? was : null)) return;
    if (!changed || !list.current || !was.size) return;
    const height = ROW;
    const tops = /* @__PURE__ */ new Map();
    for (const node of rowsOf(list.current)) {
      const index = was.get(node.dataset.id);
      if (index !== void 0) tops.set(node.dataset.id, index * height + shiftOf(node));
    }
    if (!tops.size) return;
    settle(list.current, tops, at, height);
    leave(list.current, old.filter((node) => !at.has(node.dataset.id)).map((node) => ({ node, index: was.get(node.dataset.id) })).filter((one) => one.index !== void 0), height);
    for (const node of seen.current) {
      if (!carried.current.includes(node.dataset.id)) continue;
      node.setAttribute("data-lifted", "");
      window.setTimeout(() => node.removeAttribute("data-lifted"), 160);
    }
    carried.current = [];
  });
  const typed = React.useRef({ text: "", when: 0 });
  const keys = (event) => {
    onKeyDown?.(event);
    const row = event.target;
    if (event.defaultPrevented || row.getAttribute("role") !== "treeitem") return;
    const id = row.dataset.id;
    const i = at.get(id);
    if (i === void 0) return;
    const { node, parent } = rows[i];
    const key = mirrorKey(event.key, direction);
    const many = selectionMode === "multiple";
    const eat = () => event.preventDefault();
    if (event.altKey && onMove && /^Arrow/.test(key)) {
      eat();
      return moveByKey(id, key);
    }
    const step = (to) => {
      const next = rows[Math.max(0, Math.min(rows.length - 1, to))].node.id;
      if (event.shiftKey && many) {
        anchor.current ??= id;
        choose(next, "range");
      }
      go(next);
    };
    if (key === "ArrowDown") {
      eat();
      step(i + 1);
    } else if (key === "ArrowUp") {
      eat();
      step(i - 1);
    } else if (key === "Home") {
      eat();
      step(0);
    } else if (key === "End") {
      eat();
      step(rows.length - 1);
    } else if (key === "ArrowRight") {
      eat();
      if (!isFolder(node)) return;
      if (!open.has(id) || failed.has(id)) setFolder(node, true);
      else if (node.children?.length) go(node.children[0].id);
    } else if (key === "ArrowLeft") {
      eat();
      if (isFolder(node) && open.has(id)) setFolder(node, false);
      else if (parent !== null) go(parent);
    } else if (key === "Enter") {
      eat();
      if (isFolder(node)) setFolder(node, !open.has(id));
      if (!many) choose(id, "one");
      if (!node.disabled) onActivate?.(node);
    } else if (key === " " && !(typed.current.text && event.timeStamp - typed.current.when < 700)) {
      eat();
      choose(id, many ? "toggle" : "one");
    } else if (key === "F2" && onRename && !node.disabled) {
      eat();
      setRenaming(id);
    } else if (key.toLowerCase() === "a" && (event.ctrlKey || event.metaKey) && many) {
      eat();
      setChosen(rows.map((r) => r.node.id).filter(allowed));
    } else if (key === "*") {
      eat();
      const ids = childrenOf(parent).filter((one) => isFolder(one) && !open.has(one.id));
      ids.forEach(load);
      setOpen([...openIds.current, ...ids.map((one) => one.id)]);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && !isComposingKey(event)) {
      eat();
      const t = typed.current;
      t.text = (event.timeStamp - t.when < 700 ? t.text : "") + event.key.toLocaleLowerCase();
      t.when = event.timeStamp;
      const same = Array.from(t.text).every((c) => c === t.text[0]);
      const find = same ? t.text[0] : t.text;
      for (let k = same ? 1 : 0; k <= rows.length; k++) {
        const next = rows[(i + k) % rows.length].node;
        if (next.label.toLocaleLowerCase().startsWith(find)) return go(next.id);
      }
    }
  };
  const rowFrom = (target) => target.closest("[role=treeitem]");
  const press = (event) => {
    onClick?.(event);
    const row = rowFrom(event.target);
    if (event.defaultPrevented || !row || dragged.current || event.target.closest("input")) return;
    const id = row.dataset.id;
    const entry = all.get(id);
    if (!entry) return;
    const { node } = entry;
    go(id);
    if (event.target.closest("[data-twist]")) return setFolder(node, !open.has(id) || failed.has(id));
    if (event.target.closest("[data-grip]")) return;
    const many = selectionMode === "multiple";
    if (many && (event.metaKey || event.ctrlKey)) return choose(id, "toggle");
    if (many && event.shiftKey) return choose(id, "range");
    const native = event.nativeEvent;
    if (many && native.pointerType && native.pointerType !== "mouse" && !isFolder(node)) return choose(id, "toggle");
    choose(id, "one");
    if (isFolder(node)) setFolder(node, !open.has(id) || failed.has(id));
    if (!node.disabled) onActivate?.(node);
  };
  const rowMenu = (target) => {
    const id = rowFrom(target)?.dataset.id;
    const node = id === void 0 ? void 0 : all.get(id)?.node;
    return node ? menu?.(node, chosen.has(node.id) ? Array.from(chosen) : [node.id]) : null;
  };
  const draw = (row, i) => {
    const { node, depth } = row;
    const isChosen = chosen.has(node.id);
    const joined = (other) => isChosen && !!other && other.depth === depth && chosen.has(other.node.id);
    return /* @__PURE__ */ jsx(
      Row,
      {
        node,
        depth,
        branches: row.rails,
        position: row.index + 1,
        size: row.size,
        open: open.has(node.id),
        selected: selectionMode === "none" ? void 0 : isChosen,
        stop: node.id === stop,
        joinBefore: joined(rows[i - 1]),
        joinAfter: joined(rows[i + 1]),
        holds: holds.get(node.id) ?? 0,
        loading: loading.has(node.id) && node.children === void 0,
        failed: failed.has(node.id),
        renaming: renaming === node.id,
        movable: !!onMove && !node.disabled,
        words: wordsKept.current,
        done
      },
      node.id
    );
  };
  const windowed = rows.length >= WINDOW_FROM && (typeof window === "undefined" || typeof IntersectionObserver !== "undefined");
  const tree = /* @__PURE__ */ jsx(
    "div",
    {
      ref: root,
      role: "tree",
      "aria-multiselectable": selectionMode === "multiple" || void 0,
      "data-yunui": "tree",
      className: cn("yunui-tree w-full min-w-0 text-start", maxHeight !== void 0 && "overflow-y-auto overscroll-contain [overflow-anchor:none] [scrollbar-gutter:stable]", className),
      style: maxHeight === void 0 ? style : { maxHeight, ...style },
      ...props,
      onKeyDown: keys,
      onClick: press,
      onDoubleClick: (event) => {
        onDoubleClick?.(event);
        const row = rowFrom(event.target);
        if (!onRename || event.defaultPrevented || !row || !event.target.closest("[data-name]")) return;
        if (allowed(row.dataset.id)) setRenaming(row.dataset.id);
      },
      onPointerDown: (event) => {
        onPointerDown?.(event);
        const row = rowFrom(event.target);
        if (!onMove || event.defaultPrevented || !row || event.button !== 0 || !event.isPrimary) return;
        const target = event.target;
        if (target.closest("input, [data-twist]")) return;
        if (event.pointerType === "touch" && !target.closest("[data-grip]")) return;
        if (event.shiftKey || event.metaKey || event.ctrlKey) return;
        startDrag(event, row);
      },
      onFocus: (event) => {
        onFocus?.(event);
        const target = event.target;
        const row = target.getAttribute("role") === "treeitem" ? target : target.closest("[data-actions]") ? rowFrom(target) : null;
        if (row && row.dataset.id !== cursor) setCursor(row.dataset.id);
      },
      children: /* @__PURE__ */ jsxs("div", { ref: list, role: "presentation", className: "relative", children: [
        windowed ? toBlocks(rows).map((block, b) => /* @__PURE__ */ jsx(
          RowBlock,
          {
            listRef: maxHeight === void 0 ? page : root,
            count: block.length,
            estimate: ROW,
            startShown: b === 0,
            onShown: ignore,
            keep: block.some((row) => row.node.id === stop || row.node.id === renaming),
            children: () => block.map((row, i) => draw(row, b * WINDOW_BLOCK + i))
          },
          `${b}:${block.length}`
        )) : rows.map(draw),
        onMove && /* @__PURE__ */ jsxs("span", { ref: dropLine, hidden: true, "aria-hidden": "true", className: "yunui-tree-drop", children: [
          /* @__PURE__ */ jsx("span", { className: "yunui-tree-drop-through" }),
          /* @__PURE__ */ jsx("span", { className: "yunui-tree-drop-stem" }),
          /* @__PURE__ */ jsx("span", { className: "yunui-tree-drop-twig" })
        ] })
      ] })
    }
  );
  if (rows.length === 0) return /* @__PURE__ */ jsx(StateMessage, { size: "panel", title: words.empty, className });
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    menu ? /* @__PURE__ */ jsx(ContextMenu, { menu: rowMenu, labels: { menu: words.menu }, children: tree }) : tree,
    onMove && /* @__PURE__ */ jsx("span", { role: "status", className: "sr-only", children: said })
  ] });
});
var ignore = () => {
};
var page = { current: null };

export { Tree, moveTreeNodes };
//# sourceMappingURL=chunk-M65XHXWF.js.map
//# sourceMappingURL=chunk-M65XHXWF.js.map