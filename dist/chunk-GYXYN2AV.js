"use client";
// src/lib/theme-still.ts
var STILL = "data-yunui-still";
var HELD = "{transition:none!important}";
var ATTRIBUTES = ["data-theme", "data-brand", "data-accent", "data-neutral", "data-accent-source"];
var CLASSES = ["dark", "light", "true-black"];
var hold = null;
var builtFor = "";
var held = 0;
var queries = [];
var applies = (query) => typeof matchMedia !== "function" || matchMedia(query).matches;
function collect(rules, parent, found) {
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
        collect(styleSheet.cssRules, "", found);
      } catch {
      }
    }
    if (cssRules?.length) collect(cssRules, selector, found);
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
function under(selector) {
  const pseudo = /(::[\w-]+|:before|:after)$/.exec(selector)?.[0] ?? "";
  let base = selector.slice(0, selector.length - pseudo.length);
  if (!base || /[\s>+~]$/.test(base)) base += "*";
  return `html[${STILL}] :is(${base})${pseudo}${HELD}
html[${STILL}]:is(${base})${pseudo}${HELD}`;
}
function holdSheet() {
  const sheets = [...Array.from(document.styleSheets), ...document.adoptedStyleSheets.filter((one) => one !== hold)];
  hold ??= new CSSStyleSheet();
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
  key += `,${unknown},${queries.map(applies).join("")}`;
  if (key === builtFor) return hold;
  queries = [];
  const found = /* @__PURE__ */ new Set(['[style*="transition"]']);
  for (const sheet of readable) collect(sheet.cssRules, "", found);
  if (unknown) found.add("*").add("::before").add("::after");
  hold.replaceSync([...found].flatMap(each).map(under).join("\n"));
  builtFor = `${key.slice(0, key.lastIndexOf(",") + 1)}${queries.map(applies).join("")}`;
  return hold;
}
var supported = () => typeof document !== "undefined" && typeof requestAnimationFrame !== "undefined" && !!document.adoptedStyleSheets;
function holdTransitions() {
  if (!supported()) return;
  const sheet = holdSheet();
  if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  const root = document.documentElement;
  if (held++ === 0) root.setAttribute(STILL, "");
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (--held === 0) root.removeAttribute(STILL);
  }));
}
function themeOf(root) {
  return [...CLASSES.map((name) => root.classList.contains(name)), ...ATTRIBUTES.map((name) => root.getAttribute(name))].join("|");
}
var watching = false;
function watchTheme() {
  if (watching || typeof window === "undefined" || typeof MutationObserver === "undefined") return;
  watching = true;
  const root = document.documentElement;
  let theme = themeOf(root);
  new MutationObserver(() => {
    const next = themeOf(root);
    if (next === theme) return;
    theme = next;
    holdTransitions();
  }).observe(root, { attributes: true, attributeFilter: ["class", ...ATTRIBUTES] });
  const ahead = () => {
    if (supported()) holdSheet();
  };
  const later = () => typeof requestIdleCallback === "function" ? requestIdleCallback(ahead) : setTimeout(ahead, 1e3);
  if (document.readyState === "complete") later();
  else window.addEventListener("load", later, { once: true });
}

export { holdTransitions, watchTheme };
//# sourceMappingURL=chunk-GYXYN2AV.js.map
//# sourceMappingURL=chunk-GYXYN2AV.js.map