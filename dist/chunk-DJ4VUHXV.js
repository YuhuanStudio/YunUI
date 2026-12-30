"use client";
import { useHoverTip } from './chunk-SG4VBEJY.js';
import { refuse, Reason } from './chunk-HQN7FHIR.js';
import { onDarkClass } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var iconButtonSizes = {
  lg: "h-11 w-11 rounded-full [&_svg]:size-4",
  md: "h-9 w-9 rounded-full [&_svg]:size-4",
  sm: "h-7 w-7 rounded-full [&_svg]:size-3.5",
  xs: "h-[11px] w-[11px] rounded-sm hit-area"
};
var IconButton = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, icon, label, pressed, size = "md", tone = "default", tooltip = true, badge, badgeLabel, disabledReason, disabled, onPointerEnter, onPointerMove, onPointerDown, onFocus, ...props }, ref) => {
    const { on, tip } = useHoverTip({ content: label });
    const id = React.useId();
    const off = !!disabledReason;
    const hover = tooltip && !off;
    const marked = !!badge;
    const described = [props["aria-describedby"], marked && `${id}badge`].filter(Boolean).join(" ") || void 0;
    const button = /* @__PURE__ */ jsx(
      "button",
      {
        ref,
        type: props.type ?? "button",
        "aria-label": label,
        "aria-pressed": pressed,
        className: cn(
          "inline-flex shrink-0 items-center justify-center p-0 text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-hover hover:text-foreground focus-ring-inset disabled:pointer-events-none disabled:opacity-40",
          iconButtonSizes[size],
          pressed && "bg-selected text-foreground",
          off && "cursor-not-allowed opacity-40 hover:bg-transparent hover:text-muted-foreground",
          tone === "onDark" && onDarkClass,
          // the ring stands outside: on the red it could not be seen
          tone === "destructive-solid" && "bg-(--error-solid) text-(--on-error-solid) hover:bg-(--error-solid) hover:text-(--on-error-solid) hover:brightness-90 focus-visible:outline-offset-2",
          className
        ),
        ...props,
        disabled: !off && disabled,
        "aria-describedby": described,
        onPointerEnter: hover ? (event) => {
          onPointerEnter?.(event);
          on.onPointerEnter(event);
        } : onPointerEnter,
        onPointerMove: hover ? (event) => {
          onPointerMove?.(event);
          on.onPointerMove(event);
        } : onPointerMove,
        onPointerDown: hover ? (event) => {
          onPointerDown?.(event);
          on.onPointerDown();
        } : onPointerDown,
        onFocus: hover ? (event) => {
          onFocus?.(event);
          on.onFocus(event);
        } : onFocus,
        ...off ? refuse(`${id}why`, { ...props, "aria-describedby": described }) : void 0,
        children: /* @__PURE__ */ jsxs("span", { "aria-hidden": "true", className: cn("flex", marked && "relative"), children: [
          icon,
          marked && /* @__PURE__ */ jsx(
            "span",
            {
              "data-yunui": "icon-button-badge",
              className: cn(
                "pointer-events-none absolute rounded-full bg-foreground text-background ring-2 ring-background",
                typeof badge === "number" ? "-top-2 start-[60%] flex h-4 min-w-4 items-center justify-center px-1 text-2xs font-semibold leading-none tabular-nums" : "-end-0.5 -top-0.5 size-1.5"
              ),
              children: typeof badge === "number" ? badge > 9 ? "9+" : badge : null
            }
          )
        ] })
      }
    );
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      tip,
      button,
      off && /* @__PURE__ */ jsx(Reason, { id: `${id}why`, reason: disabledReason, tip: /* @__PURE__ */ jsxs(Fragment, { children: [
        label,
        /* @__PURE__ */ jsx("br", {}),
        disabledReason
      ] }) }),
      marked && /* @__PURE__ */ jsx("span", { id: `${id}badge`, hidden: true, children: badgeLabel ?? (typeof badge === "number" ? `${badge} new` : "New") })
    ] });
  }
); yunuiPart.displayName = "IconButton"; return yunuiPart; })();


export { IconButton };
//# sourceMappingURL=chunk-DJ4VUHXV.js.map
//# sourceMappingURL=chunk-DJ4VUHXV.js.map