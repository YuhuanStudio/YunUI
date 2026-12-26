/** A step's place, from the canvas's own zero. */
export interface WorkflowPoint {
    x: number;
    y: number;
}

export interface LayoutLink {
    from: string;
    to: string;
}

export interface LayoutOptions {
    /** A card's width. */
    width?: number;
    /** A card's height, when `heights` has none for it. */
    height?: number;
    heights?: ReadonlyMap<string, number>;
    gapX?: number;
    gapY?: number;
}

/**
 * A top-down layout: a step stands below every step that leads to it, a parent is centred over its children, and a
 * step where ways meet again is centred under them. Children keep the order of the links unless another order
 * crosses fewer lines. A link that skips a row keeps room for itself in the rows it passes; a link that closes a
 * loop is left out.
 */
export function layoutWorkflow(steps: readonly { id: string }[], links: readonly LayoutLink[], { width = 208, height = 72, heights, gapX = 24, gapY = 36 }: LayoutOptions = {}): Map<string, WorkflowPoint> {
    const ids = steps.map((step) => step.id);
    const children = new Map<string, string[]>(ids.map((id) => [id, []]));
    const parents = new Map<string, string[]>(ids.map((id) => [id, []]));
    for (const { from, to } of links) if (children.has(from) && children.has(to) && from !== to) children.get(from)!.push(to);

    // Depth first without recursion: a link back to a step still open closes a loop and is skipped. The order the
    // steps are finished in, reversed, has every parent before its children.
    const state = new Map<string, 1 | 2>();
    const finished: string[] = [];
    const incoming = new Set(links.map((link) => link.to));
    for (const root of [...ids.filter((id) => !incoming.has(id)), ...ids]) {
        if (state.has(root)) continue;
        const stack: [string, number][] = [[root, 0]];
        state.set(root, 1);
        while (stack.length) {
            const top = stack[stack.length - 1];
            const next = children.get(top[0])![top[1]++];
            if (next === undefined) {
                state.set(top[0], 2);
                finished.push(top[0]);
                stack.pop();
            } else if (state.get(next) !== 1) {
                parents.get(next)!.push(top[0]);
                if (!state.has(next)) {
                    state.set(next, 1);
                    stack.push([next, 0]);
                }
            }
        }
    }

    const rank = new Map<string, number>();
    finished.reverse();
    for (const id of finished) rank.set(id, Math.max(0, ...parents.get(id)!.map((parent) => (rank.get(parent) ?? 0) + 1)));

    // Nodes are numbers from here: the steps, then a stand-in for every row a long link passes.
    const index = new Map(finished.map((id, i) => [id, i]));
    const row = finished.map((id) => rank.get(id)!);
    const up: number[][] = finished.map(() => []);
    const down: number[][] = finished.map(() => []);
    const join = (from: number, to: number) => { down[from].push(to); up[to].push(from); };
    for (const id of finished) {
        for (const child of children.get(id)!) {
            if (!parents.get(child)!.includes(id)) continue;
            let from = index.get(id)!;
            for (let r = rank.get(id)! + 1; r < rank.get(child)!; r++) {
                row.push(r);
                up.push([]);
                down.push([]);
                join(from, row.length - 1);
                from = row.length - 1;
            }
            join(from, index.get(child)!);
        }
    }

    // A node with one parent hangs in that parent's tree; a meeting of ways and a start are roots of their own.
    const hung = down.map((list) => list.filter((child) => up[child].length === 1));
    const roots = row.map((_, i) => i).filter((i) => up[i].length !== 1).sort((a, b) => row[a] - row[b]);
    const byRow: number[] = row.map((_, i) => i).sort((a, b) => row[a] - row[b]);
    const step = width + gapX;

    const place = (order: number[]) => {
        // Tidy trees, from the bottom up: each child beside its sibling as closely as their outlines allow. An outline
        // is kept deepest row first, so that a long chain only appends to it.
        const rel = new Array<number>(row.length).fill(0);
        const outlines: { l: number[]; r: number[]; off: number }[] = [];
        for (let k = byRow.length - 1; k >= 0; k--) {
            const node = byRow[k];
            let acc: (typeof outlines)[number] | undefined;
            const at: number[] = [];
            for (const child of hung[node]) {
                const next = outlines[child];
                if (!acc) { acc = next; at.push(0); continue; }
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
            hung[node].forEach((child, i) => { rel[child] = at[i] - middle; });
            if (acc) acc.off -= middle;
            const outline = acc ?? { l: [], r: [], off: 0 };
            outline.l.push(-outline.off);
            outline.r.push(-outline.off);
            outlines[node] = outline;
        }
        // Trees are set down one by one, each as near under what leads to it as the others leave room.
        const x = new Array<number>(row.length);
        const taken: number[][] = [];
        let right = -step;
        for (const root of order) {
            const tree: [number, number][] = [[root, 0]];
            for (let i = 0; i < tree.length; i++) for (const child of hung[tree[i][0]]) tree.push([child, tree[i][1] + rel[child]]);
            let want = up[root].length ? up[root].reduce((sum, parent) => sum + x[parent], 0) / up[root].length : NaN;
            if (Number.isNaN(want)) want = right === -step ? 0 : right + step - Math.min(...outlines[root].l.map((v) => v + outlines[root].off));
            const barred: [number, number][] = [];
            for (const [node, offset] of tree) for (const other of taken[row[node]] ?? []) barred.push([x[other] - offset - step, x[other] - offset + step]);
            barred.sort((a, b) => a[0] - b[0]);
            // the free place nearest to the wished one, outside every barred stretch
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
                x[node] = want + offset;
                right = Math.max(right, x[node]);
                (taken[row[node]] ??= []).push(node);
            }
        }
        return x;
    };

    const crossings = (x: number[]) => {
        const between: [number, number][][] = [];
        for (let from = 0; from < row.length; from++) for (const to of down[from]) (between[row[from]] ??= []).push([x[from], x[to]]);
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
    // A few sweeps: order siblings, and the trees, by where the meetings they lead to have come to stand.
    for (let sweep = 0; sweep < 4 && fewest > 0; sweep++) {
        const sum = new Array<number>(row.length).fill(0);
        const count = new Array<number>(row.length).fill(0);
        for (let k = byRow.length - 1; k >= 0; k--) {
            const node = byRow[k];
            for (const child of down[node]) {
                if (up[child].length === 1) { sum[node] += sum[child]; count[node] += count[child]; }
                else { sum[node] += trial[child]; count[node]++; }
            }
        }
        const key = (node: number) => (count[node] ? sum[node] / count[node] : trial[node]);
        for (const list of hung) list.sort((a, b) => key(a) - key(b));
        roots.sort((a, b) => row[a] - row[b] || key(a) - key(b));
        trial = place(roots);
        const now = crossings(trial);
        if (now < fewest) { x = trial; fewest = now; }
    }

    const tallest: number[] = [];
    finished.forEach((id, i) => { tallest[row[i]] = Math.max(tallest[row[i]] ?? 0, heights?.get(id) || height); });
    const tops: number[] = [];
    let y = 0;
    for (let r = 0; r < tallest.length; r++) {
        tops[r] = y;
        y += tallest[r] + gapY;
    }
    return new Map(finished.map((id, i) => [id, { x: Math.round(x[i]), y: tops[row[i]] }]));
}
