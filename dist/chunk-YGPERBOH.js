"use client";
import { SuggestionList } from './chunk-32IJ5A2D.js';
import { EmptyState } from './chunk-VO77EIHQ.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useId } from 'react';
import { Sparkles } from 'lucide-react';
import { jsx } from 'react/jsx-runtime';

function ChatEmptyState({ avatar, title, subtitle, suggestions = [], onSuggest, disabled, labels, className, suggestionsTestId }) {
  const id = useId();
  return /* @__PURE__ */ jsx("div", { "data-yunui": "chat-empty-state", className: cn("w-full", className), children: /* @__PURE__ */ jsx(
    EmptyState,
    {
      className: "py-6 [overflow-wrap:anywhere]",
      icon: avatar === void 0 ? /* @__PURE__ */ jsx("span", { className: "flex size-9 items-center justify-center rounded-xl bg-foreground text-background", children: /* @__PURE__ */ jsx(Sparkles, { "aria-hidden": true, className: "size-4" }) }) : avatar,
      title,
      description: subtitle,
      action: suggestions.length > 0 ? /* @__PURE__ */ jsx("div", { role: "group", "aria-label": labels?.suggestions ?? "Suggestions", "data-testid": suggestionsTestId, className: "w-full", children: /* @__PURE__ */ jsx(SuggestionList, { align: "center", items: suggestions, onPick: onSuggest, disabled, idBase: `${id}-suggest` }) }) : void 0
    }
  ) });
}

export { ChatEmptyState };
//# sourceMappingURL=chunk-YGPERBOH.js.map
//# sourceMappingURL=chunk-YGPERBOH.js.map