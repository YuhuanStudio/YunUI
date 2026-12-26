"use client";
import { StateMessage } from './chunk-ZJSDBAUT.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx } from 'react/jsx-runtime';

function EmptyState({ icon, title, description, action, size = "default", className }) {
  const compact = size === "compact";
  return /* @__PURE__ */ jsx(
    StateMessage,
    {
      as: size === "inline" ? "p" : "h3",
      size: size === "default" ? "section" : "panel",
      icon,
      title,
      description,
      action,
      className: cn(compact && "mx-0 max-w-none items-start justify-start gap-2 p-0 text-left", size === "inline" && "max-w-[260px]", className)
    }
  );
}

export { EmptyState };
//# sourceMappingURL=chunk-5UGEHASG.js.map
//# sourceMappingURL=chunk-5UGEHASG.js.map