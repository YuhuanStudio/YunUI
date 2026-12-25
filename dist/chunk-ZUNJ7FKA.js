"use client";
import { getSafeChatImage, getSafeChatHref } from './chunk-7FN34VFM.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useState, useId } from 'react';
import { Globe } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function SourceFavicon({ src, size = 16, round = false, className }) {
  const { Image } = useYunUI();
  const [failed, setFailed] = useState();
  const image = getSafeChatImage(src);
  const tile = cn("shrink-0 bg-muted", round ? "rounded-full" : "rounded-[4px]", className);
  return image && failed !== image ? /* @__PURE__ */ jsx(Image, { src: image, alt: "", width: size, height: size, className: cn("source-avatar", tile), style: { width: size, height: size }, onError: () => setFailed(image) }) : /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("inline-flex items-center justify-center text-muted-foreground", tile), style: { width: size, height: size }, children: /* @__PURE__ */ jsx(Globe, { style: { width: size * 0.7, height: size * 0.7 } }) });
}
function ChatSources({
  sources,
  open,
  defaultOpen = false,
  onOpenChange,
  labels,
  leading,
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
  const iconed = sources.filter((source) => getSafeChatImage(source.image)).slice(0, 4);
  const toggleId = `${baseId}-toggle`;
  const listId = `${baseId}-list`;
  const toggle = () => {
    if (!canChange) return;
    if (!controlled) setInternalOpen(!isOpen);
    onOpenChange?.(!isOpen);
  };
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-sources", className: cn("w-full", className), ...props, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground", children: [
      leading,
      /* @__PURE__ */ jsxs(
        "button",
        {
          id: toggleId,
          type: "button",
          "aria-expanded": isOpen,
          "aria-controls": listId,
          disabled: !canChange,
          onClick: toggle,
          className: "flex min-h-7 items-center gap-1.5 rounded-md px-1.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
          children: [
            /* @__PURE__ */ jsx("span", { className: "flex -space-x-1", children: iconed.length > 0 ? iconed.map((source) => /* @__PURE__ */ jsx(SourceFavicon, { src: source.image, size: 16, round: true, className: "ring-2 ring-background" }, source.id)) : /* @__PURE__ */ jsx(SourceFavicon, { round: true, size: 16 }) }),
            /* @__PURE__ */ jsx("span", { children: summary }),
            /* @__PURE__ */ jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", className: cn("transition-transform", isOpen && "rotate-180"), children: /* @__PURE__ */ jsx("path", { d: "m6 9 6 6 6-6" }) })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        id: listId,
        role: "region",
        "aria-labelledby": toggleId,
        "aria-hidden": !isOpen,
        inert: !isOpen,
        className: "grid transition-[grid-template-rows,opacity] duration-(--dur-slow)",
        style: { gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0, transitionTimingFunction: "var(--ease-standard)" },
        children: /* @__PURE__ */ jsx("div", { className: "overflow-hidden", children: /* @__PURE__ */ jsx("ol", { className: "mt-1 flex flex-col", children: sources.map((source) => {
          const safeHref = getSafeChatHref(source.href);
          const row = /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(SourceFavicon, { src: source.image, size: 16 }),
            /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-[13px] text-foreground", children: source.name }),
            source.domain ? /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 pl-3 text-[12px] text-muted-foreground", children: source.domain }) : null
          ] });
          const rowClass = "flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors";
          return /* @__PURE__ */ jsx("li", { children: safeHref ? /* @__PURE__ */ jsx(Link, { href: safeHref.href, target: safeHref.external ? "_blank" : void 0, rel: safeHref.external ? "noopener noreferrer" : void 0, className: cn(rowClass, "hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"), children: row }) : /* @__PURE__ */ jsx("div", { className: rowClass, children: row }) }, source.id);
        }) }) })
      }
    )
  ] });
}

export { ChatSources, SourceFavicon };
//# sourceMappingURL=chunk-ZUNJ7FKA.js.map
//# sourceMappingURL=chunk-ZUNJ7FKA.js.map