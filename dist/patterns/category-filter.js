"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { Button } from '../index.js';

function CategoryFilter({
  categories,
  selectedCategory,
  onSelect,
  allLabel = "All Posts"
}) {
  const handleCategoryClick = onSelect;
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-2 mb-8", children: [
    /* @__PURE__ */ jsx(
      Button,
      {
        variant: "ghost",
        size: "sm",
        onClick: () => handleCategoryClick(null),
        "aria-pressed": !selectedCategory,
        className: !selectedCategory ? "font-semibold" : "",
        style: !selectedCategory ? { background: "var(--bg-elevated)", color: "var(--text-primary)" } : void 0,
        children: allLabel
      }
    ),
    categories.map((category) => /* @__PURE__ */ jsx(
      Button,
      {
        variant: "ghost",
        size: "sm",
        onClick: () => handleCategoryClick(category),
        "aria-pressed": selectedCategory === category,
        className: selectedCategory === category ? "font-semibold" : "",
        style: selectedCategory === category ? { background: "var(--bg-elevated)", color: "var(--text-primary)" } : void 0,
        children: category
      },
      category
    ))
  ] });
}

export { CategoryFilter };
//# sourceMappingURL=category-filter.js.map
//# sourceMappingURL=category-filter.js.map