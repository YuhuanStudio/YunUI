"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var inlineStatusConfig = {
  pending: { icon: Loader2, className: "text-muted-foreground" },
  processing: { icon: Loader2, className: "text-muted-foreground" },
  completed: { icon: CheckCircle2, className: "text-success" },
  failed: { icon: AlertCircle, className: "text-error" }
};
function InlineStatus({ status, label, progress, size = 12, className }) {
  const config = inlineStatusConfig[status];
  const Icon = config.icon;
  const isProcessing = status === "processing" || status === "pending";
  return /* @__PURE__ */ jsxs("span", { className: cn("inline-flex items-center gap-1", config.className, className), children: [
    /* @__PURE__ */ jsx(Icon, { size, className: cn(isProcessing && "animate-spin") }),
    /* @__PURE__ */ jsx("span", { children: isProcessing && progress !== void 0 && progress > 0 ? `${progress}%` : label })
  ] });
}

export { InlineStatus };
//# sourceMappingURL=chunk-V6ORK5JK.js.map
//# sourceMappingURL=chunk-V6ORK5JK.js.map