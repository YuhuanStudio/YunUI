"use client";
import { TextShimmer } from './chunk-VD3YU5DV.js';
import { Button } from './chunk-HGTLJQ75.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var REASONS = {
  "rate-limit": { title: "Rate limit reached", dot: "bg-(--warning)" },
  reconnecting: { title: "Reconnecting\u2026", dot: "bg-(--warning)" },
  offline: { title: "You are offline", dot: "bg-(--warning)" },
  unavailable: { title: "This model is unavailable", dot: "bg-(--error)" },
  refused: { title: "The model declined to answer", dot: "bg-faint" },
  stopped: { title: "Stopped part way", dot: "bg-faint" },
  failed: { title: "The reply failed", dot: "bg-(--error)" }
};
var clock = (ms) => {
  const all = Math.max(0, Math.ceil(ms / 1e3));
  const hours = Math.floor(all / 3600), minutes = Math.floor(all / 60) % 60, seconds = String(all % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
};
function Countdown({ until, words, onDone }) {
  const ref = React.useRef(null);
  const latest = React.useRef({ words, onDone });
  React.useLayoutEffect(() => {
    latest.current = { words, onDone };
  });
  React.useLayoutEffect(() => {
    let timer;
    const tick = () => {
      const left = until - Date.now();
      if (left <= 0) return latest.current.onDone();
      if (ref.current) ref.current.textContent = latest.current.words(clock(left));
      timer = setTimeout(tick, left % 1e3 || 1e3);
    };
    tick();
    return () => clearTimeout(timer);
  }, [until]);
  return /* @__PURE__ */ jsx("span", { ref, "data-yunui": "reply-notice-countdown", className: "whitespace-nowrap tabular-nums" });
}
function ReplyNotice({ reason, title, detail, retryAt, onRetry, onUseAnother, onContinue, onDismiss, placement = "inline", labels, className }) {
  const { title: fallback, dot } = REASONS[reason];
  const [over, setOver] = React.useState();
  const waiting = retryAt !== void 0 && over !== retryAt;
  const words = title ?? fallback;
  const dock = placement === "dock";
  const acts = Boolean(onRetry || onUseAnother || onContinue || onDismiss);
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-yunui": "reply-notice",
      "data-reason": reason,
      "data-placement": placement,
      className: cn("@container min-w-0 text-ui", dock && "mb-2 rounded-2xl border border-border bg-card py-1.5 pl-3 pr-1.5", className),
      children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2 @md:grid-cols-[auto_minmax(0,1fr)_auto]", children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("mt-[11px] size-1.5 shrink-0 rounded-full", dot) }),
        /* @__PURE__ */ jsx("span", { role: "status", className: "flex min-h-7 min-w-0 items-center font-medium text-foreground [overflow-wrap:anywhere]", children: reason === "reconnecting" ? /* @__PURE__ */ jsx(TextShimmer, { text: words }) : words }),
        detail || waiting ? /* @__PURE__ */ jsxs("p", { className: "col-start-2 row-start-2 min-w-0 pb-1 leading-5 text-muted-foreground [overflow-wrap:anywhere] @md:col-span-2", children: [
          detail ? /* @__PURE__ */ jsx("span", { className: "mr-1.5", children: detail }) : null,
          waiting ? /* @__PURE__ */ jsx(Countdown, { until: retryAt, words: labels?.wait ?? ((time) => `Try again in ${time}`), onDone: () => setOver(retryAt) }) : null
        ] }) : null,
        acts ? /* @__PURE__ */ jsxs("div", { className: "col-start-2 row-start-3 flex flex-wrap items-center gap-1 pt-0.5 @md:col-start-3 @md:row-start-1 @md:justify-end @md:pt-0", children: [
          onContinue ? /* @__PURE__ */ jsx(Button, { size: "sm", variant: "secondary", onClick: onContinue, children: labels?.continue ?? "Continue" }) : null,
          onRetry ? /* @__PURE__ */ jsx(Button, { size: "sm", variant: "secondary", disabled: waiting, onClick: onRetry, children: labels?.retry ?? "Try again" }) : null,
          onUseAnother ? /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", onClick: onUseAnother, children: labels?.useAnother ?? "Use another model" }) : null,
          onDismiss ? /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", onClick: onDismiss, children: labels?.dismiss ?? "Dismiss" }) : null
        ] }) : null
      ] })
    }
  );
}

export { ReplyNotice };
//# sourceMappingURL=chunk-BOTR3CJY.js.map
//# sourceMappingURL=chunk-BOTR3CJY.js.map