"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '../index.js';
import { useYunUI } from '../adapters/context.js';

function MediaPageHeader({ title, description, isSyncing, syncError, onSync, stats }) {
  const t = useYunUI().useT("components.mediaPageHeader");
  return /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", children: [
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("h1", { className: "heading-xl", children: title }),
        /* @__PURE__ */ jsx("p", { className: "text-body mt-1", children: description })
      ] }),
      /* @__PURE__ */ jsxs(Button, { variant: "ghost", size: "sm", onClick: onSync, disabled: isSyncing, className: "text-muted-foreground hover:text-(--text-primary) active:text-(--text-primary) shrink-0 self-start sm:self-auto", children: [
        /* @__PURE__ */ jsx(RefreshCw, { size: 16, className: isSyncing ? "animate-spin" : "" }),
        /* @__PURE__ */ jsx("span", { className: "ml-2", children: isSyncing ? t("syncing") : t("sync") })
      ] })
    ] }),
    syncError && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 p-3 rounded-lg bg-error-soft border border-error-soft text-error text-sm", children: [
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
  return /* @__PURE__ */ jsxs("div", { className: "empty-state py-16", children: [
    /* @__PURE__ */ jsx(Icon, { size: 40, className: "text-muted-foreground/40 mb-3" }),
    /* @__PURE__ */ jsx("div", { className: "font-medium mb-1", children: title }),
    /* @__PURE__ */ jsx("div", { className: "text-caption", children: description }),
    action && /* @__PURE__ */ jsx("div", { className: "mt-4", children: action })
  ] });
}
function MediaLoadingState({ message }) {
  const t = useYunUI().useT("components.mediaPageHeader");
  const displayMessage = message ?? t("loading");
  return /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center py-16", children: [
    /* @__PURE__ */ jsx(RefreshCw, { size: 24, className: "animate-spin text-muted-foreground" }),
    /* @__PURE__ */ jsx("span", { className: "ml-3 text-muted-foreground", children: displayMessage })
  ] });
}
function MediaErrorState({ message, onRetry }) {
  const t = useYunUI().useT("components.mediaPageHeader");
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center py-16 text-center", children: [
    /* @__PURE__ */ jsx(AlertCircle, { size: 40, className: "text-error opacity-50 mb-3" }),
    /* @__PURE__ */ jsx("div", { className: "font-medium text-error mb-1", children: t("error") }),
    /* @__PURE__ */ jsx("div", { className: "text-caption mb-4", children: message }),
    onRetry && /* @__PURE__ */ jsxs(Button, { variant: "outline", size: "sm", onClick: onRetry, children: [
      /* @__PURE__ */ jsx(RefreshCw, { size: 14, className: "mr-2" }),
      t("retry")
    ] })
  ] });
}

export { MediaEmptyState, MediaErrorState, MediaLoadingState, MediaPageHeader };
//# sourceMappingURL=media-page-header.js.map
//# sourceMappingURL=media-page-header.js.map