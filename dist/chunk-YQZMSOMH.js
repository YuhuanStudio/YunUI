"use client";
// src/lib/theme-still.ts
var STILL = "data-yunui-still";
var HELD = "{transition:none!important}";
var ATTRIBUTES = ["data-theme", "data-brand", "data-accent", "data-neutral", "data-accent-source"];
var CLASSES = ["dark", "light", "true-black"];
var holds = /* @__PURE__ */ new WeakMap();
var holdOf = (tree) => {
  let one = holds.get(tree);
  if (!one) holds.set(tree, one = { sheet: null, builtFor: "", held: 0, queries: [] });
  return one;
};
var inside = /* @__PURE__ */ new Map();
var applies = (query) => typeof matchMedia !== "function" || matchMedia(query).matches;
function collect(rules, parent, found, queries) {
  for (const rule of Array.from(rules)) {
    const { selectorText, style, cssRules, styleSheet, media } = rule;
    const query = media?.mediaText;
    if (query) {
      if (!queries.includes(query)) queries.push(query);
      if (!applies(query)) continue;
    }
    let selector = parent;
    if (selectorText !== void 0) {
      selector = !parent ? selectorText : selectorText.includes("&") ? selectorText.replaceAll("&", `:is(${parent})`) : `:is(${parent}) ${selectorText}`;
    }
    if (selector && style && (style.transition || style.transitionProperty || style.transitionDuration) && style.transition !== "none" && style.transitionProperty !== "none" && style.transitionDuration !== "0s") found.add(selector);
    if (styleSheet) {
      try {
        collect(styleSheet.cssRules, "", found, queries);
      } catch {
      }
    }
    if (cssRules?.length) collect(cssRules, selector, found, queries);
  }
}
function each(list) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (c === "\\") i++;
    else if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (c === "," && !depth) {
      out.push(list.slice(from, i));
      from = i + 1;
    }
  }
  out.push(list.slice(from));
  return out.map((one) => one.trim());
}
function under(selector, shadow) {
  const pseudo = /(::[\w-]+|:before|:after)$/.exec(selector)?.[0] ?? "";
  let base = selector.slice(0, selector.length - pseudo.length);
  if (!base || /[\s>+~]$/.test(base)) base += "*";
  if (shadow) return base.includes(":host") ? "" : `:host([${STILL}]) :is(${base})${pseudo}${HELD}`;
  return `html[${STILL}] :is(${base})${pseudo}${HELD}
html[${STILL}]:is(${base})${pseudo}${HELD}`;
}
function holdSheet(tree) {
  const hold = holdOf(tree);
  const sheets = [...Array.from(tree.styleSheets), ...tree.adoptedStyleSheets.filter((one) => one !== hold.sheet)];
  hold.sheet ??= new CSSStyleSheet();
  let key = `${sheets.length}`;
  const readable = [];
  let unknown = false;
  for (const sheet of sheets) {
    try {
      key += `,${sheet.cssRules.length}`;
      readable.push(sheet);
    } catch {
      if (!/font|typekit/i.test(sheet.href ?? "")) unknown = true;
    }
  }
  key += `,${unknown},${hold.queries.map(applies).join("")}`;
  if (key === hold.builtFor) return hold.sheet;
  hold.queries = [];
  const found = /* @__PURE__ */ new Set(['[style*="transition"]']);
  for (const sheet of readable) collect(sheet.cssRules, "", found, hold.queries);
  if (unknown) found.add("*").add("::before").add("::after");
  hold.sheet.replaceSync([...found].flatMap(each).map((one) => under(one, tree !== document)).join("\n"));
  hold.builtFor = `${key.slice(0, key.lastIndexOf(",") + 1)}${hold.queries.map(applies).join("")}`;
  return hold.sheet;
}
var supported = () => typeof document !== "undefined" && typeof requestAnimationFrame !== "undefined" && !!document.adoptedStyleSheets;
function holdTransitions(roots = []) {
  if (!supported()) return;
  const trees = /* @__PURE__ */ new Set([document, ...inside.keys(), ...roots]);
  for (const tree of trees) {
    const hold = holdOf(tree);
    const sheet = holdSheet(tree);
    if (!tree.adoptedStyleSheets.includes(sheet)) tree.adoptedStyleSheets = [...tree.adoptedStyleSheets, sheet];
    const root = tree === document ? document.documentElement : tree.host;
    if (hold.held++ === 0) root.setAttribute(STILL, "");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (--hold.held === 0) root.removeAttribute(STILL);
    }));
  }
}
function themeOf(root) {
  return [...CLASSES.map((name) => root.classList.contains(name)), ...ATTRIBUTES.map((name) => root.getAttribute(name))].join("|");
}
function watch(root) {
  let theme = themeOf(root);
  const observer = new MutationObserver(() => {
    const next = themeOf(root);
    if (next === theme) return;
    theme = next;
    holdTransitions();
  });
  observer.observe(root, { attributes: true, attributeFilter: ["class", ...ATTRIBUTES] });
  return observer;
}
function ahead(tree) {
  const write = () => {
    if (supported()) holdSheet(tree);
  };
  if (typeof requestIdleCallback === "function") requestIdleCallback(write);
  else setTimeout(write, 1e3);
}
var watching = false;
function watchTheme() {
  if (watching || typeof window === "undefined" || typeof MutationObserver === "undefined") return;
  watching = true;
  watch(document.documentElement);
  if (document.readyState === "complete") ahead(document);
  else window.addEventListener("load", () => ahead(document), { once: true });
}
function holdInside(roots) {
  if (typeof MutationObserver === "undefined") return () => {
  };
  const observers = roots.map((root) => {
    inside.set(root, (inside.get(root) ?? 0) + 1);
    ahead(root);
    return watch(root.host);
  });
  return () => {
    observers.forEach((observer) => observer.disconnect());
    for (const root of roots) {
      const left = inside.get(root) - 1;
      if (left) inside.set(root, left);
      else inside.delete(root);
    }
  };
}

export { holdInside, holdTransitions, watchTheme };
//# sourceMappingURL=chunk-YQZMSOMH.js.map
//# sourceMappingURL=chunk-YQZMSOMH.js.map