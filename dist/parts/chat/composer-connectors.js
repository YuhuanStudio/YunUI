"use client";
import { Switch } from '../../chunk-DENWUOCX.js';
import { TextShimmer } from '../../chunk-4VHU44YT.js';
import '../../chunk-L7S3OPDA.js';
import { rowHeadingClass, TextAction } from '../../chunk-OKETOVS5.js';
import '../../chunk-QPQLRDFA.js';
import '../../chunk-LDSQY7D7.js';
import '../../chunk-YQZMSOMH.js';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

function ComposerConnectorList({ connectors, labels }) {
  const connectLabel = labels?.connect ?? "Connect";
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("div", { "aria-hidden": true, className: rowHeadingClass, children: labels?.connectors ?? "Connectors" }),
    /* @__PURE__ */ jsx("ul", { className: "m-0 list-none p-0", children: connectors.items.map((item) => {
      const status = item.status ?? "connected";
      const action = status === "failed" ? labels?.reconnect ?? "Sign in again" : connectLabel;
      return /* @__PURE__ */ jsxs("li", { "data-status": status, className: "flex min-h-10 items-center gap-2.5 py-1 pl-(--row-x) pr-(--row-x)", children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex size-5 shrink-0 items-center justify-center text-soft [&_svg]:size-4", children: item.icon }),
        /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 flex-col", children: [
          /* @__PURE__ */ jsx("span", { title: item.label, className: "truncate text-ui font-medium text-foreground", children: item.label }),
          item.description != null && /* @__PURE__ */ jsx("span", { className: "truncate text-2xs text-muted-foreground", children: item.description })
        ] }),
        status === "connected" ? /* @__PURE__ */ jsx(Switch, { label: item.label, checked: !!item.enabled, onCheckedChange: (on) => connectors.onToggle(item.id, on) }) : status === "connecting" ? /* @__PURE__ */ jsx("span", { role: "status", className: "shrink-0 text-xs", children: /* @__PURE__ */ jsx(TextShimmer, { text: labels?.connecting ?? "Connecting\u2026" }) }) : /* @__PURE__ */ jsx(TextAction, { disabled: !connectors.onConnect, "aria-label": `${action}: ${item.label}`, onClick: () => connectors.onConnect?.(item.id), className: "bg-selected text-foreground hover:bg-hover", children: action })
      ] }, item.id);
    }) }),
    connectors.onManage && /* @__PURE__ */ jsx("div", { className: "mt-2", children: /* @__PURE__ */ jsx("button", { type: "button", onClick: connectors.onManage, className: "dropdown-item min-h-8 w-full text-left focus-ring-inset", children: labels?.manageConnectors ?? "Manage connectors" }) })
  ] });
}

export { ComposerConnectorList };
//# sourceMappingURL=composer-connectors.js.map
//# sourceMappingURL=composer-connectors.js.map