import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { watchTheme } from "./theme-still";

// Here because every component comes through: a theme changed by anybody is made without a fade (browser only).
watchTheme();

// YunUI's own font sizes. Unregistered, tailwind-merge reads `text-ui` as a colour and drops the real one beside it.
const twMerge = extendTailwindMerge({ extend: { classGroups: { "font-size": [{ text: ["2xs", "ui"] }] } } });

/**
 * Merge class names with Tailwind-aware conflict resolution.
 * `cn("px-4", "px-8")` → `"px-8"`.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
