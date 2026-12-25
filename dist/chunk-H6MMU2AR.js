"use client";
import { StateMessage } from './chunk-PZCKDVUV.js';
import { jsx } from 'react/jsx-runtime';

function PageLoadingState({ message, compact }) {
  return /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: compact ? "panel" : "section", title: message });
}
function PageErrorState({ message, onRetry, retryLabel, compact }) {
  return /* @__PURE__ */ jsx(StateMessage, { status: "error", size: compact ? "panel" : "section", title: message, onRetry, retryLabel });
}
function PageEmptyState({ icon: Icon, title, description, action, compact }) {
  return /* @__PURE__ */ jsx(StateMessage, { size: compact ? "panel" : "section", icon: Icon && /* @__PURE__ */ jsx(Icon, { "aria-hidden": "true" }), title, description, action });
}

export { PageEmptyState, PageErrorState, PageLoadingState };
//# sourceMappingURL=chunk-H6MMU2AR.js.map
//# sourceMappingURL=chunk-H6MMU2AR.js.map