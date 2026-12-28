"use client";
import { StateMessage } from './chunk-466I2JDO.js';
import { cn } from './chunk-QPQLRDFA.js';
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
      className: cn(compact && "mx-0 max-w-none items-start justify-start gap-2 p-0 text-left", size === "inline" && "[--state-width:28rem]", className)
    }
  );
}

export { EmptyState };
//# sourceMappingURL=chunk-WTKXAV7K.js.map
//# sourceMappingURL=chunk-WTKXAV7K.js.map