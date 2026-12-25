"use client";
import { SuggestionList } from './chunk-CXWTHFFV.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useId } from 'react';
import { Sparkles } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function ChatEmptyState({ avatar, title, subtitle, suggestions = [], onSuggest, labels, className }) {
  const id = useId();
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-empty-state", className: cn("flex w-full flex-col gap-3 py-1", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-2.5", children: [
      /* @__PURE__ */ jsx("div", { className: "shrink-0", children: avatar ?? /* @__PURE__ */ jsx("div", { className: "flex size-7 items-center justify-center rounded-[9px] bg-foreground text-background shadow-sm", children: /* @__PURE__ */ jsx(Sparkles, { "aria-hidden": true, className: "size-3.5" }) }) }),
      /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
        /* @__PURE__ */ jsx("p", { className: "text-[15px] font-semibold leading-7 text-foreground", children: title }),
        subtitle != null && /* @__PURE__ */ jsx("p", { className: "text-[13px] text-muted-foreground", children: subtitle })
      ] })
    ] }),
    suggestions.length > 0 && /* @__PURE__ */ jsx("div", { role: "group", "aria-label": labels?.suggestions ?? "Suggestions", className: "pl-[38px]", children: /* @__PURE__ */ jsx(SuggestionList, { items: suggestions, onPick: onSuggest, idBase: `${id}-suggest` }) })
  ] });
}

export { ChatEmptyState };
//# sourceMappingURL=chunk-TTLBX7WS.js.map
//# sourceMappingURL=chunk-TTLBX7WS.js.map