"use client";
import { TextShimmer } from './chunk-VD3YU5DV.js';
import { onScreen } from './chunk-W2SXYN5U.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var CHEVRON = /* @__PURE__ */ Array.from({ length: 9 }, (_, i) => (i % 3 + Math.abs(Math.floor(i / 3) - 1)) * 90);
var ORBIT_ORDER = [0, 1, 2, 5, 8, 7, 6, 3];
var ORBIT = /* @__PURE__ */ Array.from({ length: 9 }, (_, i) => {
  const k = ORBIT_ORDER.indexOf(i);
  return k === -1 ? null : k * 110;
});
var PATTERNS = {
  drive: { delays: CHEVRON, duration: 650, round: false },
  dots: { delays: CHEVRON, duration: 650, round: true },
  orbit: { delays: ORBIT, duration: 950, round: false }
};
var defaultFormat = (s) => s < 60 ? `${s.toFixed(1)}s` : `${Math.floor(s / 60)}m ${(s % 60).toFixed(1)}s`;
function useElapsed(startedAt, on, format) {
  const [mountedAt] = useState(() => Date.now());
  const from = startedAt ?? mountedAt;
  const ref = useRef(null);
  const read = () => format(Math.max(0, (Date.now() - from) / 1e3));
  const latest = useRef(read);
  const write = () => {
    const next = latest.current();
    if (ref.current && ref.current.textContent !== next) ref.current.textContent = next;
  };
  useLayoutEffect(() => {
    latest.current = read;
    write();
  });
  useEffect(() => {
    const element = ref.current;
    if (!on || !element) return;
    let timer;
    const run = (seen) => {
      clearInterval(timer);
      timer = void 0;
      if (!seen) return;
      write();
      timer = setInterval(write, 100);
    };
    run(true);
    const unwatch = onScreen(element, run);
    return () => {
      clearInterval(timer);
      unwatch();
    };
  }, [on]);
  return { ref, words: read() };
}
function AgentLoading({ label, variant = "drive", startedAt, showElapsed = true, formatElapsed = defaultFormat, className, ...props }) {
  const { delays, duration, round } = PATTERNS[variant] ?? PATTERNS.drive;
  const clock = useElapsed(startedAt, showElapsed, formatElapsed);
  return /* @__PURE__ */ jsxs("div", { role: "status", "aria-live": "polite", "data-yunui": "agent-loading", "data-variant": variant, className: cn("flex min-h-8 w-fit max-w-full min-w-0 items-center gap-2 py-1 text-ui text-muted-foreground", className), ...props, children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "grid size-3.5 shrink-0 grid-cols-[repeat(3,4px)] content-center justify-center gap-px", children: delays.map((delay, i) => /* @__PURE__ */ jsx(
      "span",
      {
        "data-off": delay === null ? "" : void 0,
        className: cn("yunui-pixel-cell size-1 bg-soft", round ? "rounded-full" : "rounded-[1px]"),
        style: delay === null ? void 0 : { "--yunui-pixel-delay": `${delay}ms`, "--yunui-pixel-dur": `${duration}ms` }
      },
      i
    )) }),
    /* @__PURE__ */ jsx(TextShimmer, { text: label, className: "min-w-0 max-w-xl truncate font-medium text-foreground" }),
    showElapsed ? /* @__PURE__ */ jsx("span", { ref: clock.ref, "aria-hidden": "true", "data-yunui": "agent-loading-elapsed", className: "shrink-0 font-mono text-xs tabular-nums text-muted-foreground", children: clock.words }) : null
  ] });
}
var agent_loading_default = AgentLoading;

export { AgentLoading, agent_loading_default };
//# sourceMappingURL=chunk-D4Z7WRRN.js.map
//# sourceMappingURL=chunk-D4Z7WRRN.js.map