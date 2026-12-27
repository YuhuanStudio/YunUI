"use client";
import { Chip } from './chunk-HGQBRE7I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function CategoryFilter({ categories, selectedCategory, onSelect, allLabel = "All Posts" }) {
  return /* @__PURE__ */ jsxs("div", { className: "mb-8 flex flex-wrap gap-1.5", children: [
    /* @__PURE__ */ jsx(Chip, { pressed: !selectedCategory, onClick: () => onSelect(null), children: allLabel }),
    categories.map((category) => /* @__PURE__ */ jsx(Chip, { pressed: selectedCategory === category, onClick: () => onSelect(category), title: category, className: "max-w-full", children: /* @__PURE__ */ jsx("span", { className: "truncate", children: category }) }, category))
  ] });
}

export { CategoryFilter };
//# sourceMappingURL=chunk-ST3VEBS3.js.map
//# sourceMappingURL=chunk-ST3VEBS3.js.map