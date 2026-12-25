"use client";
import { TextShimmer } from './chunk-P7REODUW.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { Button } from './chunk-IERJ7TNA.js';
import { Chevron, disclosureClass } from './chunk-RHJZMEB3.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Check, CircleAlert, X, Clock3 } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var agentMonoClass = "m-0 max-h-72 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-muted-soft px-2.5 py-2 font-mono text-xs leading-relaxed text-soft focus-ring-inset";
function stateMark(state) {
  const common = "size-3.5 shrink-0";
  if (state === "running") return /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex size-3.5 shrink-0 items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "size-1.5 rounded-full bg-foreground" }) });
  if (state === "done") return /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: cn(common, "text-muted-foreground") });
  if (state === "failed") return /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, className: cn(common, "text-error") });
  if (state === "waiting") return /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, className: cn(common, "text-warning") });
  if (state === "cancelled") return /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: cn(common, "text-muted-foreground") });
  return /* @__PURE__ */ jsx(Clock3, { "aria-hidden": true, className: cn(common, "text-muted-foreground") });
}
function AgentStatus({ state, label, marked }) {
  if (state === "done" || state === "running") {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      state === "done" && !marked ? /* @__PURE__ */ jsx("span", { className: "yunui-icon-swap yunui-check-draw flex shrink-0", children: /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-3 text-muted-foreground" }) }) : null,
      /* @__PURE__ */ jsx("span", { className: "sr-only", children: label })
    ] });
  }
  return /* @__PURE__ */ jsx("span", { className: cn("shrink-0 text-xs", state === "failed" ? "text-error" : state === "waiting" ? "text-warning" : "text-muted-foreground"), children: label });
}
var agentInset = "pl-3";
function AgentRowLine({ mark, title, live, titleProps, titleClassName, note, status, meta, metaClassName, metaProps, marked, open, as = "button", className, ...props }) {
  const hasNote = note != null && note !== "";
  const titleClass = cn("truncate font-medium text-foreground", hasNote ? "max-w-[70%] shrink-0" : "min-w-0", titleClassName);
  const text = typeof title === "string" ? title : void 0;
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(NavStateIndicator, { active: live || marked, running: live, style: { left: 0 } }),
    mark != null ? /* @__PURE__ */ jsx("span", { className: "flex min-h-4 min-w-3.5 shrink-0 items-center justify-center text-muted-foreground", children: mark }) : null,
    /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 items-center gap-2", children: [
      live && text !== void 0 ? /* @__PURE__ */ jsx(TextShimmer, { text, title: text, className: titleClass, ...titleProps }) : /* @__PURE__ */ jsx("span", { title: text, className: titleClass, ...titleProps, children: title }, text),
      hasNote ? /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-muted-foreground", children: note }) : null,
      status,
      open !== void 0 ? /* @__PURE__ */ jsx(Chevron, { open }) : null
    ] }),
    meta != null && meta !== "" ? /* @__PURE__ */ jsx("span", { className: cn("max-w-[45%] shrink-0 truncate text-xs tabular-nums text-muted-foreground", metaClassName), ...metaProps, children: meta }) : null
  ] });
  const classes = cn(disclosureClass, agentInset, "relative min-h-8 py-1 disabled:cursor-default", className);
  if (as === "div") return /* @__PURE__ */ jsx("div", { className: cn(classes, "hover:bg-transparent"), children: content });
  return /* @__PURE__ */ jsx("button", { type: "button", className: classes, ...props, children: content });
}
function AgentDisclosure({ id, open, children }) {
  return /* @__PURE__ */ jsx("div", { id, "data-open": open, "aria-hidden": !open, inert: !open, className: "yunui-disclosure min-w-0", children: /* @__PURE__ */ jsx("div", { className: "min-h-0 overflow-hidden", children }) });
}
var agentIndent = (marked) => marked ? "pl-[2.125rem]" : "pl-3";
function AgentDecision({ allowLabel, alwaysLabel, denyLabel, onAllow, onAlways, onDeny, busy, disabled, busyLabel }) {
  const off = disabled || busy;
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1", children: [
    /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "primary", disabled: off || !onAllow, onClick: () => {
      if (!off) onAllow?.();
    }, children: allowLabel }),
    alwaysLabel && onAlways ? /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "ghost", disabled: off, onClick: () => {
      if (!off) onAlways();
    }, children: alwaysLabel }) : null,
    /* @__PURE__ */ jsx(Button, { type: "button", size: "sm", variant: "ghost", disabled: off || !onDeny, onClick: () => {
      if (!off) onDeny?.();
    }, children: denyLabel }),
    busy && busyLabel ? /* @__PURE__ */ jsx("span", { role: "status", className: "text-xs text-muted-foreground", children: busyLabel }) : null
  ] });
}

export { AgentDecision, AgentDisclosure, AgentRowLine, AgentStatus, agentIndent, agentInset, agentMonoClass, stateMark };
//# sourceMappingURL=chunk-3BHVZEWP.js.map
//# sourceMappingURL=chunk-3BHVZEWP.js.map