// What was read → SwiftUI, in the containers a person would use. No layout code of its own runs in the app.
import { MODES } from "./capture.mjs";
import { glyph } from "./glyph.mjs";

const HEAD = "// Generated from YunUI by swift/index.mjs. Do not edit: change YunUI, then generate again.\n";
const n = (x) => String(+(+x).toFixed(3)), camel = (s) => s.replace(/[-_](\w)/g, (_, c) => c.toUpperCase()), cap = (s) => s[0].toUpperCase() + s.slice(1);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), json = JSON.stringify;
const WEIGHT = { 400: "regular", 500: "medium", 600: "semibold", 700: "bold" }, modes = Object.keys(MODES);

// ── one tree of all looks ────────────────────────────────────────────────
const COLOURS = new Set(["color", "fill", "line"]);
/** The same look in every mode: a colour becomes one colour with several values, all else must agree. */
function together(all, key, where) {
    // a shadow or a ring that one theme lacks is there without colour
    if (["ring", "glow", "glow2", "inner", "outline"].includes(key) && all.some(Boolean) && !all.every(Boolean)) { const like = all.find(Boolean); all = all.map((x) => x ?? { ...like, color: null }); }
    const a = all[0];
    if (COLOURS.has(key) && all.some((x) => Array.isArray(x)) || (COLOURS.has(key) && all.every((x) => x === null))) return all.every((x) => x === null) ? null : { colour: all.map((x) => x ?? [0, 0, 0, 0]) };
    if (Array.isArray(a)) { if (all.some((x) => x?.length !== a.length)) throw new Error(`${where}: not the same in every theme`); return a.map((_, i) => together(all.map((x) => x[i]), null, `${where}[${i}]`)); }
    if (a && typeof a === "object") return Object.fromEntries(Object.keys(a).map((k) => [k, together(all.map((x) => x?.[k]), k, `${where}.${k}`)]));
    if (all.some((x) => x !== a)) throw new Error(`${where}: ${all.join(" / ")} by theme`);
    return a;
}
/** A box that only holds one thing is that thing, with the box's place among its neighbours. */
function plain(t, isRoot = true) {
    if (t.kind !== "box") return t;
    const nothing = (k) => k.kind === "box" && !k.kids.length && !k.fill && !k.line && !k.ring && !k.inner && !k.glow && !k.outline && !k.marks.length && k.item.height === null && typeof k.item.width !== "number" && !k.item.minHeight && !k.padding.some(Boolean) && !k.item.margin.some(Boolean) && !k.item.grow;
    const kids = t.kids.map((k) => plain(k, false)).filter((k) => !nothing(k)), i = t.item;
    const holds = !isRoot && kids.length === 1 && !t.fill && !(t.line && t.border) && !t.ring && !t.inner && !t.outline && !t.glow && !t.glow2 && !t.marks.length && t.opacity === 1 && !t.shift.some(Boolean) && !t.border && !t.padding.some(Boolean) && typeof i.width !== "number" && i.height === null && !i.minHeight;
    if (!holds) return { ...t, kids };
    const k = kids[0].item;
    return { ...kids[0], item: { ...k, grow: Math.max(k.grow, i.grow), shrink: Math.min(k.shrink, i.shrink), minWidth: k.minWidth || i.minWidth, maxWidth: k.maxWidth ?? i.maxWidth, self: k.self ?? i.self, margin: k.margin.map((m, j) => (m === 0 ? i.margin[j] : m)) } };
}
const leaf = (t) => (t.kind === "text" ? `text ${t.slot ?? t.text}` : t.kind === "glyph" ? `glyph ${t.name}` : t.kind === "slot" ? `slot ${t.slot}` : t.kids.length ? `box ${leaf(t.kids[0]).replace(/^box /, "")}` : "box");
/** Lays the looks over each other. A part that some looks lack is one part, sometimes there. */
function merge(trees) {
    const first = trees.find(Boolean), node = { kind: first.kind, props: {}, there: trees.map(Boolean), kids: [], name: leaf(first) };
    for (const k of new Set(trees.filter(Boolean).flatMap(Object.keys))) if (k !== "kids" && k !== "kind") node.props[k] = trees.map((t) => t?.[k]);
    // Alone in one look, in a box with others in the next: it is that box's in both.
    const boxes = new Map(trees.flatMap((t) => t?.kids ?? []).filter((k) => k.kind === "box" && k.kids.length > 1).map((k) => [leaf(k).slice(4), k]));
    if (boxes.size) trees = trees.map((t) => t && { ...t, kids: t.kids.map((k) => { const b = k.kind !== "box" && boxes.get(leaf(k)); return b ? { ...b, item: { ...b.item, grow: k.item.grow, margin: k.item.margin }, kids: [{ ...k, item: { ...k.item, margin: [0, 0, 0, 0] } }] } : k; }) });
    const order = [];
    for (const t of trees) { let from = 0; for (const [i, k] of (t?.kids ?? []).entries()) { const s = `${leaf(k)}#${t.kids.slice(0, i).filter((x) => leaf(x) === leaf(k)).length}`, at = order.indexOf(s); if (at < 0) order.splice(from++, 0, s); else from = at + 1; } }
    node.kids = order.map((s) => merge(trees.map((t) => t?.kids.find((k, i) => `${leaf(k)}#${t.kids.slice(0, i).filter((x) => leaf(x) === leaf(k)).length}` === s))));
    return node;
}

/** Steps in by the braces. What is done to a view stands one step in from it, or level with its closing brace. */
function indent(lines) {
    const stack = []; let depth = 2, after = 1;
    return lines.map((l) => {
        const t = l.trim(), step = (x) => "    ".repeat(x) + t;
        if (t.startsWith("}")) { const was = stack.pop(); ({ depth, after } = was); return step(was.at); }
        const switched = stack.at(-1)?.cases, label = /^(case .+|default):/.test(t);
        const at = depth + (t.startsWith(".") ? after : 0) + (switched && !label ? 1 : 0);
        if (!t.startsWith(".")) after = t.endsWith("{") ? 0 : 1;
        if (t.endsWith("{") || t.endsWith("{ p in")) { const cases = t.startsWith("switch "); stack.push({ at, depth, after, cases }); depth = cases ? at : at + 1; after = 1; }
        return step(at);
    });
}

// ── Swift ────────────────────────────────────────────────────────────────
/** Colours that the views written by hand use, whether or not a generated look does. */
const ROLES = ["bg-base", "bg-elevated", "bg-card", "bg-window", "border-hairline", "border-default", "border-strong", "text-primary", "text-secondary", "text-tertiary", "text-muted", "accent", "accent-foreground", "accent-subtle", "accent-muted", "success", "warning", "error", "info", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6", "chart-7", "chart-8", "chart-muted", "chart-grid", "chart-axis", "chart-marker"];

export function emit({ components, vars, brand, corners = {} }) {
    const files = {}, colours = new Map(), glyphs = new Map();
    // YunUI's names for colours, the plain ones first
    const rank = (v) => ["--text-", "--bg-", "--border-", "--success", "--warning", "--error", "--info", "--color-hover", "--color-selected", "--color-", "--accent"].findIndex((p) => v.startsWith(p));
    const named = new Map(Object.entries(vars).filter(([v, m]) => rank(v) >= 0 && !/-\d+$/.test(v) && modes.every((k) => m[k])).sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].length - b[0].length).map(([v, m]) => [json(modes.map((k) => m[k])), camel(v.replace(/^--(color-)?/, ""))]).reverse());

    for (const [name, c] of Object.entries(components)) try {
        const looks = c.looks, axes = Object.keys(c.axes), own = [], statics = [];
        const tree = merge(looks.map((l) => together([...modes, "brand"].map((m) => plain(l[m])), null, name)));
        const isBool = (a) => same([...c.axes[a]].sort(), ["false", "true"]), swiftCase = (v) => `.${v === "default" ? "`default`" : camel(v)}`.replace(".`default`", ".default");
        /** The fewest axes a value depends on. */
        const depends = (values, there) => {
            const sets = axes.reduce((all, a) => all.concat(all.map((s) => [...s, a])), [[]]).sort((a, b) => a.length - b.length || json(a).localeCompare(json(b)));
            return sets.find((set) => { const seen = new Map(); return looks.every((l, i) => { if (!there[i]) return true; const k = set.map((a) => l.look[a]).join(), v = json(values[i] ?? null); if (!seen.has(k)) seen.set(k, v); return seen.get(k) === v; }); });
        };
        /** Swift for a value that depends on `set`: a literal, `a ? b : c`, or a switch. `rows`: [look, code]. */
        const choose = (rows, set, pad) => {
            const codes = [...new Set(rows.map((r) => r[1]))];
            if (codes.length === 1) return { code: codes[0] };
            const [a, ...rest] = set, groups = new Map();
            for (const v of c.axes[a]) { const mine = rows.filter((r) => r[0][a] === v); if (!mine.length) continue; const { code, block } = choose(mine, rest, `${pad}    `), k = json([code, block]); if (!groups.has(k)) groups.set(k, { code, block, values: [], size: 0 }); groups.get(k).values.push(v); }
            const list = [...groups.values()];
            if (list.length === 1) return list[0];
            if (isBool(a) && list.length === 2 && list.every((g) => /^(true|false)$/.test(g.code))) return { code: list.find((g) => g.values[0] === "true").code === "true" ? a : `!${a}` };
            if (isBool(a) && !list.some((g) => g.block)) { const yes = list.find((g) => g.values[0] === "true"), no = list.find((g) => g.values[0] === "false"); return { code: `${a} ? ${yes.code} : ${/ \? /.test(no.code) ? `(${no.code})` : no.code}` }; }
            const most = list.reduce((x, y) => (y.values.length > x.values.length ? y : x));
            // two outcomes, one of them for a single value: `state == .hover ? …`
            if (!isBool(a) && list.length === 2 && !list.some((g) => g.block || / \? /.test(g.code)) && list.some((g) => g.values.length === 1)) { const one = list.find((g) => g.values.length === 1), other = list.find((g) => g !== one); if (/^(true|false)$/.test(one.code) && /^(true|false)$/.test(other.code)) return { code: `${a} ${one.code === "true" ? "==" : "!="} ${swiftCase(one.values[0])}` }; return { code: `${a} == ${swiftCase(one.values[0])} ? ${one.code} : ${other.code}` }; }
            const lines = list.filter((g) => g !== most || most.values.length === 1).map((g) => [`case ${g.values.map((v) => (isBool(a) ? v : swiftCase(v))).join(", ")}:`, g]);
            if (most.values.length > 1 || list.reduce((t, g) => t + g.values.length, 0) < c.axes[a].length) { if (most.values.length === 1) lines.splice(list.indexOf(most), 1); lines.push(["default:", most]); }
            return { block: `${pad}switch ${a} {\n${lines.map(([k, g]) => (g.block ? `${pad}${k}\n${g.block}` : `${pad}${k} ${g.code}`)).join("\n")}\n${pad}}` };
        };
        const taken = new Set();
        /** Code for a property over all looks. More than a line becomes a property of the view, called `label`. */
        const value = (values, there, write, type, label) => {
            const set = depends(values, there), rows = looks.map((l, i) => [l.look, there[i] ? write(values[i] ?? null, l.look, set) : null]).filter((r) => r[1] !== null);
            const { code, block } = choose(rows, set, "        "), lone = block;
            if (code && (code.length < 90 || !/ \? /.test(code))) return code;
            let id = label; for (let i = 2; taken.has(id); i++) id = `${label}${i}`; taken.add(id);
            own.push(`    private var ${id}: ${type} {\n${indent((lone ?? code).split("\n")).join("\n")}\n    }`);
            return id;
        };
        const colour = (label) => (v, look, set) => {
            if (!v) return "nil";
            const [l, d, b, br] = v.colour, triple = json([l, d, b]), follows = br && !same(br, l);
            let code = named.get(triple);
            if (code) colours.set(code, [l, d, b]);
            else {
                const words = set.map((a) => (isBool(a) ? (look[a] === "true" ? cap(a.replace(/^is|^has/, "")) : "") : cap(camel(look[a])))).join("");
                let id = `${label}${words}`; const line = `adaptive(${[l, d, b].map((x) => `(${x.map(n).join(", ")})`).join(", ")})`;
                const known = statics.find((s) => s.line === line); if (known) id = known.id; else { while (statics.some((s) => s.id === id)) id += "_"; statics.push({ id, line }); }
                code = id;
            }
            if (follows) { // under a brand: the brand itself, so much of it, or what stands on it
                const lum = (x) => x[0] * 0.3 + x[1] * 0.59 + x[2] * 0.11, near = [0, 1, 2].every((i) => Math.abs(br[i] - brand[i]) < 0.02);
                if (near) return `Color.accented(${named.has(triple) ? `.yunUI(.${code})` : `${name}Colours.${code}`}, ${n(br[3])})`;
                const part = [...Array(101).keys()].map((p) => p / 100).reduce((x, y) => { const off = (p) => [0, 1, 2].reduce((t, i) => t + Math.abs(brand[i] * p + (1 - p) - br[i]), 0); return off(y) < off(x) ? y : x; }, 0);
                // another shade of the brand, as for a press: as far from it as YunUI goes
                if (part === 1) return `Color.accented(${named.has(triple) ? `.yunUI(.${code})` : `${name}Colours.${code}`}, ${n(1 - Math.min(0.25, Math.max(0.06, [0, 1, 2].reduce((t, i) => t + Math.abs(br[i] - brand[i]), 0) / 3)))})`;
                return part > 0.4 && lum(br) < 0.8 ? `Color.accented(${named.has(triple) ? `.yunUI(.${code})` : `${name}Colours.${code}`}, ${n(part)})` : `Color.onAccent(${named.has(triple) ? `.yunUI(.${code})` : `${name}Colours.${code}`})`;
            }
            return named.has(triple) ? `.yunUI(.${code})` : `${name}Colours.${code}`;
        };
        const lit = (v) => (v === Infinity ? ".infinity" : typeof v === "number" ? n(v) : String(v));
        const tint = (t, key, label, get = (v) => v) => { const vs = t.props[key].map((v) => get(v)), seen = vs.filter((v, i) => t.there[i]); if (seen.every((v) => !v)) return null; const maybe = seen.some((v) => !v); return { maybe, code: value(vs, t.there, colour(label), maybe ? "Color?" : "Color", label) }; };
        const num = (t, values, label) => value(values, t.there, lit, "CGFloat", label);
        const always = (t, values, v) => values.every((x, i) => !t.there[i] || same(x ?? null, v));
        const part = (t) => camel(t.name.replace(/^box /, "").replace(/^(text|slot|glyph) /, "").replace(/\W+/g, "-")) || "box";
        const motionOf = [];
        const middle = (t) => (t.kind === "text" ? t.props.type.find(Boolean).align === "center" : t.kind === "box" && t.props.direction.find(Boolean) === "column" && t.kids.length > 0 && t.kids.every(middle));

        const item = (t, k) => t.props.item.map((i) => i?.[k]);
        /** A view and what is done to it, a line each. */
        const view = (t, isRoot = false, grows = false) => {
            const who = isRoot ? "" : part(t), id = (s) => (who && who !== "box" ? `${who}${cap(s)}` : isRoot ? s : `mark${cap(s)}`);
            const margins = [0, 1, 2, 3].map((i) => t.props.item.map((x) => (x?.margin[i] === "auto" ? 0 : x?.margin[i])));
            const grow = grows || (!always(t, item(t, "grow"), 0) && !isRoot);
            const outer = () => margins.every((m) => always(t, m, 0)) ? [] : [`.padding(.init(top: ${num(t, margins[0], id("above"))}, leading: ${num(t, margins[3], id("before"))}, bottom: ${num(t, margins[2], id("below"))}, trailing: ${num(t, margins[1], id("after"))}))`];
            const size = (k, label) => (always(t, item(t, k), null) || item(t, k).some((v) => typeof v === "string") ? null : num(t, item(t, k), id(label)));
            if (t.kind === "text") {
                const ty = (k) => t.props.type.map((x) => x?.[k]), slot = t.props.slot.find(Boolean), given = slot && c.views.includes(slot);
                const text = given ? slot : `Text(${slot ? (axes.includes(`has${cap(slot)}`) ? `${slot} ?? ""` : slot) : json(t.props.text.find(Boolean))})`;
                const font = value(t.props.type, t.there, (y) => `.system(size: ${n(y.size)}, weight: .${WEIGHT[y.weight]}${y.mono ? ", design: .monospaced" : ""})${y.digits && !y.mono ? ".monospacedDigit()" : ""}`, "Font", id("font"));
                const out = [text, `.font(${font})`, `.foregroundStyle(${tint({ props: { c: ty("color") }, there: t.there }, "c", id("ink")).code})`];
                if (ty("one").every((o, i) => !t.there[i] || o)) out.push(".lineLimit(1)", given ? `.frame(minHeight: ${num(t, ty("line"), id("line"))})` : `.frame(height: ${num(t, ty("line"), id("line"))})`);
                else { const lines = ty("lines"); if (!always(t, lines, null)) out.push(`.lineLimit(${num(t, lines, id("lines"))})`); out.push(`.modifier(${value(t.props.type, t.there, (y) => `Leading(${n(y.size)}, line: ${n(y.line)}${y.mono ? ", mono: true" : ""})`, "Leading", id("leading"))})`); }
                if (ty("align").find(Boolean) === "center" && !ty("one").find(Boolean)) out.push(".multilineTextAlignment(.center)");
                if (!always(t, ty("track"), 0)) out.push(`.tracking(${num(t, ty("track"), id("track"))})`);
                if (always(t, item(t, "shrink"), 0)) out.push(".layoutPriority(1)");
                if (item(t, "maxWidth").some((x) => typeof x === "number")) out.push(`.modifier(AtMost(width: ${num(t, item(t, "maxWidth").map((x) => (typeof x === "number" ? x : Infinity)), id("most"))}))`);
                return [...out, ...(grow ? [".frame(maxWidth: .infinity, alignment: .leading)"] : []), ...outer()];
            }
            if (t.kind === "slot" && t.props.free.find((x) => x !== undefined)) return [t.props.slot.find(Boolean), ...(grow ? [".frame(maxWidth: .infinity, alignment: .leading)"] : []), ...outer()];
            if (t.kind === "slot") { const s = t.props.slot.find(Boolean); return [s, `.foregroundStyle(${tint(t, "color", id("ink")).code})`, `.frame(width: ${size("width", "width")}, height: ${size("height", "height")})`, ...outer()]; }
            if (t.kind === "glyph") {
                const g = camel(t.props.name.find(Boolean)), i = t.props.shapes.findIndex(Boolean); glyphs.set(g, { box: +t.props.box[i].split(" ")[2], lines: glyph(t.props.shapes[i]) });
                const out = [`YunGlyph(.${g}, size: ${size("width", "size")}, stroke: ${num(t, t.props.stroke, id("stroke"))})`, `.foregroundStyle(${tint(t, "color", id("ink")).code})`];
                if (!always(t, t.props.opacity, 1)) out.push(`.opacity(${num(t, t.props.opacity, id("opacity"))})`);
                if (!always(t, t.props.turn, 0)) out.push(`.rotationEffect(.degrees(${num(t, t.props.turn, id("turn"))}))`);
                return [...out, ...outer()];
            }
            const p = t.props, row = p.direction.find(Boolean) === "row", fill = tint(t, "fill", id("fill")), line = tint(t, "line", id("line"));
            const edge = [0, 1, 2, 3].map((i) => p.padding.map((x, k) => (x ? x[i] + p.border[k] : null))), w = size("width", "width"), h = size("height", "height"), minH = always(t, item(t, "minHeight"), 0) ? null : num(t, item(t, "minHeight"), id("minHeight"));
            const centred = p.justify.find(Boolean) === "center", between = p.justify.find(Boolean) === "space-between", fills = grow || (isRoot && !!c.width && !item(t, "inline").find(Boolean)), out = [];
            const bare = !t.kids.length && fill && !fill.maybe && !line;
            if (!t.kids.length) out.push(bare ? "SHAPE" : "Color.clear");
            else {
                const align = p.align.find(Boolean), pushed = t.kids.map((k, i) => i > 0 && (between || k.props.item.some((x) => x?.margin[3] === "auto"))), spread = pushed.some(Boolean);
                const gap = t.kids.length < 2 ? "0" : num(t, p.gap.map((g) => g?.[row ? 1 : 0]), id("gap"));
                const kids = t.kids.flatMap((k, i) => {
                    const lines = view(k), sometimes = k.there.some((x, j) => x !== t.there[j]);
                    if (spread && i && !pushed[i] && gap !== "0") lines.push(`.padding(.${row ? "leading" : "top"}, ${gap})`);
                    let block = lines.map((l, j) => (j ? `    ${l}` : l));
                    if (sometimes) block = [`if ${value(k.there, t.there, (v) => String(!!v), "Bool", `${part(k)}Shown`)} {`, ...block.map((l) => `    ${l}`), "}"];
                    return [...(pushed[i] ? [`Spacer(minLength: ${gap})`] : []), ...block];
                });
                if (p.wrap.some(Boolean) && !c.accept.includes("flex-wrap")) {
                    // Beside each other where both fit on a line, the second under the first where not.
                    if (!row || t.kids.length !== 2 || !pushed[1]) throw new Error(`${name}: flex-wrap of anything but a caption and its value`);
                    const most = item(t.kids[0], "maxWidth").find(Boolean);
                    t.kids[0].props.item.forEach((x) => { if (x) x.maxWidth = null; });
                    out.push(`BesideOrBelow(gap: ${gap}, below: ${num(t, p.gap.map((g) => g?.[0]), id("below"))}${typeof most === "string" ? `, first: ${parseFloat(most) / 100}` : ""}) {`, ...kids.filter((k) => !k.startsWith("Spacer(")).map((k) => `    ${k}`), "}");
                }
                else if (t.kids.length === 1) out.push(kids[0], ...kids.slice(1).map((l) => l.replace(/^ {4}/, "")));
                else out.push(row ? `HStack(alignment: ${{ center: ".center", baseline: ".firstTextBaseline", "flex-end": ".bottom" }[align] ?? ".top"}, spacing: ${spread ? 0 : gap}) {` : `VStack(alignment: ${{ center: ".center", "flex-end": ".trailing" }[align] ?? (middle(t) ? ".center" : ".leading")}, spacing: ${spread ? 0 : gap}) {`, ...kids.map((k) => `    ${k}`), "}");
                if (t.kids.length === 1 && kids[0].startsWith("if ")) { out.splice(0, out.length, "Group {", ...kids.map((k) => `    ${k}`), "}"); }
            }
            if (!bare && edge.some((e) => !always(t, e, 0))) {
                const [a, r, b, l] = edge, eq = (x, y) => x.every((v, i) => same(v, y[i]));
                if (eq(a, b) && eq(l, r)) { if (eq(a, l)) out.push(`.padding(${num(t, a, id("padding"))})`); else { if (!always(t, l, 0)) out.push(`.padding(.horizontal, ${num(t, l, id("sides"))})`); if (!always(t, a, 0)) out.push(`.padding(.vertical, ${num(t, a, id("ends"))})`); } }
                else out.push(`.padding(.init(top: ${num(t, a, id("top"))}, leading: ${num(t, l, id("leading"))}, bottom: ${num(t, b, id("bottom"))}, trailing: ${num(t, r, id("trailing"))}))`);
            }
            const lead = centred || middle(t) ? "" : ", alignment: .leading";
            const wide = item(t, "width").some((x) => x === "100%");
            if (!t.kids.length && !bare && h && !w && wide) out.push(".frame(maxWidth: .infinity)", `.frame(height: ${h})`);
            else if (!t.kids.length && !bare && h && !w) out.push(`.frame(width: 0, height: ${h})`); // it only keeps a height
            else if (w || h) out.push(`.frame(${[w && `width: ${w}`, h && `height: ${h}`].filter(Boolean).join(", ")}${w && !bare ? lead : ""})`);
            const most = item(t, "maxWidth").some((x) => typeof x === "number") ? num(t, item(t, "maxWidth").map((x) => (typeof x === "number" ? x : Infinity)), id("most")) : null;
            if (most && !fills) out.push(`.modifier(AtMost(width: ${most}))`);
            if (minH || (fills && !w)) out.push(`.frame(${[fills && !w && `maxWidth: ${most ?? ".infinity"}`, minH && `minHeight: ${minH}`].filter(Boolean).join(", ")}${lead})`);
            const round = p.radius, shape = always(t, round, 999) ? "Capsule(style: .circular)" : always(t, round, 0) ? "Rectangle()" : `RoundedRectangle(cornerRadius: ${num(t, round, id("radius"))}, style: .circular)`;
            const stroke = (key, label, width, inset) => {
                const c0 = tint(t, key, id(label), (v) => v?.color ?? null); if (!c0) return;
                const seen = { props: t.props, there: p[key].map((v) => !!v?.color) }, by = num(seen, p[key].map((v) => v && -inset(v)), id(`${label}Inset`)), wide = num(seen, p[key].map((v) => v && width(v)), id(`${label}Width`));
                const on = c0.maybe ? `if let ink = ${c0.code} {` : null, out1 = key === "ring" && /^-[\d.]+$/.test(by) ? -by : 0, draw = `${out1 && /cornerRadius: [\d.]+,/.test(shape) ? shape.replace(/cornerRadius: ([\d.]+)/, (_, r) => `cornerRadius: ${n(+r + out1)}`) : shape}${by === "0" ? "" : `.inset(by: ${by})`}.strokeBorder(${on ? "ink" : c0.code}, lineWidth: ${wide})`;
                out.push(".overlay {", ...(on ? [`    ${on}`, `        ${draw}`, "    }"] : [`    ${draw}`]), "}");
            };
            if (bare) out[0] = `${shape}.fill(${fill.code})`;
            // Under a border that hides it, the ground ends in the middle of it: two edges on one line would show as a fringe.
            const hidden = fill && line && !line.maybe && p.line.every((v, i) => !t.there[i] || v.colour.slice(0, modes.length).every((c) => c[3] === 1)) && !always(t, p.border, 0);
            // A shadow is the ground's alone: on the whole view, the words would throw one too.
            const shades = ["glow", "glow2"].filter((key) => p[key].some(Boolean) && !(key === "glow2" && c.accept.includes("second-shadow"))).map((key) => { const g = p[key].find(Boolean), ink = tint(t, key, id("shade"), (v) => v?.color ?? null); return { spread: g.spread, code: `.shadow(color: ${ink.maybe ? `${ink.code} ?? .clear` : ink.code}, radius: ${n(g.blur / 2)}, x: ${n(g.x)}, y: ${n(g.y)})` }; });
            const ground = fill && (fill.maybe ? `${/ \? /.test(fill.code) ? `(${fill.code})` : fill.code} ?? .clear` : fill.code), under = `${shape}${hidden ? `.inset(by: ${num(t, p.border.map((b) => b && b / 2), id("under"))})` : ""}`;
            if (shades.length && !fill) throw new Error(`${name}: a shadow of nothing`);
            // One that is drawn in from the edge, or out from it, comes from a shape of that size under the ground, which hides it.
            const apart = shades.filter((x) => x.spread), close = shades.filter((x) => !x.spread).map((x) => x.code);
            if (apart.length && (p.fill.some((v, i) => t.there[i] && !v?.colour.slice(0, modes.length).every((c) => c[3] === 1)))) throw new Error(`${name}: a shadow with a spread under a ground one sees through`);
            const under2 = apart.length ? [".background {", ...apart.flatMap((x) => [`    ${shape}.inset(by: ${n(-x.spread)}).fill(${ground})`, `        ${x.code}`]), "}"] : [];
            if (bare) out.push(...close, ...under2);
            else if (fill) out.push(...(shades.length ? [".background {", `    ${under}.fill(${ground})`, ...close.map((x) => `        ${x}`), ...under2.map((x) => `        ${x}`), "}"] : [`.background(${ground}, in: ${under})`]));
            if (line) out.push(".overlay {", ...(line.maybe ? [`    if let ink = ${line.code} {`, `        ${shape}.strokeBorder(ink, lineWidth: ${num(t, p.border, id("border"))})`, "    }"] : [`    ${shape}.strokeBorder(${line.code}, lineWidth: ${num(t, p.border, id("border"))})`]), "}");
            stroke("inner", "edge", (v) => v.width, () => 0);
            stroke("ring", "halo", (v) => v.width, (v) => v.width);
            stroke("outline", "focus", (v) => v.width, (v) => v.width + v.offset);
            if (p.marks.some((m) => m?.length)) {
                const m = { props: { item: p.marks }, there: t.there.map((x, i) => x && !!p.marks[i]?.length) }, one = (k) => p.marks.map((x) => x?.[0]?.[k]);
                const ink = tint({ props: { c: one("fill") }, there: t.there }, "c", id("bar"));
                out.push(".overlay(alignment: .leading) {", `    if let ink = ${ink.code} {`, `        RoundedRectangle(cornerRadius: ${num(m, one("radius"), id("barRadius"))}, style: .circular).fill(ink)`, `            .frame(width: ${num(m, one("width"), id("barWidth"))}, height: ${num(m, one("height"), id("barHeight"))})`, `            .offset(x: ${num(m, one("x"), id("barAt"))})`, "    }", "}");
            }
            if (!always(t, p.opacity, 1)) out.push(".compositingGroup()", `.opacity(${num(t, p.opacity, id("opacity"))})`);
            if (!always(t, p.shift, [0, 0])) out.push(`.offset(x: ${num(t, p.shift.map((s) => s?.[0]), id("shiftX"))}, y: ${num(t, p.shift.map((s) => s?.[1]), id("shiftY"))})`);
            // narrower than its place: in the middle of it, or at its start
            if (most && fills) out.push(`.frame(maxWidth: .infinity${p.item.find(Boolean).margin[3] === "auto" ? "" : ", alignment: .leading"})`);
            const m = p.motion.find(Boolean); if (m) motionOf.push(m);
            return [...out, ...outer()];
        };

        const body = view(tree, true);
        // what was read and has no line above
        (function left(t, at) {
            for (const i of t.props.item) for (const k of ["width", "height", "minWidth", "maxWidth", "minHeight"]) if (typeof i?.[k] === "string" && i[k] !== "100%" && !(k === "maxWidth" && c.accept.includes("max-width"))) throw new Error(`${at}: ${k} ${i[k]}`);
            for (const k of t.kids) left(k, `${at} › ${k.name}`);
        })(tree, name);
        const moves = motionOf[0], changing = axes.filter((a) => a === "state" || a === "isOn" || a === "isSelected");
        if (moves) for (const a of changing) body.push(`.animation(.timingCurve(${moves.curve.map(n).join(", ")}, duration: ${n(moves.seconds)}), value: ${a})`);
        const enums = axes.filter((a) => a !== "state" && !isBool(a)), auto = axes.filter((a) => /^has[A-Z]/.test(a)), low = (a) => a[3].toLowerCase() + a.slice(4);
        const generic = [...c.views, ...c.slots], words = Object.keys(c.words).filter((w) => !c.views.includes(w));
        const skin = `Yun${name}Skin`;
        files[`${name}.swift`] = `${HEAD}import SwiftUI\n\n/// How a ${name} looks: YunUI's own colours and lengths, in every variant and state. What it does is written by hand.\nstruct ${skin}${generic.length ? `<${generic.map((g) => `${cap(g)}: View`).join(", ")}>` : ""}: View {\n`
            + axes.filter((a) => !auto.includes(a)).map((a) => `    var ${a}: ${a === "state" ? "YunControlState" : isBool(a) ? "Bool" : `Yun${name}${cap(a)}`}${a === "state" ? " = .rest" : ""}\n`).join("")
            + words.map((w) => `    var ${w}: String${auto.includes(`has${cap(w)}`) ? "?" : ""}\n`).join("") + generic.map((g) => `    @ViewBuilder var ${g}: ${cap(g)}\n`).join("")
            + `\n    var body: some View {\n${indent(body).join("\n")}\n    }\n`
            + auto.map((a) => `\n    private var ${a}: Bool { ${c.slots.includes(low(a)) ? `${cap(low(a))}.self != EmptyView.self` : `${low(a)} != nil`} }\n`).join("")
            + (own.length ? `\n${own.join("\n\n")}\n` : "")
            + "}\n"
            + (statics.length ? `\nprivate enum ${name}Colours {\n${statics.map((s) => `    static let ${s.id}: Color = .${s.line}`).join("\n")}\n}\n` : "")
            + enums.map((a) => `\npublic enum Yun${name}${cap(a)}: String, CaseIterable, Sendable {\n    case ${c.axes[a].map((v) => (v === "default" ? "`default`" : camel(v))).join(", ")}\n}\n`).join("");
    } catch (e) { if (!process.env.TRY) throw e; console.log(`✗ ${name}\n    ${e.message}`); delete components[name]; }
    // For `check.mjs`: any look by its name.
    const looksOf = Object.entries(components).map(([name, c]) => { const axes = Object.keys(c.axes), bool = (a) => same([...c.axes[a]].sort(), ["false", "true"]), auto = (a) => /^has[A-Z]/.test(a), low = (a) => a[3].toLowerCase() + a.slice(4);
        const args = [...axes.filter((a) => !auto(a)).map((a) => `${a}: ${a === "state" ? "state" : bool(a) ? `look["${a}"] == "true"` : `.init(rawValue: look["${a}"]!)!`}`), ...Object.keys(c.words).filter((w) => !c.views.includes(w)).map((w) => `${w}: ${axes.includes(`has${cap(w)}`) ? `look["has${cap(w)}"] == "true" ? words["${w}"] : nil` : `words["${w}"]!`}`)];
        const made = (extra) => `AnyView(Yun${name}Skin(${[...args, ...extra].join(", ")}))`, views = c.views.map((v) => `${v}: { Text(words["${v}"]!) }`);
        return `    case "${name}": return ${c.slots.length && !axes.includes(`has${cap(c.slots[0])}`) ? made([...views, `${c.slots[0]}: { Color.clear${c.free.length ? ".frame(width: 40, height: 20)" : ""} }`]) : c.slots.length ? `look["has${cap(c.slots[0])}"] == "true" ? ${made([...views, `${c.slots[0]}: { Color.clear${c.free.length ? ".frame(width: 40, height: 20)" : ""} }`])} : ${made([...views, `${c.slots[0]}: { EmptyView() }`])}` : made(views)}`; });
    files["../../YunDesignLooks/Looks.swift"] = `${HEAD}import SwiftUI\n@testable import YunDesign\n\n@MainActor func look(_ name: String, _ look: [String: String], _ words: [String: String]) -> AnyView {\n    let states: [String: YunControlState] = ["rest": .rest, "hover": .hover, "pressed": .pressed, "focus": .focus, "disabled": .disabled, "open": .open]\n    let state = states[look["state"] ?? "rest"]!\n    switch name {\n${looksOf.join("\n")}\n    default: fatalError(name)\n    }\n}\n`;
    if (Object.keys(vars).length) for (const r of ROLES) { const v = vars[`--${r}`]; if (!v || !modes.every((m) => v[m])) throw new Error(`YunUI has no colour --${r}`); colours.set(camel(r), modes.map((m) => v[m])); }
    files["Corners.swift"] = `${HEAD}import CoreGraphics\n\n/// How round YunUI's things are.\nenum YunUICorner {\n${Object.entries(corners).map(([k, v]) => `    static let ${k}: CGFloat = ${n(v)}`).join("\n")}\n}\n`;
    files["Colours.swift"] = `${HEAD}import SwiftUI\n\n/// YunUI's colours under YunUI's names, in light, dark and true black.\nenum YunUIColour {\n${[...colours].sort((a, b) => a[0].localeCompare(b[0], "en", { numeric: true })).map(([k, v]) => `    static let ${k}: Color = .adaptive(${v.map((x) => `(${x.map(n).join(", ")})`).join(", ")})`).join("\n")}\n}\n`;
    files["Glyphs.swift"] = `${HEAD}import SwiftUI\n\nextension YunGlyph.Name {\n${[...glyphs].map(([k, g]) => `    static let ${k} = Self(box: ${g.box}, path: Path { p in\n${g.lines.map((l) => `        ${l}`).join("\n")}\n    })`).join("\n")}\n}\n`;
    for (const [k, v] of Object.entries(files)) files[k] = v.replace(/\.yunUI\(\.(\w+)\)/g, "YunUIColour.$1");
    return files;
}
