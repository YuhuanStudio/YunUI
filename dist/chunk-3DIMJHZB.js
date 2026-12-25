"use client";
import { useInRowList, rowBoxClass } from './chunk-AVK3SMJV.js';
import { IconTile } from './chunk-LLPIGRPP.js';
import { SpinnerGlyph } from './chunk-DRQJL6LP.js';
import { TextAction } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { isValidElement } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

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
  unlinkText,
  className
}) {
  const listed = useInRowList();
  const repeats = !avatarUrl && isValidElement(badge) && isValidElement(icon) && badge.type === icon.type;
  return /* @__PURE__ */ jsxs("div", { className: cn(!listed && rowBoxClass, "flex min-h-11 items-center gap-2 p-3", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "relative shrink-0", children: [
      avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        /* @__PURE__ */ jsx("img", { src: avatarUrl, alt: "", className: "size-8 rounded-full object-cover ring-1 ring-border" })
      ) : /* @__PURE__ */ jsx(IconTile, { size: 32, className: "text-foreground", children: icon }),
      badge != null && !repeats && /* @__PURE__ */ jsx("span", { className: "absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full border border-border bg-popover [&>svg]:size-2.5", children: badge })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-1.5", children: [
        /* @__PURE__ */ jsx("span", { title: typeof name === "string" ? name : void 0, className: "min-w-0 max-w-full shrink-0 truncate text-ui font-medium capitalize text-foreground", children: name }),
        subname != null && /* @__PURE__ */ jsxs("span", { className: "min-w-0 truncate text-2xs text-muted-foreground", children: [
          "\xB7 ",
          subname
        ] })
      ] }),
      detail != null && /* @__PURE__ */ jsx("div", { className: "line-clamp-2 break-words text-2xs text-muted-foreground", children: detail }),
      time != null && /* @__PURE__ */ jsx("div", { className: "text-2xs tabular-nums text-muted-foreground", children: time })
    ] }),
    onUnlink && /* @__PURE__ */ jsxs(TextAction, { size: "md", tone: "danger", "aria-label": unlinkText ? unlinkLabel : void 0, onClick: onUnlink, disabled: unlinking, "aria-busy": unlinking || void 0, className: "-mr-1", children: [
      unlinking && /* @__PURE__ */ jsx(SpinnerGlyph, {}),
      unlinkText ?? unlinkLabel ?? "Disconnect"
    ] })
  ] });
}

export { ConnectedAccountRow };
//# sourceMappingURL=chunk-3DIMJHZB.js.map
//# sourceMappingURL=chunk-3DIMJHZB.js.map