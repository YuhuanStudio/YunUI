"use client";
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';
import { Globe } from 'lucide-react';
import { useId } from 'react';
import { cn } from '../lib/cn.js';
import { mergeLabels } from '../lib/merge-labels.js';
import { useYunUI } from '../adapters/context.js';

const DEFAULT_LABELS = {
  header: "Retrieved context",
  empty: "No retrieved context was supplied.",
  include: "Include",
  exclude: "Exclude",
  openSource: (source) => `Open ${source}`
};
const BADGE_TONE = {
  neutral: "bg-muted text-muted-foreground",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  destructive: "bg-error-soft text-error"
};
function siteName(domain) {
  const host = domain.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").split(/[/:?#]/)[0].replace(/\.$/, "");
  if (!host || /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes("[") || !host.includes(".")) return "";
  const labels = host.split(".");
  const twoPart = labels.length >= 3 && labels.at(-1).length === 2 && /^(co|com|edu|ac|gov|org|net|or|ne|go)$/.test(labels.at(-2));
  return labels[labels.length - (twoPart ? 3 : 2)] ?? "";
}
const SAFE_CHAT_BASE = "https://yunui.invalid";
function encodeChatId(value) {
  const points = Array.from(value, (character) => character.codePointAt(0).toString(16));
  return points.length ? points.join("-") : "empty";
}
function getSafeChatHref(value) {
  if (!value || /[\u0000-\u001f\u007f]/.test(value) || !value.trim()) return void 0;
  const href = value.trim();
  try {
    const parsed = new URL(href, SAFE_CHAT_BASE);
    if (!["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol)) return void 0;
    const external = (parsed.protocol === "http:" || parsed.protocol === "https:") && parsed.origin !== SAFE_CHAT_BASE;
    return { href, external };
  } catch {
    return void 0;
  }
}
function getSafeChatImage(value) {
  if (!value || /[\u0000-\u001f\u007f]/.test(value) || !value.trim()) return void 0;
  const image = value.trim();
  try {
    const parsed = new URL(image, SAFE_CHAT_BASE);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? image : void 0;
  } catch {
    return void 0;
  }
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
    showHeader ? /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 px-0.5", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-[13px] font-semibold text-foreground", children: copy.header }),
      /* @__PURE__ */ jsx("span", { className: "inline-flex min-h-5 items-center rounded-md bg-muted px-1.5 text-[11.5px] font-medium text-muted-foreground shadow-sm tabular-nums", children: count })
    ] }) : null,
    chunks.length === 0 ? /* @__PURE__ */ jsx("p", { className: "rounded-xl bg-muted/60 px-3 py-2 text-[12px] text-muted-foreground", children: copy.empty }) : chunks.map((chunk) => {
      const titleId = `${baseId}-chunk-${encodeChatId(chunk.id)}`;
      const safeHref = getSafeChatHref(chunk.href);
      const badgeTone = BADGE_TONE[chunk.badgeTone ?? "neutral"];
      const siteInitial = chunk.domain ? (Array.from(siteName(chunk.domain))[0] ?? "").toUpperCase() : "";
      const mark = chunk.badge ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("inline-flex h-3.5 min-w-3.5 shrink-0 items-center justify-center whitespace-nowrap rounded-[4px] px-0.5 text-[7px] font-bold", badgeTone), children: chunk.badge }) : chunk.domain ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-tile text-[9px] font-semibold leading-none text-muted-foreground", children: siteInitial || /* @__PURE__ */ jsx(Globe, { className: "size-2.5" }) }) : null;
      const sourceContent = /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsxs("span", { className: cn("inline-flex h-6 items-center gap-1.5 rounded-full bg-muted px-2 text-[12px] font-medium text-foreground shadow-sm transition-colors hover:bg-muted/80"), children: [
        mark,
        /* @__PURE__ */ jsx("span", { className: "max-w-[220px] truncate", children: chunk.source }),
        /* @__PURE__ */ jsx("svg", { width: "9", height: "9", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "M7 17L17 7M7 7h10v10" }) })
      ] }) });
      return /* @__PURE__ */ jsxs("article", { "aria-labelledby": titleId, "data-selected": chunk.selected ? "true" : void 0, className: cn("overflow-hidden rounded-xl border border-border/70 bg-card shadow-sm", chunk.selected && "ring-1 ring-ring"), children: [
        /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-2.5 px-3", compact ? "min-h-9 pt-2" : "min-h-10 border-b border-border py-2"), children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("flex shrink-0 items-center justify-center rounded-lg bg-tile text-muted-foreground [&_svg]:size-3.5", compact ? "size-6" : "size-7"), children: chunk.icon ?? /* @__PURE__ */ jsx("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round", children: /* @__PURE__ */ jsx("path", { d: "M4 6h16M4 12h16M4 18h10" }) }) }),
          /* @__PURE__ */ jsx("span", { id: titleId, className: "min-w-0 truncate text-[13px] font-medium text-foreground", children: chunk.title }),
          chunk.chars != null ? /* @__PURE__ */ jsx("span", { className: "ml-auto shrink-0 text-[12px] text-muted-foreground tabular-nums", children: chunk.chars }) : null
        ] }),
        /* @__PURE__ */ jsx("div", { className: cn("px-3 text-[12.5px] leading-relaxed text-muted-foreground", compact ? "pt-0.5 pb-1 " : "pt-2 pb-1"), children: compact ? /* @__PURE__ */ jsx("div", { className: "line-clamp-2", children: chunk.body }) : chunk.body }),
        /* @__PURE__ */ jsxs("div", { className: cn("flex min-w-0 items-center gap-2 px-3", compact ? "pb-2" : "pb-3"), children: [
          safeHref ? /* @__PURE__ */ jsx(Link, { href: safeHref.href, target: safeHref.external ? "_blank" : void 0, rel: safeHref.external ? "noopener noreferrer" : void 0, onClick: () => onSourceOpen?.(chunk), "aria-label": copy.openSource(chunk.source), className: "inline-flex min-w-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", children: sourceContent }) : onSourceOpen ? /* @__PURE__ */ jsx("button", { type: "button", "aria-label": copy.openSource(chunk.source), onClick: () => onSourceOpen(chunk), className: "inline-flex min-w-0 rounded-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", children: sourceContent }) : /* @__PURE__ */ jsx("span", { className: "inline-flex min-w-0", children: sourceContent }),
          onSelectionChange ? /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": Boolean(chunk.selected), "aria-label": `${chunk.selected ? copy.exclude : copy.include} ${chunk.source}`, onClick: () => onSelectionChange(chunk.id, !chunk.selected), className: "ml-auto min-h-7 shrink-0 rounded-md px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", children: chunk.selected ? copy.exclude : copy.include }) : null,
          chunk.actions ? /* @__PURE__ */ jsx("div", { className: "ml-auto flex shrink-0 items-center gap-0.5", children: chunk.actions }) : null
        ] })
      ] }, chunk.id);
    })
  ] });
}

export { ContextCards, encodeChatId, getSafeChatHref, getSafeChatImage, siteName };
//# sourceMappingURL=chat-context-cards.js.map
//# sourceMappingURL=chat-context-cards.js.map