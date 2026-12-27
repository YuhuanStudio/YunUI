"use client";
import { ChatLocaleContext, formatAt } from './chunk-GM6BI7IP.js';
import { useCalendarLocale } from './chunk-JDSCQ3PX.js';
import { TextAction, Chevron } from './chunk-NKHVPDMY.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

function Day({ date, locale: given }) {
  const locale = useCalendarLocale(given ?? React.useContext(ChatLocaleContext));
  const day = new Date(date);
  if (Number.isNaN(day.getTime())) return null;
  const year = day.getFullYear() !== (/* @__PURE__ */ new Date()).getFullYear();
  return /* @__PURE__ */ jsx("time", { dateTime: day.toISOString(), suppressHydrationWarning: true, children: formatAt(locale, year ? "dayyear" : "day", { weekday: "short", month: "long", day: "numeric", ...year ? { year: "numeric" } : null }, day) });
}
function Words({ marker: { kind, label, tone, date, summary, onRestore, labels, locale }, open, onToggle, controls }) {
  const words = label ?? (kind === "date" ? date !== void 0 ? /* @__PURE__ */ jsx(Day, { date, locale }) : null : kind === "model" ? labels?.model ?? "Model changed" : kind === "compacted" ? labels?.compacted ?? "Context compacted" : kind === "checkpoint" ? labels?.checkpoint ?? "Checkpoint" : kind === "unread" ? labels?.unread ?? "New messages" : null);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    tone === "error" || kind === "unread" ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("size-1.5 shrink-0 rounded-full", tone === "error" ? "bg-(--error)" : "bg-primary") }) : null,
    /* @__PURE__ */ jsx("span", { className: cn("min-w-0 [overflow-wrap:anywhere]", kind === "unread" ? "font-medium text-foreground" : tone === "error" && "text-soft"), children: words }),
    kind === "compacted" && summary != null ? /* @__PURE__ */ jsxs(TextAction, { "aria-expanded": open, "aria-controls": controls, onClick: onToggle, children: [
      labels?.summary ?? "Summary",
      /* @__PURE__ */ jsx(Chevron, { open })
    ] }) : null,
    kind === "checkpoint" && onRestore ? /* @__PURE__ */ jsx(TextAction, { className: "text-foreground", onClick: onRestore, children: labels?.restore ?? "Restore" }) : null
  ] });
}
function ChatMarker({ also, className, ...first }) {
  const [open, setOpen] = React.useState(null);
  const id = React.useId();
  const all = also?.length ? [first, ...also] : [first];
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "chat-marker", "data-kind": first.kind, className: cn("mx-auto w-full max-w-[820px] py-2 text-xs text-muted-foreground", className), children: [
    /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center justify-center gap-x-6 gap-y-1", children: all.map((marker, i) => /* @__PURE__ */ jsx("span", { "data-kind": marker.kind, "data-tone": marker.tone, "data-message-id": i ? marker.id : void 0, className: "flex min-h-6 min-w-0 items-center justify-center gap-1.5 text-center", children: /* @__PURE__ */ jsx(Words, { marker, open: open === i, onToggle: () => setOpen(open === i ? null : i), controls: `${id}-${i}` }) }, marker.id ?? i)) }),
    all.map((marker, i) => marker.kind === "compacted" && marker.summary != null ? /* @__PURE__ */ jsx("div", { id: `${id}-${i}`, hidden: open !== i, className: "mt-2 rounded-xl border border-border bg-muted-soft p-3 text-ui leading-relaxed text-foreground [overflow-wrap:anywhere]", children: marker.summary }, i) : null)
  ] });
}

export { ChatMarker };
//# sourceMappingURL=chunk-2ZCAW32F.js.map
//# sourceMappingURL=chunk-2ZCAW32F.js.map