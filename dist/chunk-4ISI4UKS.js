"use client";
import { Alert } from './chunk-DRVDNLLQ.js';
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
//# sourceMappingURL=chunk-4ISI4UKS.js.map
//# sourceMappingURL=chunk-4ISI4UKS.js.map