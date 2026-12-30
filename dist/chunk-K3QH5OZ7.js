"use client";
import { SourceMark, getSafeChatImage, getSafeChatHref, sourceMarkName } from './chunk-YIDJKGMQ.js';
import { TextAction, Chevron } from './chunk-OKETOVS5.js';
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useId, useState } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function SourceFavicon({ src, size = 16, round = false, className }) {
  return /* @__PURE__ */ jsx(SourceMark, { src, size, round, className, sized: true });
}
function ChatSources({
  sources,
  open,
  defaultOpen = false,
  onOpenChange,
  labels,
  leading,
  trailing,
  onSelect,
  className,
  ...props
}) {
  const baseId = useId();
  const { Link } = useYunUI();
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  if (sources.length === 0) return null;
  const controlled = open !== void 0;
  const isOpen = controlled ? open : internalOpen;
  const canChange = !controlled || Boolean(onOpenChange);
  const unit = labels?.sources ?? (sources.length === 1 ? "source" : "sources");
  const summary = labels?.summary ?? `${sources.length} ${unit}`;
  const stack = sources.filter((source, i, all) => getSafeChatImage(source.image) && all.findIndex((other) => siteKey(other) === siteKey(source)) === i).slice(0, 3);
  const toggleId = `${baseId}-toggle`;
  const listId = `${baseId}-list`;
  const toggle = () => {
    if (!canChange) return;
    if (!controlled) setInternalOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-sources", className: cn("w-full", className), ...props, children: [
    /* @__PURE__ */ jsxs("div", { className: "-ml-[5px] flex flex-wrap items-center gap-1 text-xs text-muted-foreground", children: [
      leading,
      /* @__PURE__ */ jsxs(TextAction, { id: toggleId, size: "md", "aria-expanded": isOpen, "aria-controls": listId, disabled: !canChange, onClick: toggle, className: "gap-1.5", children: [
        /* @__PURE__ */ jsx("span", { className: "flex", children: stack.length ? stack.map((source) => /* @__PURE__ */ jsx(SourceMark, { src: source.image, className: "ring-1 ring-background not-last:-me-1" }, source.id)) : /* @__PURE__ */ jsx(SourceMark, {}) }),
        /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: summary }),
        /* @__PURE__ */ jsx(Chevron, { open: isOpen })
      ] }),
      trailing
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        id: listId,
        role: "region",
        "aria-labelledby": toggleId,
        "aria-hidden": !isOpen,
        inert: !isOpen,
        className: "grid transition-[grid-template-rows,opacity] duration-(--dur-base) motion-reduce:transition-none",
        style: { gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0, transitionTimingFunction: "var(--ease-standard)" },
        children: /* @__PURE__ */ jsx("div", { className: "min-w-0 overflow-hidden", children: /* @__PURE__ */ jsx("ol", { className: "mt-1 flex flex-col", children: sources.map((source) => {
          const safeHref = getSafeChatHref(source.href);
          const row = /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(SourceMark, { src: source.image, name: sourceMarkName(source) }),
            /* @__PURE__ */ jsx("span", { title: source.name, className: "min-w-0 flex-1 truncate", children: source.name }),
            source.domain ? /* @__PURE__ */ jsx("span", { className: "min-w-0 max-w-[38%] truncate text-xs font-normal text-muted-foreground", children: source.domain }) : null
          ] });
          return /* @__PURE__ */ jsx("li", { className: "min-w-0", children: safeHref ? /* @__PURE__ */ jsx(Link, { href: safeHref.href, target: safeHref.external ? "_blank" : void 0, rel: safeHref.external ? "noopener noreferrer" : void 0, onClick: onSelect && ((event) => {
            if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onSelect(source);
          }), className: "dropdown-item h-8 w-full min-w-0 focus-ring-inset", children: row }) : onSelect ? /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onSelect(source), className: "dropdown-item h-8 w-full min-w-0 text-left focus-ring-inset", children: row }) : /* @__PURE__ */ jsx("div", { className: "flex h-8 min-w-0 items-center gap-2.5 pl-(--row-x) pr-(--row-x) text-ui text-soft", children: row }) }, source.id);
        }) }) })
      }
    )
  ] });
}
var siteKey = (source) => source.domain ? sourceMarkName(source) || source.domain : source.name;

export { ChatSources, SourceFavicon };
//# sourceMappingURL=chunk-K3QH5OZ7.js.map
//# sourceMappingURL=chunk-K3QH5OZ7.js.map