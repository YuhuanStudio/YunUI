"use client";
// src/workflow/layout.ts
function layoutWorkflow(steps, links, { width = 208, height = 72, heights, gapX = 24, gapY = 36 } = {}) {
  const ids = steps.map((step2) => step2.id);
  const children = new Map(ids.map((id) => [id, []]));
  const parents = new Map(ids.map((id) => [id, []]));
  for (const { from, to } of links) if (children.has(from) && children.has(to) && from !== to) children.get(from).push(to);
  const state = /* @__PURE__ */ new Map();
  const finished = [];
  const incoming = new Set(links.map((link) => link.to));
  for (const root of [...ids.filter((id) => !incoming.has(id)), ...ids]) {
    if (state.has(root)) continue;
    const stack = [[root, 0]];
    state.set(root, 1);
    while (stack.length) {
      const top = stack[stack.length - 1];
      const next = children.get(top[0])[top[1]++];
      if (next === void 0) {
        state.set(top[0], 2);
        finished.push(top[0]);
        stack.pop();
      } else if (state.get(next) !== 1) {
        parents.get(next).push(top[0]);
        if (!state.has(next)) {
          state.set(next, 1);
          stack.push([next, 0]);
        }
      }
    }
  }
  const rank = /* @__PURE__ */ new Map();
  finished.reverse();
  for (const id of finished) rank.set(id, Math.max(0, ...parents.get(id).map((parent) => (rank.get(parent) ?? 0) + 1)));
  const index = new Map(finished.map((id, i) => [id, i]));
  const row = finished.map((id) => rank.get(id));
  const up = finished.map(() => []);
  const down = finished.map(() => []);
  const join = (from, to) => {
    down[from].push(to);
    up[to].push(from);
  };
  for (const id of finished) {
    for (const child of children.get(id)) {
      if (!parents.get(child).includes(id)) continue;
      let from = index.get(id);
      for (let r = rank.get(id) + 1; r < rank.get(child); r++) {
        row.push(r);
        up.push([]);
        down.push([]);
        join(from, row.length - 1);
        from = row.length - 1;
      }
      join(from, index.get(child));
    }
  }
  const hung = down.map((list) => list.filter((child) => up[child].length === 1));
  const roots = row.map((_, i) => i).filter((i) => up[i].length !== 1).sort((a, b) => row[a] - row[b]);
  const byRow = row.map((_, i) => i).sort((a, b) => row[a] - row[b]);
  const step = width + gapX;
  const place = (order) => {
    const rel = new Array(row.length).fill(0);
    const outlines = [];
    for (let k = byRow.length - 1; k >= 0; k--) {
      const node = byRow[k];
      let acc;
      const at = [];
      for (const child of hung[node]) {
        const next = outlines[child];
        if (!acc) {
          acc = next;
          at.push(0);
          continue;
        }
        const a = acc.l.length;
        const b = next.l.length;
        let shift = -Infinity;
        for (let d = 0; d < Math.min(a, b); d++) shift = Math.max(shift, acc.r[a - 1 - d] + acc.off + step - next.l[b - 1 - d] - next.off);
        at.push(shift);
        if (a >= b) {
          for (let d = 0; d < b; d++) acc.r[a - 1 - d] = next.r[b - 1 - d] + next.off + shift - acc.off;
        } else {
          next.off += shift;
          for (let d = 0; d < a; d++) next.l[b - 1 - d] = acc.l[a - 1 - d] + acc.off - next.off;
          acc = next;
        }
      }
      const middle = at.length ? (at[0] + at[at.length - 1]) / 2 : 0;
      hung[node].forEach((child, i) => {
        rel[child] = at[i] - middle;
      });
      if (acc) acc.off -= middle;
      const outline = acc ?? { l: [], r: [], off: 0 };
      outline.l.push(-outline.off);
      outline.r.push(-outline.off);
      outlines[node] = outline;
    }
    const x2 = new Array(row.length);
    const taken = [];
    let right = -step;
    for (const root of order) {
      const tree = [[root, 0]];
      for (let i = 0; i < tree.length; i++) for (const child of hung[tree[i][0]]) tree.push([child, tree[i][1] + rel[child]]);
      let want = up[root].length ? up[root].reduce((sum, parent) => sum + x2[parent], 0) / up[root].length : NaN;
      if (Number.isNaN(want)) want = right === -step ? 0 : right + step - Math.min(...outlines[root].l.map((v) => v + outlines[root].off));
      const barred = [];
      for (const [node, offset] of tree) for (const other of taken[row[node]] ?? []) barred.push([x2[other] - offset - step, x2[other] - offset + step]);
      barred.sort((a, b) => a[0] - b[0]);
      let lo = -Infinity;
      let hi = -Infinity;
      for (const [from, to] of barred) {
        if (from >= hi - 0.5) {
          if (want > lo && want < hi) break;
          lo = from;
          hi = to;
        } else hi = Math.max(hi, to);
      }
      if (want > lo && want < hi) want = want - lo <= hi - want ? lo : hi;
      for (const [node, offset] of tree) {
        x2[node] = want + offset;
        right = Math.max(right, x2[node]);
        (taken[row[node]] ??= []).push(node);
      }
    }
    return x2;
  };
  const crossings = (x2) => {
    const between = [];
    for (let from = 0; from < row.length; from++) for (const to of down[from]) (between[row[from]] ??= []).push([x2[from], x2[to]]);
    let count = 0;
    for (const lines of between) {
      if (!lines) continue;
      lines.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) if (lines[j][1] < lines[i][1] - 0.5 && lines[j][0] > lines[i][0] + 0.5) count++;
    }
    return count;
  };
  let x = place(roots);
  let fewest = crossings(x);
  let trial = x;
  for (let sweep = 0; sweep < 4 && fewest > 0; sweep++) {
    const sum = new Array(row.length).fill(0);
    const count = new Array(row.length).fill(0);
    for (let k = byRow.length - 1; k >= 0; k--) {
      const node = byRow[k];
      for (const child of down[node]) {
        if (up[child].length === 1) {
          sum[node] += sum[child];
          count[node] += count[child];
        } else {
          sum[node] += trial[child];
          count[node]++;
        }
      }
    }
    const key = (node) => count[node] ? sum[node] / count[node] : trial[node];
    for (const list of hung) list.sort((a, b) => key(a) - key(b));
    roots.sort((a, b) => row[a] - row[b] || key(a) - key(b));
    trial = place(roots);
    const now = crossings(trial);
    if (now < fewest) {
      x = trial;
      fewest = now;
    }
  }
  const tallest = [];
  finished.forEach((id, i) => {
    tallest[row[i]] = Math.max(tallest[row[i]] ?? 0, heights?.get(id) || height);
  });
  const tops = [];
  let y = 0;
  for (let r = 0; r < tallest.length; r++) {
    tops[r] = y;
    y += tallest[r] + gapY;
  }
  return new Map(finished.map((id, i) => [id, { x: Math.round(x[i]), y: tops[row[i]] }]));
}

export { layoutWorkflow };
//# sourceMappingURL=chunk-FHLVHBRM.js.map
//# sourceMappingURL=chunk-FHLVHBRM.js.map