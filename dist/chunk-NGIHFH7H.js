"use client";
import { useInRowList, rowBoxClass } from './chunk-WMKBJIRC.js';
import { SpinnerGlyph } from './chunk-JOEKYTWT.js';
import { TextAction } from './chunk-7Q3SMPFW.js';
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
  action,
  className
}) {
  const listed = useInRowList();
  const repeats = !avatarUrl && isValidElement(badge) && isValidElement(icon) && badge.type === icon.type;
  const stacks = detail != null || time != null;
  const whole = [detail, time].filter((x) => typeof x === "string").join(" \xB7 ") || void 0;
  return /* @__PURE__ */ jsxs("div", { className: cn(!listed && rowBoxClass, "@container grid min-h-11 w-full grid-cols-[auto_minmax(0,1fr)_auto] content-center items-center gap-x-2 p-3", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "relative col-start-1 row-span-3 row-start-1 shrink-0", children: [
      avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        /* @__PURE__ */ jsx("img", { src: avatarUrl, alt: "", className: "size-8 rounded-full object-cover ring-1 ring-border" })
      ) : /* @__PURE__ */ jsx("span", { className: "flex size-8 items-center justify-center text-foreground [&>svg]:size-5", children: icon }),
      badge != null && !repeats && /* @__PURE__ */ jsx("span", { className: "absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full border border-border bg-popover [&>svg]:size-2.5", children: badge })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: cn("col-start-2 row-start-1 flex min-w-0 items-center gap-1.5", stacks && "@max-[22rem]:col-span-2"), children: [
      /* @__PURE__ */ jsx("span", { title: typeof name === "string" ? name : void 0, className: "min-w-0 max-w-full shrink-0 truncate text-ui font-medium capitalize text-foreground", children: name }),
      subname != null && /* @__PURE__ */ jsxs("span", { className: "min-w-0 truncate text-xs text-muted-foreground", children: [
        "\xB7 ",
        subname
      ] })
    ] }),
    detail != null && // one line when narrow: an address is cut with an ellipsis, never broken
    /* @__PURE__ */ jsx("div", { title: whole, className: "col-start-2 row-start-2 min-w-0 line-clamp-2 break-words text-xs text-muted-foreground @max-[22rem]:col-span-2 @max-[22rem]:block @max-[22rem]:truncate", children: detail }),
    time != null && /* @__PURE__ */ jsx("div", { title: typeof time === "string" ? time : void 0, className: "col-start-2 row-start-3 min-w-0 truncate text-xs tabular-nums text-muted-foreground @max-[17rem]:invisible @max-[17rem]:h-0", children: time }),
    (onUnlink || action != null) && /* @__PURE__ */ jsxs("div", { className: cn("col-start-3 row-span-3 row-start-1 flex items-center gap-2 justify-self-end", onUnlink && "-mr-1", stacks && "@max-[22rem]:row-span-1 @max-[22rem]:row-start-3 @max-[22rem]:-my-1"), children: [
      action,
      onUnlink && /* @__PURE__ */ jsxs(TextAction, { size: "md", tone: "danger", "aria-label": unlinkText ? unlinkLabel : void 0, onClick: onUnlink, disabled: unlinking, "aria-busy": unlinking || void 0, children: [
        unlinking && /* @__PURE__ */ jsx(SpinnerGlyph, {}),
        unlinkText ?? unlinkLabel ?? "Disconnect"
      ] })
    ] })
  ] });
}

export { ConnectedAccountRow };
//# sourceMappingURL=chunk-NGIHFH7H.js.map
//# sourceMappingURL=chunk-NGIHFH7H.js.map