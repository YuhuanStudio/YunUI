"use client";
import { Alert } from './chunk-GMHZASW3.js';
import { jsx } from 'react/jsx-runtime';

function Banner({ tone = "info", title, description, dismissible, onDismiss, role, ...rest }) {
  return /* @__PURE__ */ jsx(
    Alert,
    {
      ...rest,
      variant: tone === "critical" ? "error" : tone,
      title,
      titleInline: true,
      role,
      onDismiss: dismissible ? () => onDismiss?.() : void 0,
      children: description
    }
  );
}

export { Banner };
//# sourceMappingURL=chunk-5WE2UHJ2.js.map
//# sourceMappingURL=chunk-5WE2UHJ2.js.map