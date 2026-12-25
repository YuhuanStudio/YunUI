"use client";
import { PageHeader } from './chunk-EGKCNTUS.js';
import { Alert } from './chunk-IZAGOZ3A.js';
import { StateMessage } from './chunk-PZCKDVUV.js';
import { Button } from './chunk-IERJ7TNA.js';
import { useYunUI } from './chunk-PQGWA4C6.js';
import { RefreshCw } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function MediaPageHeader({ title, description, isSyncing, syncError, onSync, stats }) {
  const t = useYunUI().useT("components.mediaPageHeader");
  return /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsx(
      PageHeader,
      {
        title,
        description,
        actions: /* @__PURE__ */ jsxs(Button, { variant: "secondary", size: "sm", onClick: onSync, disabled: isSyncing, children: [
          /* @__PURE__ */ jsx(RefreshCw, { size: 14, "aria-hidden": true, className: isSyncing ? "animate-spin motion-reduce:animate-none" : void 0 }),
          isSyncing ? t("syncing") : t("sync")
        ] })
      }
    ),
    syncError && /* @__PURE__ */ jsx(Alert, { variant: "error", className: "text-ui", children: syncError }),
    stats && stats.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-x-4 gap-y-1 text-ui text-muted-foreground", children: stats.map((stat, index) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ jsx("span", { className: "font-medium tabular-nums text-foreground", children: stat.value }),
      /* @__PURE__ */ jsx("span", { children: stat.label })
    ] }, index)) })
  ] });
}
function MediaEmptyState({ icon: Icon, title, description, action }) {
  return /* @__PURE__ */ jsx(StateMessage, { icon: /* @__PURE__ */ jsx(Icon, { "aria-hidden": "true" }), title, description, action });
}
function MediaLoadingState({ message }) {
  const t = useYunUI().useT("components.mediaPageHeader");
  return /* @__PURE__ */ jsx(StateMessage, { status: "loading", title: message ?? t("loading") });
}
function MediaErrorState({ message, onRetry }) {
  const t = useYunUI().useT("components.mediaPageHeader");
  return /* @__PURE__ */ jsx(StateMessage, { status: "error", title: t("error"), description: message, onRetry, retryLabel: t("retry") });
}

export { MediaEmptyState, MediaErrorState, MediaLoadingState, MediaPageHeader };
//# sourceMappingURL=chunk-OZ32MEB7.js.map
//# sourceMappingURL=chunk-OZ32MEB7.js.map