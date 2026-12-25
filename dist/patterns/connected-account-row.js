"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { Clock, Loader2, X } from 'lucide-react';
import { cn } from '../lib/cn.js';

function ConnectedAccountRow({
  icon,
  badge,
  avatarUrl,
  name,
  subname,
  detail,
  time,
  onUnlink,
  unlinking,
  unlinkLabel,
  className
}) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-3 p-3 rounded-xl bg-(--bg-elevated) border border-border", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "relative shrink-0", children: [
      avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        /* @__PURE__ */ jsx("img", { src: avatarUrl, alt: "", className: "w-9 h-9 rounded-full object-cover ring-2 ring-border" })
      ) : /* @__PURE__ */ jsx("div", { className: "w-9 h-9 rounded-xl bg-tile flex items-center justify-center [&>svg]:size-[18px]", children: icon }),
      badge != null && /* @__PURE__ */ jsx("div", { className: "absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-md bg-(--bg-elevated) border border-border flex items-center justify-center [&>svg]:size-3", children: badge })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsx("span", { className: "text-sm font-medium capitalize", children: name }),
        subname != null && /* @__PURE__ */ jsxs("span", { className: "text-xs text-(--text-secondary) truncate", children: [
          "\xB7 ",
          subname
        ] })
      ] }),
      detail != null && /* @__PURE__ */ jsx("div", { className: "line-clamp-2 text-xs text-(--text-tertiary)", children: detail }),
      time != null && /* @__PURE__ */ jsxs("div", { className: "text-[10px] text-(--text-tertiary) flex items-center gap-1 mt-0.5", children: [
        /* @__PURE__ */ jsx(Clock, { size: 8 }),
        time
      ] })
    ] }),
    onUnlink && /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: onUnlink,
        disabled: unlinking,
        title: unlinkLabel,
        "aria-label": unlinkLabel,
        className: "p-1.5 hover:bg-error-soft rounded text-(--text-tertiary) hover:text-error transition-colors shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        children: unlinking ? /* @__PURE__ */ jsx(Loader2, { size: 14, className: "animate-spin" }) : /* @__PURE__ */ jsx(X, { size: 14 })
      }
    )
  ] });
}

export { ConnectedAccountRow };
//# sourceMappingURL=connected-account-row.js.map
//# sourceMappingURL=connected-account-row.js.map