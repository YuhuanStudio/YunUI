"use client";
import { StateMessage } from './chunk-TUUM3HXP.js';
import { jsx } from 'react/jsx-runtime';

function PageLoadingState({ message, compact }) {
  return /* @__PURE__ */ jsx(StateMessage, { status: "loading", size: compact ? "panel" : "section", title: message });
}
function PageErrorState({ message, onRetry, retryLabel, compact, details, detailsLabels }) {
  return /* @__PURE__ */ jsx(StateMessage, { status: "error", size: compact ? "panel" : "section", title: message, onRetry, retryLabel, details, detailsLabels });
}
function PageEmptyState({ icon: Icon, title, description, action, compact }) {
  return /* @__PURE__ */ jsx(StateMessage, { size: compact ? "panel" : "section", icon: Icon && /* @__PURE__ */ jsx(Icon, { "aria-hidden": "true" }), title, description, action });
}

export { PageEmptyState, PageErrorState, PageLoadingState };
//# sourceMappingURL=chunk-7DSCSXUI.js.map
//# sourceMappingURL=chunk-7DSCSXUI.js.map