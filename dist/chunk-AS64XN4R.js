"use client";
import { rowBoxClass } from './chunk-RHZWRGOX.js';
import { NavStateIndicator } from './chunk-4JFTWETT.js';
import { CollapsibleTrigger, CollapsibleContent, Collapsible } from './chunk-YZNUQ2XA.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { IconAction, Chevron } from './chunk-OKETOVS5.js';
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { forwardRef, useId, useState } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var RecordList = /* @__PURE__ */ forwardRef(function RecordList2({ surface = "plain", className, ...props }, ref) {
  return (
    // said again: Safari drops the list from a `ul` without markers
    /* @__PURE__ */ jsx("ul", { ref, role: "list", "data-yunui": "record-list", className: cn("m-0 flex min-w-0 list-none flex-col gap-px p-0", surface === "card" && cn(rowBoxClass, "p-1"), className), ...props })
  );
});
var RECORD_LABELS = { showDetail: "Show details", hideDetail: "Hide details", running: "Running" };
var RecordRow = /* @__PURE__ */ forwardRef(function RecordRow2({ icon, title, badges, meta, description, actions, actionsReveal = "always", detail, href, external, onSelect, selected, running, disabled, defaultOpen, open, onOpenChange, labels, className, children, ...props }, ref) {
  const { Link } = useYunUI();
  const titleId = useId();
  const [own, setOwn] = useState(!!defaultOpen);
  const shown = open ?? own;
  const change = (next) => {
    setOwn(next);
    onOpenChange?.(next);
  };
  const words = mergeLabels(RECORD_LABELS, labels);
  const has = (node) => node !== void 0 && node !== null && node !== false;
  const opens = has(detail);
  const linked = href !== void 0 || onSelect !== void 0;
  const titleOpens = opens && !linked;
  const pressable = !disabled && (linked || opens);
  const current = selected ? "true" : void 0;
  const name = typeof title === "string" ? title : void 0;
  const rowClass = "block max-w-full cursor-pointer truncate text-start font-medium focus-ring-cover after:rounded-xl! disabled:cursor-default";
  let heading = /* @__PURE__ */ jsx("span", { className: "block truncate", children: title });
  if (titleOpens) {
    heading = /* @__PURE__ */ jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsx("button", { type: "button", "aria-current": current, className: rowClass, children: title }) });
  } else if (href !== void 0 && !disabled) {
    heading = external ? /* @__PURE__ */ jsx("a", { href, target: "_blank", rel: "noopener noreferrer", "aria-current": current, onClick: onSelect, className: rowClass, children: title }) : /* @__PURE__ */ jsx(Link, { href, "aria-current": current, onClick: onSelect, className: rowClass, children: title });
  } else if (linked) {
    heading = /* @__PURE__ */ jsx("button", { type: "button", "aria-current": current, disabled, onClick: onSelect, className: rowClass, children: title });
  }
  const body = /* @__PURE__ */ jsxs(
    "li",
    {
      ref,
      "data-yunui": "record-row",
      "data-selected": selected || void 0,
      "data-running": running || void 0,
      "data-disabled": disabled || void 0,
      "aria-current": pressable ? void 0 : current,
      className: cn("group/record @container relative min-w-0 rounded-xl", className),
      ...props,
      children: [
        /* @__PURE__ */ jsxs("div", { "data-slot": "head", className: cn("relative grid min-h-11 grid-cols-[auto_minmax(0,1fr)_auto_auto] content-center items-start rounded-xl px-3 py-2", pressable && "transition-colors duration-(--dur-fast) hover:bg-hover"), children: [
          (selected || running) && /* @__PURE__ */ jsx(NavStateIndicator, { active: selected, running, style: { left: "auto", insetInlineStart: "var(--line-x)" } }),
          has(icon) && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("col-start-1 row-start-1 me-2.5 flex h-5 items-center text-muted-foreground [&>svg]:size-4", disabled && "opacity-50"), children: icon }),
          /* @__PURE__ */ jsxs("div", { className: cn("col-start-2 row-start-1 flex min-w-0 flex-wrap items-center gap-x-2", disabled && "opacity-50"), children: [
            /* @__PURE__ */ jsx("span", { id: titleId, title: name, className: "min-w-0 max-w-full truncate text-ui font-medium leading-5 text-foreground", children: heading }),
            running && /* @__PURE__ */ jsx("span", { className: "sr-only", children: words.running }),
            has(badges) && /* @__PURE__ */ jsx("span", { className: "relative z-10 flex h-5 min-w-0 items-center gap-1.5", children: badges })
          ] }),
          has(description) && /* @__PURE__ */ jsx("div", { className: cn("col-start-2 row-start-2 min-w-0 line-clamp-2 text-2xs text-muted-foreground [overflow-wrap:anywhere]", disabled && "opacity-50"), children: description }),
          has(meta) && /* @__PURE__ */ jsx("div", { className: cn("relative z-10 col-start-3 row-start-1 ms-3 flex min-h-5 items-center gap-2 justify-self-end text-2xs tabular-nums text-muted-foreground @max-[28rem]:col-start-2 @max-[28rem]:row-start-3 @max-[28rem]:ms-0 @max-[28rem]:min-h-0 @max-[28rem]:flex-wrap @max-[28rem]:justify-self-start", disabled && "opacity-50"), children: meta }),
          (has(actions) || opens && linked || titleOpens) && /* @__PURE__ */ jsxs("div", { className: "col-start-4 row-start-1 ms-2 flex h-5 items-center gap-0.5 justify-self-end", children: [
            has(actions) && /* @__PURE__ */ jsx(
              "div",
              {
                "data-slot": "actions",
                className: cn(
                  "relative z-10 flex items-center gap-1",
                  actionsReveal === "hover" && "[@media(hover:hover)]:opacity-0 group-hover/record:opacity-100 group-focus-within/record:opacity-100 has-[[aria-expanded=true]]:opacity-100"
                ),
                children: actions
              }
            ),
            opens && linked && /* @__PURE__ */ jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsx(IconAction, { label: shown ? words.hideDetail : words.showDetail, "aria-describedby": titleId, disabled, className: "hit-area relative z-10 pointer-coarse:after:size-11!", children: /* @__PURE__ */ jsx(Chevron, { open: shown }) }) }),
            titleOpens && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex size-6 items-center justify-center", children: /* @__PURE__ */ jsx(Chevron, { open: shown }) })
          ] })
        ] }),
        opens && /* @__PURE__ */ jsx(CollapsibleContent, { className: "motion-reduce:animate-none", children: /* @__PURE__ */ jsx("div", { "data-slot": "detail", className: cn("min-w-0 px-3 pb-3 pt-1 text-xs", has(icon) && "ps-[2.375rem]"), children: detail }) }),
        children
      ]
    }
  );
  if (!opens) return body;
  return /* @__PURE__ */ jsx(Collapsible, { asChild: true, open: shown, onOpenChange: change, disabled, children: body });
});

export { RecordList, RecordRow };
//# sourceMappingURL=chunk-AS64XN4R.js.map
//# sourceMappingURL=chunk-AS64XN4R.js.map