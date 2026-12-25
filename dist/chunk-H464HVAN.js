"use client";
import { useContentT } from './chunk-E5RZNAEW.js';
import { Alert } from './chunk-AVQO7BUN.js';
import { cn } from './chunk-B6TUHL4I.js';
import { CheckCircle2, XOctagon, AlertTriangle, AlertCircle, Lightbulb, Info } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

var config = {
  note: { variant: "info", icon: Info },
  tip: { variant: "success", icon: Lightbulb },
  important: { variant: "accent", icon: AlertCircle },
  warning: { variant: "warning", icon: AlertTriangle },
  caution: { variant: "error", icon: XOctagon },
  success: { variant: "success", icon: CheckCircle2 }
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
  const displayTitle = title || t(type, defaultTitles[type] || defaultTitles.note);
  return /* @__PURE__ */ jsx(
    Alert,
    {
      variant: c.variant,
      title: displayTitle,
      icon: /* @__PURE__ */ jsx(Icon, { className: "size-4" }),
      role: "note",
      className: cn("my-4 min-w-0 not-prose first:mt-0 last:mb-0 [overflow-wrap:anywhere]", className),
      children: /* @__PURE__ */ jsx("div", { className: "[&>p]:my-1 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0", children })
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
//# sourceMappingURL=chunk-H464HVAN.js.map
//# sourceMappingURL=chunk-H464HVAN.js.map