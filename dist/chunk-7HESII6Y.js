"use client";
import { getSafeChatHref, SourceMark, siteName, sourceChipClass, sourceChipActionClass } from './chunk-CGSPK4AA.js';
import { StateMessage } from './chunk-PZCKDVUV.js';
import { mergeLabels } from './chunk-HZGBQD37.js';
import { TextAction } from './chunk-4JOKVHAR.js';
import { useYunUI } from './chunk-PQGWA4C6.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useId } from 'react';
import { AlignLeft, ArrowUpRight } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var DEFAULT_LABELS = {
  header: "Retrieved context",
  empty: "No retrieved context was supplied.",
  include: "Include",
  exclude: "Exclude",
  openSource: (source) => `Open ${source}`
};
var BADGE_TONE = {
  neutral: "bg-muted text-muted-foreground",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  destructive: "bg-error-soft text-error"
};
function encodeChatId(value) {
  const points = Array.from(value, (character) => character.codePointAt(0).toString(16));
  return points.length ? points.join("-") : "empty";
}
function ContextCards({
  chunks,
  density = "comfortable",
  showHeader = true,
  labels,
  className,
  onSourceOpen,
  onSelectionChange,
  ...props
}) {
  const baseId = useId();
  const { Link } = useYunUI();
  const copy = mergeLabels(DEFAULT_LABELS, labels);
  const compact = density === "compact";
  const count = labels?.count ?? `${chunks.length} ${chunks.length === 1 ? "source" : "sources"}`;
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "context-cards", className: cn("flex w-full max-w-[380px] flex-col gap-2", className), ...props, children: [
    showHeader ? /* @__PURE__ */ jsxs("div", { className: "flex items-baseline gap-2", children: [
      /* @__PURE__ */ jsx("h3", { className: "min-w-0 truncate text-ui font-semibold text-foreground", children: copy.header }),
      /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: count })
    ] }) : null,
    chunks.length === 0 ? /* @__PURE__ */ jsx(StateMessage, { size: "line", title: copy.empty }) : chunks.map((chunk) => {
      const titleId = `${baseId}-chunk-${encodeChatId(chunk.id)}`;
      const safeHref = getSafeChatHref(chunk.href);
      const badgeTone = BADGE_TONE[chunk.badgeTone ?? "neutral"];
      const mark = chunk.badge ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("inline-flex h-3.5 min-w-3.5 shrink-0 items-center justify-center whitespace-nowrap rounded-sm px-0.5 text-2xs font-semibold leading-none", badgeTone), children: chunk.badge }) : chunk.domain ? /* @__PURE__ */ jsx(SourceMark, { name: siteName(chunk.domain) }) : null;
      const chip = /* @__PURE__ */ jsxs(Fragment, { children: [
        mark,
        /* @__PURE__ */ jsx("span", { className: "max-w-[220px] truncate", children: chunk.source })
      ] });
      const opens = Boolean(safeHref || onSourceOpen);
      const chipClass = cn(sourceChipClass, opens && sourceChipActionClass);
      const content = /* @__PURE__ */ jsxs(Fragment, { children: [
        chip,
        opens ? /* @__PURE__ */ jsx(ArrowUpRight, { "aria-hidden": true, className: "size-3 shrink-0 text-muted-foreground" }) : null
      ] });
      return /* @__PURE__ */ jsxs("article", { "aria-labelledby": titleId, "data-selected": chunk.selected ? "true" : void 0, className: cn("flex min-w-0 flex-col rounded-2xl border border-border bg-card", compact ? "gap-1.5 p-3" : "gap-2 p-4", chunk.selected && "border-ring"), children: [
        /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex size-6 shrink-0 items-center justify-center rounded-lg bg-tile text-muted-foreground [&_svg]:size-3.5", children: chunk.icon ?? /* @__PURE__ */ jsx(AlignLeft, {}) }),
          /* @__PURE__ */ jsx("span", { id: titleId, title: chunk.title, className: "min-w-0 truncate text-ui font-medium text-foreground", children: chunk.title }),
          chunk.chars != null ? /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 text-xs tabular-nums text-muted-foreground", children: chunk.chars }) : null
        ] }),
        /* @__PURE__ */ jsx("div", { className: "min-w-0 break-words text-ui leading-relaxed text-muted-foreground", children: compact ? /* @__PURE__ */ jsx("div", { className: "line-clamp-2", children: chunk.body }) : chunk.body }),
        /* @__PURE__ */ jsxs("div", { className: "flex min-h-6 min-w-0 items-center gap-2", children: [
          safeHref ? /* @__PURE__ */ jsx(Link, { href: safeHref.href, target: safeHref.external ? "_blank" : void 0, rel: safeHref.external ? "noopener noreferrer" : void 0, onClick: () => onSourceOpen?.(chunk), "aria-label": copy.openSource(chunk.source), className: chipClass, children: content }) : onSourceOpen ? /* @__PURE__ */ jsx("button", { type: "button", "aria-label": copy.openSource(chunk.source), onClick: () => onSourceOpen(chunk), className: chipClass, children: content }) : /* @__PURE__ */ jsx("span", { className: chipClass, children: content }),
          onSelectionChange || chunk.actions ? /* @__PURE__ */ jsxs("div", { className: "ml-auto flex shrink-0 items-center gap-1", children: [
            onSelectionChange ? /* @__PURE__ */ jsx(TextAction, { "aria-pressed": Boolean(chunk.selected), "aria-label": `${chunk.selected ? copy.exclude : copy.include} ${chunk.source}`, onClick: () => onSelectionChange(chunk.id, !chunk.selected), children: chunk.selected ? copy.exclude : copy.include }) : null,
            chunk.actions
          ] }) : null
        ] })
      ] }, chunk.id);
    })
  ] });
}

export { ContextCards, encodeChatId };
//# sourceMappingURL=chunk-7HESII6Y.js.map
//# sourceMappingURL=chunk-7HESII6Y.js.map