"use client";
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

// src/chat/chat-time.tsx
var ChatLocaleContext = /* @__PURE__ */ React.createContext(void 0);
var formats = /* @__PURE__ */ new Map();
function formatAt(locale, name, options, at) {
  const key = `${locale} ${name}`;
  let made = formats.get(key);
  if (!made) formats.set(key, made = new Intl.DateTimeFormat(locale, options));
  return made.format(at);
}
function ChatTime({ at }) {
  const locale = React.useContext(ChatLocaleContext) ?? "en";
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) return null;
  return /* @__PURE__ */ jsx("time", { dateTime: date.toISOString(), title: formatAt(locale, "full", { dateStyle: "medium", timeStyle: "short" }, date), className: "tabular-nums", suppressHydrationWarning: true, children: formatAt(locale, "time", { hour: "numeric", minute: "2-digit" }, date) });
}

export { ChatLocaleContext, ChatTime, formatAt };
//# sourceMappingURL=chunk-GM6BI7IP.js.map
//# sourceMappingURL=chunk-GM6BI7IP.js.map