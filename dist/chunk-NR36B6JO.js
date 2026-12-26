"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { TextQuote } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var ChatListContext = /* @__PURE__ */ React.createContext(null);
function ChatQuote({ text, messageId, label = "Quote", openLabel = "Go to the quoted message", className }) {
  const list = React.useContext(ChatListContext);
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(TextQuote, { "aria-hidden": true, className: "mt-0.5 size-3.5 shrink-0" }),
    /* @__PURE__ */ jsxs("span", { className: "line-clamp-2 min-w-0 [overflow-wrap:anywhere]", title: text, children: [
      /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
        label,
        ": "
      ] }),
      text
    ] })
  ] });
  const shape = cn("mb-2 flex w-full min-w-0 items-start gap-1.5 text-left text-xs leading-5 text-muted-foreground", className);
  return messageId && list ? /* @__PURE__ */ jsx("button", { type: "button", "data-yunui": "chat-quote", title: openLabel, onClick: () => list.scrollToMessage(messageId), className: cn(shape, "rounded-md hover:text-foreground focus-ring"), children: body }) : /* @__PURE__ */ jsx("div", { "data-yunui": "chat-quote", className: shape, children: body });
}

export { ChatListContext, ChatQuote };
//# sourceMappingURL=chunk-NR36B6JO.js.map
//# sourceMappingURL=chunk-NR36B6JO.js.map