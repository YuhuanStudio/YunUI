"use client";
import * as React from 'react';

// src/lib/theme.ts
var YUNUI_PALETTES = [
  "gray",
  "sand",
  "slate",
  "mint",
  "rose",
  "dusk",
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "moss",
  "green",
  "emerald",
  "teal",
  "aqua",
  "cyan",
  "blue",
  "indigo",
  "violet",
  "plum",
  "magenta",
  "fuchsia",
  "pink"
];
var YUNUI_THEME_PRESETS = {
  aurora: { label: "Aurora", brand: "blue", accent: "violet", neutral: "slate" },
  sunset: { label: "Sunset", brand: "orange", accent: "pink", neutral: "sand" },
  forest: { label: "Forest", brand: "green", accent: "lime", neutral: "gray" },
  ocean: { label: "Ocean", brand: "cyan", accent: "teal", neutral: "slate" },
  grape: { label: "Grape", brand: "violet", accent: "magenta", neutral: "dusk" },
  ember: { label: "Ember", brand: "red", accent: "amber", neutral: "sand" },
  lagoon: { label: "Lagoon", brand: "teal", accent: "emerald", neutral: "mint" },
  blossom: { label: "Blossom", brand: "pink", accent: "fuchsia", neutral: "rose" },
  royal: { label: "Royal", brand: "indigo", accent: "blue", neutral: "slate" },
  citrus: { label: "Citrus", brand: "lime", accent: "yellow", neutral: "sand" },
  orchid: { label: "Orchid", brand: "plum", accent: "violet", neutral: "dusk" },
  mono: { label: "Mono", brand: "gray", accent: "gray", neutral: "gray" }
};
var ATTR = {
  brand: "data-brand",
  accent: "data-accent",
  neutral: "data-neutral",
  solid: "data-solid",
  surface: "data-surface",
  theme: "data-theme",
  accentSource: "data-accent-source"
};
function resolveTarget(el) {
  if (el) return el;
  return typeof document !== "undefined" ? document.documentElement : null;
}
var hold = null;
var held = 0;
function holdTransitions() {
  if (typeof document === "undefined" || typeof requestAnimationFrame === "undefined" || !document.adoptedStyleSheets) return;
  if (!hold) {
    hold = new CSSStyleSheet();
    hold.replaceSync("*,*::before,*::after{transition:none!important}");
  }
  const sheet = hold;
  if (held++ === 0) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (--held === 0) document.adoptedStyleSheets = document.adoptedStyleSheets.filter((one) => one !== sheet);
  }));
}
function applyTheme(theme, el) {
  const target = resolveTarget(el);
  if (!target) return;
  const changes = Object.keys(theme).some((key) => ATTR[key] && (target.getAttribute(ATTR[key]) ?? null) !== (theme[key] ?? null));
  if (!changes) return;
  if (target === document.documentElement) holdTransitions();
  for (const key of Object.keys(theme)) {
    const value = theme[key];
    const attr = ATTR[key];
    if (!attr) continue;
    if (value == null) target.removeAttribute(attr);
    else target.setAttribute(attr, value);
  }
}
function readTheme(el) {
  const target = resolveTarget(el);
  const out = {};
  if (!target) return out;
  for (const key of Object.keys(ATTR)) {
    const v = target.getAttribute(ATTR[key]);
    if (v != null) out[key] = v;
  }
  return out;
}
var STORAGE_KEY = "yunui-theme";
function useYunUITheme(defaults = {}) {
  const [theme, setTheme] = React.useState(defaults);
  React.useEffect(() => {
    let stored = {};
    try {
      stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
    }
    const merged = { ...defaults, ...stored };
    setTheme(merged);
    applyTheme(merged);
  }, []);
  const update = React.useCallback((patch) => {
    setTheme((prev) => {
      const next = { ...prev, ...patch };
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
      }
      return next;
    });
  }, []);
  return [theme, update];
}

export { YUNUI_PALETTES, YUNUI_THEME_PRESETS, applyTheme, holdTransitions, readTheme, useYunUITheme };
//# sourceMappingURL=chunk-QVIJB5T7.js.map
//# sourceMappingURL=chunk-QVIJB5T7.js.map