"use client";
import { watchTheme, holdTransitions } from './chunk-YQZMSOMH.js';
import * as React from 'react';

watchTheme();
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
function applyTheme(theme, el) {
  const target = resolveTarget(el);
  if (!target) return;
  const changed = Object.keys(theme).filter((key) => {
    const now = ATTR[key] && target.getAttribute(ATTR[key]);
    return ATTR[key] && now !== (theme[key] ?? null) && !(key === "accentSource" && now === null && theme[key] === "mono");
  });
  if (!changed.length) return;
  holdTransitions();
  for (const key of changed) {
    const value = theme[key];
    if (value == null) target.removeAttribute(ATTR[key]);
    else target.setAttribute(ATTR[key], value);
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

export { YUNUI_PALETTES, YUNUI_THEME_PRESETS, applyTheme, readTheme, useYunUITheme };
//# sourceMappingURL=chunk-LXDQPOLR.js.map
//# sourceMappingURL=chunk-LXDQPOLR.js.map