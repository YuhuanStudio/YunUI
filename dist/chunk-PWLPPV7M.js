"use client";
import { StateMessage } from './chunk-TUUM3HXP.js';
import { cn } from './chunk-QPQLRDFA.js';
import { jsx } from 'react/jsx-runtime';

function EmptyState({ icon, title, description, action, size = "default", className, details, detailsLabels }) {
  const compact = size === "compact";
  return /* @__PURE__ */ jsx(
    StateMessage,
    {
      as: size === "inline" || size === "line" ? "p" : "h3",
      size: size === "default" ? "section" : size === "line" ? "line" : "panel",
      icon,
      title,
      description,
      action,
      details,
      detailsLabels,
      className: cn(compact && "mx-0 max-w-none items-start justify-start gap-2 p-0 text-left", size === "inline" && "[--state-width:28rem]", size === "line" && "min-h-7 justify-start px-0 py-1 text-start [--state-width:100%]", className)
    }
  );
}

export { EmptyState };
//# sourceMappingURL=chunk-PWLPPV7M.js.map
//# sourceMappingURL=chunk-PWLPPV7M.js.map