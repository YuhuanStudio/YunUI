"use client";

import { Chip } from "../primitives/chip";

interface CategoryFilterProps {
  categories: string[];
  selectedCategory?: string;
  /** Called with the chosen category, or null for "all". Host owns routing. */
  onSelect: (category: string | null) => void;
  /** Localized label for the "all posts" button; defaults to English. */
  allLabel?: string;
}

/** One row of `Chip`s: every category, and "all" first. */
export function CategoryFilter({ categories, selectedCategory, onSelect, allLabel = "All Posts" }: CategoryFilterProps) {
  return (
    <div className="mb-8 flex flex-wrap gap-1.5">
      <Chip pressed={!selectedCategory} onClick={() => onSelect(null)}>{allLabel}</Chip>
      {categories.map((category) => (
        <Chip key={category} pressed={selectedCategory === category} onClick={() => onSelect(category)} title={category} className="max-w-full">
          <span className="truncate">{category}</span>
        </Chip>
      ))}
    </div>
  );
}
