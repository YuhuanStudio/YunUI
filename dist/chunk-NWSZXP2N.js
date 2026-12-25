"use client";
import { TextShimmer } from './chunk-P7REODUW.js';
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { Button } from './chunk-IERJ7TNA.js';
import { Chevron, disclosureClass } from './chunk-4JOKVHAR.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState } from 'react';
import { Check, CircleAlert, Pause, X, Clock3 } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var agentMonoClass = "m-0 max-h-72 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted-soft px-2.5 py-2 font-mono text-xs leading-relaxed text-soft focus-ring-inset";
function stateMark(state) {
  const common = "size-3.5 shrink-0";
  if (state === "running") return /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "flex size-3.5 shrink-0 items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "size-1.5 rounded-full bg-foreground" }) });
  if (state === "done") return /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: cn(common, "text-muted-foreground") });
  if (state === "failed") return /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, className: cn(common, "text-error") });
  if (state === "waiting" || state === "warning") return /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, className: cn(common, "text-warning") });
  if (state === "paused") return /* @__PURE__ */ jsx(Pause, { "aria-hidden": true, className: cn(common, "text-muted-foreground") });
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
  if (state === "warning") {
    return /* @__PURE__ */ jsxs("span", { className: "flex shrink-0 items-center gap-1 text-xs text-soft", children: [
      marked ? null : /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, className: "size-3 text-warning" }),
      label
    ] });
  }
  const dot = marked ? void 0 : { failed: "bg-(--error)", waiting: "bg-(--warning)" }[state];
  return /* @__PURE__ */ jsxs("span", { className: cn("inline-flex shrink-0 items-center gap-1.5 text-xs", state === "failed" || state === "waiting" ? "text-soft" : "text-muted-foreground"), children: [
    dot && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("size-1.5 rounded-full", dot) }),
    label
  ] });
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
  const classes = cn(
    disclosureClass,
    agentInset,
    // No fill under the pointer: the line stands at the edge of the row, and a fill cut it in half.
    "relative min-h-8 py-1 hover:bg-transparent hover:[&_svg]:text-foreground disabled:cursor-default",
    className
  );
  if (as === "div") return /* @__PURE__ */ jsx("div", { className: cn(classes, "hover:[&_svg]:text-muted-foreground"), children: content });
  return /* @__PURE__ */ jsx("button", { type: "button", className: classes, ...props, children: content });
}
function AgentDisclosure({ id, open, children }) {
  return /* @__PURE__ */ jsx("div", { id, "data-open": open, "aria-hidden": !open, inert: !open, className: "yunui-disclosure min-w-0", children: /* @__PURE__ */ jsx("div", { className: "min-h-0 overflow-hidden", children }) });
}
var agentIndent = (marked) => marked ? "pl-[2.125rem]" : "pl-3";
function onAnswerKey(event) {
  if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.nativeEvent.isComposing || !/^[1-9]$/.test(event.key)) return;
  if (event.target.closest("input:not([type=radio]):not([type=checkbox]), textarea, select, [contenteditable]:not([contenteditable=false])")) return;
  const answer = event.currentTarget.querySelectorAll("[data-agent-answer]")[Number(event.key) - 1];
  if (!answer) return;
  event.preventDefault();
  answer.click();
}
function AgentDecision({ allowLabel, alwaysLabel, denyLabel, onAllow, onAlways, onDeny, busy, disabled, busyLabel, choice, keyHints }) {
  const [pressed, setPressed] = useState();
  const chosen = choice ?? pressed;
  const answers = [
    { id: "allow", label: allowLabel, run: onAllow, shown: true },
    { id: "always", label: alwaysLabel, run: onAlways, shown: Boolean(alwaysLabel && onAlways) },
    { id: "deny", label: denyLabel, run: onDeny, shown: true }
  ].filter((answer) => answer.shown);
  const off = disabled || busy;
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1", children: [
    answers.map((answer, index) => /* @__PURE__ */ jsxs(
      Button,
      {
        type: "button",
        size: "sm",
        variant: answer.id === "allow" ? "primary" : "ghost",
        "data-agent-answer": answer.id,
        "aria-current": chosen === answer.id ? "true" : void 0,
        "aria-keyshortcuts": String(index + 1),
        disabled: off || !answer.run,
        onClick: () => {
          if (off) return;
          setPressed(answer.id);
          answer.run?.();
        },
        children: [
          chosen === answer.id ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-3.5" }) : null,
          answer.label,
          keyHints ? /* @__PURE__ */ jsx("kbd", { "aria-hidden": true, className: "ml-1 font-mono text-2xs font-normal", children: index + 1 }) : null
        ]
      },
      answer.id
    )),
    busy && busyLabel ? /* @__PURE__ */ jsx("span", { role: "status", className: "text-xs text-muted-foreground", children: busyLabel }) : null
  ] });
}

export { AgentDecision, AgentDisclosure, AgentRowLine, AgentStatus, agentIndent, agentInset, agentMonoClass, onAnswerKey, stateMark };
//# sourceMappingURL=chunk-NWSZXP2N.js.map
//# sourceMappingURL=chunk-NWSZXP2N.js.map