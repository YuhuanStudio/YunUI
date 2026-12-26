"use client";
import { useContentT } from './chunk-FREUW2GI.js';
import { cn } from './chunk-B6TUHL4I.js';
import { CheckCircle2, XOctagon, AlertTriangle, AlertCircle, Lightbulb, Info } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var config = {
  note: { ink: "text-info", line: "bg-(--info)", icon: Info },
  tip: { ink: "text-success", line: "bg-(--success)", icon: Lightbulb },
  important: { ink: "text-[color:var(--accent-ink,var(--accent))]", line: "bg-(--accent-ink,var(--accent))", icon: AlertCircle },
  warning: { ink: "text-warning", line: "bg-(--warning)", icon: AlertTriangle },
  caution: { ink: "text-error", line: "bg-(--error)", icon: XOctagon },
  success: { ink: "text-success", line: "bg-(--success)", icon: CheckCircle2 }
};
var defaultTitles = {
  note: "Note",
  tip: "Tip",
  important: "Important",
  warning: "Warning",
  caution: "Caution",
  success: "Success"
};
function CalloutBlock({
  type,
  title,
  children,
  className
}) {
  const t = useContentT();
  const c = config[type] || config.note;
  const Icon = c.icon;
  const kind = t(type, defaultTitles[type] || defaultTitles.note);
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "callout",
      "data-type": type,
      role: "note",
      className: cn("not-prose relative my-4 min-w-0 pl-5 first:mt-0 last:mb-0 [overflow-wrap:anywhere]", className),
      children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", "data-callout-line": "", className: cn("absolute inset-y-0.5 left-(--line-x) w-(--line) rounded-(--line-end)", c.line) }),
        /* @__PURE__ */ jsxs("p", { className: cn("m-0 flex items-center gap-1.5 text-sm font-semibold", c.ink), children: [
          /* @__PURE__ */ jsx(Icon, { "aria-hidden": true, className: "size-3.5 shrink-0" }),
          title && title !== kind && /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
            kind,
            ": "
          ] }),
          /* @__PURE__ */ jsx("span", { className: "min-w-0", children: title || kind })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "mt-1 text-sm text-foreground [&>p]:my-1 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0", children })
      ]
    }
  );
}
function parseCalloutType(text) {
  const match = text.match(
    /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|SUCCESS)\](?:\s+(.+))?$/i
  );
  if (match) {
    return {
      type: match[1].toLowerCase(),
      title: match[2] || null
    };
  }
  return { type: null, title: null };
}

export { CalloutBlock, parseCalloutType };
//# sourceMappingURL=chunk-JFOU3BC6.js.map
//# sourceMappingURL=chunk-JFOU3BC6.js.map