// In the page: what an element was told to be, as plain data. Rules, not results: "auto" stays "auto".
// Anything Swift would not get right is refused by name, so that nothing wrong is ever written quietly.
// Read below, and carried over.
const KNOWN = new Set(`display position flex-direction flex-wrap flex-grow flex-shrink flex-basis align-items align-self justify-content row-gap column-gap width height min-width min-height max-width max-height
  inline-size block-size min-inline-size min-block-size max-inline-size max-block-size top left right bottom inset-block-start inset-block-end inset-inline-start inset-inline-end
  background-color background-image color opacity outline-color outline-style outline-width outline-offset box-shadow transform translate rotate font-family font-size font-weight font-variant-numeric line-height letter-spacing white-space white-space-collapse text-wrap-mode text-align text-overflow -webkit-line-clamp
  transition-property transition-duration transition-timing-function transition-delay stroke stroke-width fill animation-name border-radius`.split(/\s+/));
// Of no matter to a picture in Swift: the pointer, selection, how WebKit works, and what follows from the above.
const ASIDE = /^(--|cursor|user-select|-webkit-user-select|pointer-events|-webkit-tap|-webkit-font-smoothing|-webkit-text-size|text-size-adjust|text-rendering|perspective-origin|transform-origin|scroll|overflow|overscroll|touch-action|will-change|contain|isolation|z-index|appearance|-webkit-(user|appearance|locale|rtl|line-break|box-orient|text-(fill|stroke)-color)|font-(kerning|feature|synthesis|optical|palette|variation|stretch|style|size-adjust|variant-(ligatures|caps|east|position|alternates|emoji))|font$|caret|accent-color|color-scheme|direction|tab-size|overflow-wrap|word-|line-break|list-style|text-(emphasis|decoration|indent|shadow|underline|box|justify|anchor|spacing)|column-(rule|count|width|fill|span)|animation-(?!name)|transition-behavior|stroke-|object-|orphans|widows|quotes|box-sizing|border-(collapse|spacing|image)|text-transform|order|vertical-align|unicode-bidi|-apple|-webkit-text|page|speak|clip-rule|fill-|shape-|dominant|alignment|baseline|marker|paint-order|vector|cx|cy|r|rx|ry|x|y|d|mask-type|buffered|float|clear|resize|hanging|hyphen|image|ruby|zoom|print|table|caption|empty|counter|content|view|timeline|anchor|field-sizing|interpolate|math|backface|block-step|margin-trim|corner|-webkit-(hyphen|initial|margin|nbsp|print|ruby|line-|overflow|column|perspective|transform|user-drag|user-modify|text-security|text-combine|text-orientation|text-zoom|aspect|cursor))/;
const SIDED = /^(margin|padding|border)-/;
let initial;
const strange = (el, pseudo) => {
  initial ??= (() => { const i = document.documentElement.appendChild(document.createElement("i")); i.style.all = "initial"; const s = getComputedStyle(i), o = {}; for (const p of s) o[p] = s.getPropertyValue(p); i.remove(); return o; })();
  const s = getComputedStyle(el, pseudo);
  return [...s].filter((p) => !KNOWN.has(p) && !SIDED.test(p) && !ASIDE.test(p) && s.getPropertyValue(p) !== initial[p]).map((p) => `${p}: ${s.getPropertyValue(p)}`);
};
window.read = (root, words, accept = []) => {
  const slotOf = Object.fromEntries(Object.entries(words).map(([k, v]) => [v, k]));
  const refuse = (el, what) => { throw new Error(`not known to swift/read.js: ${what} on <${el.tagName.toLowerCase()} class="${el.getAttribute("class") ?? ""}">`); };
  const gamma = (x) => Math.min(1, Math.max(0, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
  const colour = window.colour = (s) => {
    const n = (s.match(/-?[\d.]+(e-?\d+)?%?/g) ?? []).map((x) => (x.endsWith("%") ? parseFloat(x) / 100 : +x));
    const round = (c) => (c[3] === 0 ? null : c.map((x) => Math.round(x * 1000) / 1000));
    if (s === "transparent") return null;
    if (s.startsWith("rgb")) return round([n[0] / 255, n[1] / 255, n[2] / 255, n[3] ?? 1]);
    if (s.startsWith("color(srgb ")) return round([n[0], n[1], n[2], n[3] ?? 1]);
    if (/^okl(ab|ch)/.test(s)) {
      let [L, a, b, alpha = 1] = n;
      if (s.startsWith("oklch")) [a, b] = [a * Math.cos((b * Math.PI) / 180), a * Math.sin((b * Math.PI) / 180)];
      const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, k = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      return round([gamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * k), gamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * k), gamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * k), alpha]);
    }
    throw new Error(`a colour not known: ${s}`);
  };
  const px = (v) => Math.round((parseFloat(v) || 0) * 1000) / 1000, SIDES = ["Top", "Right", "Bottom", "Left"];
  const told = (el, k) => { const v = el.computedStyleMap().get(k)?.toString() ?? "auto"; return /^-?[\d.]+(e-?\d+)?px$/.test(v) ? px(v) : /^[\d.]+%$/.test(v) ? v : null; };
  const type = (s) => ({ size: px(s.fontSize), weight: +s.fontWeight, mono: /mono/i.test(s.fontFamily.split(",")[0]), digits: s.fontVariantNumeric.includes("tabular-nums"), line: s.lineHeight === "normal" ? null : px(s.lineHeight), color: colour(s.color), track: px(s.letterSpacing), one: s.whiteSpace === "nowrap" || s.textOverflow === "ellipsis", lines: +s.webkitLineClamp || null, align: s.textAlign });
  const shadows = (el, s) => {
    const out = { rings: [], glows: [], inner: null };
    for (const one of s.boxShadow === "none" ? [] : s.boxShadow.split(/,(?![^(]*\))/)) {
      const c = colour(one.match(/(rgba?|color|okl\w+)\([^)]*\)|transparent/)[0]), [x, y, blur, spread] = one.replace(/(rgba?|color|okl\w+)\([^)]*\)|transparent/, "").match(/-?[\d.]+px/g).map(px);
      if (!c) continue;
      if (one.includes("inset")) { if (x || y || blur) refuse(el, "an inner shadow"); out.inner = { width: spread, color: c }; }
      else if (blur) out.glows.push({ color: c, blur, spread, x, y });
      else if (spread && !x && !y) out.rings.push({ width: spread, color: c });
      else refuse(el, `box-shadow ${one}`);
    }
    if (out.rings.length > 1) refuse(el, "two rings");
    if (out.glows.length > 2) refuse(el, "three shadows");
    return out;
  };
  // One flat colour over another. A press is that in YunUI: a gradient from a tint to the same tint.
  const over = (top, under) => {
    if (!top || !under) return top ?? under;
    const a = top[3] + under[3] * (1 - top[3]);
    return [0, 1, 2].map((i) => (top[i] * top[3] + under[i] * under[3] * (1 - top[3])) / a).concat(a).map((x) => Math.round(x * 1000) / 1000);
  };
  const fill = (el, s) => {
    const flat = colour(s.backgroundColor);
    if (s.backgroundImage === "none") return flat;
    const stops = s.backgroundImage.match(/^linear-gradient\((.+)\)$/)?.[1].match(/(?:rgba?|color|okl\w+)\([^)]*\)/g) ?? [];
    if (stops.length !== 2 || stops[0] !== stops[1]) refuse(el, "a background picture");
    return over(colour(stops[0]), flat);
  };
  const walk = (el) => {
    const s = getComputedStyle(el), box = el.getBoundingClientRect();
    if (s.display === "none" || s.visibility === "hidden" || (s.position === "absolute" && box.width <= 1)) return null;
    const item = { grow: +s.flexGrow, shrink: +s.flexShrink, width: told(el, "width"), height: told(el, "height"), minWidth: told(el, "min-width") || 0, maxWidth: told(el, "max-width"), minHeight: told(el, "min-height") || 0, self: ["auto", "normal"].includes(s.alignSelf) ? null : s.alignSelf,
      margin: SIDES.map((d) => (told(el, `margin-${d.toLowerCase()}`) === null ? "auto" : px(s[`margin${d}`]))), inline: s.display.startsWith("inline") };
    if (el.dataset.slot) return { kind: "slot", slot: el.dataset.slot, free: "free" in el.dataset, item: "free" in el.dataset ? { ...item, width: null, height: null } : item, color: colour(s.color) };
    if (el.tagName === "svg") {
      const shapes = [...el.querySelectorAll("*")].map((x) => ({ tag: x.tagName, ...Object.fromEntries([...x.attributes].map((a) => [a.name, a.value])) }));
      const spin = /spin/.test(s.animationName);
      return { kind: "glyph", name: [...el.classList].find((c) => /^lucide-./.test(c))?.slice(7) ?? null, item: { ...item, width: px(s.width), height: px(s.height) }, color: colour(s.color), opacity: +s.opacity, stroke: px(s.strokeWidth), box: el.getAttribute("viewBox"), fill: s.fill !== "none", shapes, spin, turn: s.rotate === "none" ? 0 : parseFloat(s.rotate) };
    }
    if (box.height === 0 && s.overflowY !== "visible") return null; // shut
    const visible = [...el.children].filter((k) => getComputedStyle(k).display !== "none" && getComputedStyle(k).position !== "absolute");
    const odd = strange(el).filter((x) => !(visible.length < 2 && /^grid-(auto-flow|template-(columns|rows)): /.test(x)) && !(/^grid-(column|row)-(start|end): /.test(x) && el.parentElement && [...el.parentElement.children].filter((k) => getComputedStyle(k).display !== "none").length === 1) && !accept.some((a) => x.startsWith(a)));
    if (odd.length) refuse(el, odd.join("; "));
    if (s.textTransform !== "none") refuse(el, "text-transform");
    if (s.position === "absolute" || s.position === "fixed") refuse(el, `position ${s.position}`);
    if (s.display.includes("grid") && visible.length > 1) refuse(el, "grid"); // one thing in a grid is one thing in a box
    // ::before, ::after and an empty child out of the flow: only as a bar or a dot on the box, level with its middle.
    const mark = (q, what) => {
      const c = fill(el, q);
      if (SIDES.some((d) => px(q[`border${d}Width`]) && q[`border${d}Style`] !== "none")) refuse(el, `${what} with a border`);
      if (!c || !+q.opacity) return [];
      const w = px(q.width), h = px(q.height), m = new DOMMatrix(q.transform === "none" ? "" : q.transform), t = q.translate === "none" ? [0, 0] : q.translate.split(" ").map((v, i) => (v.endsWith("%") ? (parseFloat(v) / 100) * [w, h][i] : px(v)));
      const x = px(q.left) + m.e + t[0], y = px(q.top) + m.f + (t[1] ?? 0), tall = box.height - 2 * px(s.borderTopWidth);
      if (q.position !== "absolute" || Math.abs(y + h / 2 - tall / 2) > 0.6) refuse(el, `${what} that isn't level with the middle`);
      return [{ x, width: w * m.a, height: h * m.d, fill: +q.opacity === 1 ? c : [...c.slice(0, 3), c[3] * +q.opacity], radius: Math.min(999, px(q.borderTopLeftRadius)) }];
    };
    const marks = ["::before", "::after"].flatMap((p) => { const q = getComputedStyle(el, p); if (q.content === "none" || q.content === "normal" || q.display === "none") return []; if (q.content !== '""') refuse(el, p); return mark(q, p); });
    const apart = (k) => getComputedStyle(k).position === "absolute" && !k.childNodes.length && k.tagName !== "svg";
    for (const k of el.children) if (apart(k)) marks.push(...mark(getComputedStyle(k), "a bar"));
    if (marks.length > 1) refuse(el, "two marks");
    const flex = s.display.includes("flex"), widths = SIDES.map((d) => (s[`border${d}Style`] === "none" ? 0 : px(s[`border${d}Width`])));
    if (new Set(widths).size > 1) refuse(el, "a border on some sides");
    const radii = new Set(["TopLeft", "TopRight", "BottomLeft", "BottomRight"].map((c) => s[`border${c}Radius`]));
    if (radii.size > 1) refuse(el, "unlike corners");
    let kids = [];
    for (const n of el.childNodes) {
      const text = n.nodeType === 3 && n.data.trim();
      if (text) kids.push({ kind: "text", text, slot: slotOf[text] ?? null, item: { grow: 0, shrink: 1, width: null, height: null, minWidth: 0, maxWidth: null, minHeight: 0, self: null, margin: [0, 0, 0, 0], inline: true }, type: type(s) });
      else if (n.nodeType === 1 && !apart(n)) { const k = walk(n); if (k) kids.push(k); }
    }
    if (!flex && kids.length > 1 && kids.some((k) => k.item.inline)) refuse(el, "several things in a line of text");
    const sh = shadows(el, s), move = new DOMMatrix(s.transform === "none" ? "" : s.transform), shift = s.translate === "none" ? [0, 0] : s.translate.split(" ").map((v) => (v.endsWith("%") ? refuse(el, "translate in %") : px(v)));
    if (move.a !== 1 || move.b || move.c || move.d !== 1) refuse(el, `transform ${s.transform}`);
    const outline = s.outlineStyle === "none" ? null : colour(s.outlineColor);
    return { kind: "box", item, kids, direction: flex ? s.flexDirection : "column", wrap: flex && s.flexWrap === "wrap", gap: flex ? [px(s.rowGap), px(s.columnGap)] : [0, 0], align: flex ? s.alignItems.replace("normal", "stretch") : "stretch", justify: flex ? s.justifyContent.replace("normal", "flex-start") : "flex-start",
      padding: SIDES.map((d) => px(s[`padding${d}`])), border: widths[0], line: widths[0] ? colour(s.borderTopColor) : null, fill: fill(el, s), radius: Math.min(999, px(s.borderTopLeftRadius)), opacity: +s.opacity, shift: [move.e + shift[0], move.f + (shift[1] ?? 0)], ring: sh.rings[0] ?? null, inner: sh.inner, marks, glow: sh.glows[0] ?? null, glow2: sh.glows[1] ?? null, outline: outline && { color: outline, width: px(s.outlineWidth), offset: px(s.outlineOffset) },
      motion: s.transitionProperty === "none" || !parseFloat(s.transitionDuration) ? null : { seconds: parseFloat(s.transitionDuration), curve: (s.transitionTimingFunction.match(/cubic-bezier\(([^)]*)\)/)?.[1] ?? { ease: "0.25, 0.1, 0.25, 1", linear: "0, 0, 1, 1" }[s.transitionTimingFunction.split(",")[0]] ?? "0.25, 0.1, 0.25, 1").split(",").map(Number) } };
  };
  return walk(root);
};
