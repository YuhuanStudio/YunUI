"use client";
import { StateMessage } from './chunk-EQYMTD6M.js';
import { Button } from './chunk-GP6DZ4YF.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function MediaPageHeader({ title, description, isSyncing, syncError, onSync, stats }) {
  const t = useYunUI().useT("components.mediaPageHeader");
  return /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("h1", { className: "heading-xl", children: title }),
        /* @__PURE__ */ jsx("p", { className: "text-body mt-1", children: description })
      ] }),
      /* @__PURE__ */ jsxs(Button, { variant: "ghost", size: "sm", onClick: onSync, disabled: isSyncing, className: "text-muted-foreground hover:text-foreground active:text-foreground shrink-0 self-start sm:self-auto", children: [
        /* @__PURE__ */ jsx(RefreshCw, { size: 14, className: isSyncing ? "animate-spin" : "" }),
        isSyncing ? t("syncing") : t("sync")
      ] })
    ] }),
    syncError && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 rounded-xl p-3 surface-error text-ui text-error", children: [
      /* @__PURE__ */ jsx(AlertCircle, { size: 16 }),
      /* @__PURE__ */ jsx("span", { children: syncError })
    ] }),
    stats && stats.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground", children: stats.map((stat, index) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ jsx("span", { className: "font-medium text-foreground", children: stat.value }),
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
//# sourceMappingURL=chunk-VUBQQQKH.js.map
//# sourceMappingURL=chunk-VUBQQQKH.js.map