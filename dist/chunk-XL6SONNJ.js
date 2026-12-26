"use client";
import { Alert } from './chunk-7VV75KW5.js';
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
//# sourceMappingURL=chunk-XL6SONNJ.js.map
//# sourceMappingURL=chunk-XL6SONNJ.js.map