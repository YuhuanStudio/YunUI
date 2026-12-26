"use client";
import { NavStateIndicator } from './chunk-ZZRQXLET.js';
import { TextShimmer } from './chunk-VD3YU5DV.js';
import { Button } from './chunk-ZEY7FKEQ.js';
import { Chevron, disclosureClass } from './chunk-MNURJOQA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, createElement } from 'react';
import { Check, CircleAlert, TriangleAlert, Pause, X, Clock3 } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var agentMonoClass = "m-0 max-h-72 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-muted-soft px-2.5 py-2 font-mono text-xs leading-relaxed text-soft focus-ring-inset";
function stateMark(state) {
  const common = "size-3.5 shrink-0";
  if (state === "running") return /* @__PURE__ */ jsx("span", { "aria-hidden": true, "data-mark": "running", className: "flex size-3.5 shrink-0 items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "size-1.5 rounded-full bg-foreground" }) });
  if (state === "done") return /* @__PURE__ */ jsx(Check, { "aria-hidden": true, "data-mark": "done", className: cn(common, "text-muted-foreground") });
  if (state === "failed") return /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, "data-mark": "failed", className: cn(common, "text-error") });
  if (state === "waiting") return /* @__PURE__ */ jsx(CircleAlert, { "aria-hidden": true, "data-mark": "waiting", className: cn(common, "text-warning") });
  if (state === "warning") return /* @__PURE__ */ jsx(TriangleAlert, { "aria-hidden": true, "data-mark": "warning", className: cn(common, "text-warning") });
  if (state === "paused") return /* @__PURE__ */ jsx(Pause, { "aria-hidden": true, "data-mark": "paused", className: cn(common, "text-muted-foreground") });
  if (state === "cancelled") return /* @__PURE__ */ jsx(X, { "aria-hidden": true, "data-mark": "stopped", className: cn(common, "text-muted-foreground") });
  return /* @__PURE__ */ jsx(Clock3, { "aria-hidden": true, "data-mark": "queued", className: cn(common, "text-muted-foreground") });
}
function Fit({ children, className, textClassName, ...props }) {
  return /* @__PURE__ */ jsxs("span", { className: cn("flex h-4 min-w-0 flex-wrap overflow-hidden leading-4", className), ...props, children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "h-4 w-0" }),
    /* @__PURE__ */ jsx("span", { className: cn("whitespace-nowrap", textClassName), children })
  ] });
}
var STATUS_DOT = { failed: "bg-(--error)", waiting: "bg-(--warning)", warning: "bg-(--warning)", paused: "bg-muted-foreground", cancelled: "bg-muted-foreground", pending: "bg-muted-foreground" };
function AgentStatus({ state, label, marked }) {
  if (state === "done" || state === "running") {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      state === "done" && !marked ? /* @__PURE__ */ jsx("span", { className: "yunui-icon-swap yunui-check-draw flex shrink-0", children: /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-3 text-muted-foreground" }) }) : null,
      /* @__PURE__ */ jsx("span", { className: "sr-only", children: label })
    ] });
  }
  const dot = marked ? void 0 : STATUS_DOT[state];
  const urgent = state === "failed" || state === "waiting" || state === "warning";
  const ink = urgent ? "text-soft" : "text-muted-foreground";
  if (dot && urgent) {
    return /* @__PURE__ */ jsxs("span", { "data-status-words": true, className: cn("flex max-w-[70%] shrink-0 items-center gap-1.5 text-xs", ink), children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("size-1.5 shrink-0 rounded-full", dot) }),
      /* @__PURE__ */ jsx("span", { className: cn("min-w-0 truncate", ink), children: label })
    ] });
  }
  return (
    // On a narrow row the words go before the title does; the mark stays.
    /* @__PURE__ */ jsxs("span", { "data-status-words": true, className: cn("flex min-w-0 shrink-[100000] items-center text-xs", dot && "min-w-1.5", ink), children: [
      dot && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("size-1.5 shrink-0 rounded-full", dot) }),
      /* @__PURE__ */ jsx(Fit, { textClassName: cn(dot && "pl-1.5", ink), children: label })
    ] })
  );
}
var agentInset = "pl-3";
function AgentRowLine({ mark, title, live, titleProps, titleClassName, note, status, meta, metaClassName, metaProps, marked, open, as = "button", className, ...props }) {
  const hasNote = note != null && note !== "";
  const wraps = Boolean(titleClassName?.includes("whitespace-normal"));
  const titleClass = cn("min-w-0 shrink truncate font-medium text-foreground", titleClassName);
  const text = typeof title === "string" ? title : void 0;
  const hasMeta = meta != null && meta !== "";
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(NavStateIndicator, { active: live || marked, running: live, style: { left: 0 } }),
    mark != null ? /* @__PURE__ */ jsx("span", { className: cn("flex min-h-4 min-w-3.5 shrink-0 items-center justify-center text-muted-foreground", wraps && "h-5"), children: mark }) : null,
    /* @__PURE__ */ jsxs("span", { className: cn("flex min-w-0 flex-auto items-center gap-2", wraps && "items-start [&>*]:min-h-5 [&>*]:leading-5 [&>svg]:mt-[3px] [&>svg]:min-h-0"), children: [
      live && text !== void 0 ? /* @__PURE__ */ jsx(TextShimmer, { text, title: text, className: titleClass, ...titleProps }) : /* @__PURE__ */ jsx("span", { title: text, className: titleClass, ...titleProps, children: title }, text),
      hasNote ? /* @__PURE__ */ jsxs("span", { title: typeof note === "string" ? note : void 0, className: "flex h-5 min-w-0 shrink-[100000000] flex-wrap overflow-hidden text-muted-foreground", children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "h-5 w-0" }),
        /* @__PURE__ */ jsx("span", { className: "min-w-[min(3ch,100%)] flex-[1_1_0%] truncate", children: note })
      ] }) : null,
      open !== void 0 ? /* @__PURE__ */ jsx(Chevron, { open }) : null,
      status
    ] }),
    hasMeta ? metaClassName ? /* @__PURE__ */ jsx("span", { className: cn("max-w-[45%] shrink-0 truncate text-xs tabular-nums text-muted-foreground", metaClassName), ...metaProps, children: meta }) : /* @__PURE__ */ jsx(Fit, { className: "max-w-[45%] shrink-[1000000] text-xs tabular-nums text-muted-foreground", ...metaProps, children: meta }) : null
  ] });
  const classes = cn(
    disclosureClass,
    agentInset,
    // No fill under the pointer: the line stands at the edge of the row, and a fill cut it in half.
    "relative min-h-8 py-1 hover:bg-transparent hover:[&_svg]:text-foreground disabled:cursor-default",
    wraps && "items-start py-1.5",
    className
  );
  if (as === "div") return /* @__PURE__ */ jsx("div", { className: cn(classes, "hover:[&_svg]:text-muted-foreground"), children: content });
  return /* @__PURE__ */ jsx("button", { type: "button", className: classes, ...props, children: content });
}
function AgentDisclosure({ id, open, children }) {
  const [opened, setOpened] = useState(open);
  if (open && !opened) setOpened(true);
  return /* @__PURE__ */ jsx("div", { id, "data-open": open, "aria-hidden": !open, inert: !open, className: "yunui-disclosure min-w-0", children: /* @__PURE__ */ jsx("div", { className: "min-h-0 overflow-hidden", children: open || opened ? children : null }) });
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
function AgentDecision({ allowLabel, alwaysLabel, denyLabel, onAllow, onAlways, onDeny, denyShown = true, answers: extra = [], onAnswer, attributes, busy, disabled, busyLabel, choice, keyHints }) {
  const [pressed, setPressed] = useState();
  const chosen = choice ?? pressed;
  const answers = [
    { id: "allow", label: allowLabel, run: onAllow, shown: true, attributes: attributes?.allow },
    { id: "always", label: alwaysLabel, run: onAlways, shown: Boolean(alwaysLabel && onAlways), attributes: attributes?.always },
    ...extra.map((answer) => ({ id: answer.id, label: answer.label, run: onAnswer && (() => onAnswer(answer.id)), shown: true, disabled: answer.disabled, attributes: answer.attributes })),
    { id: "deny", label: denyLabel, run: onDeny, shown: denyShown, attributes: attributes?.deny }
  ].filter((answer) => answer.shown);
  const off = disabled || busy;
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-1", children: [
    answers.map((answer, index) => {
      const hint = typeof keyHints === "object" ? keyHints[answer.id] : keyHints ? index + 1 : void 0;
      return /* @__PURE__ */ createElement(
        Button,
        {
          "aria-keyshortcuts": String(index + 1),
          ...answer.attributes,
          key: answer.id,
          type: "button",
          size: "sm",
          variant: answer.id === "allow" ? "primary" : "ghost",
          "data-agent-answer": answer.id,
          "aria-current": chosen === answer.id ? "true" : void 0,
          disabled: off || answer.disabled || !answer.run,
          onClick: () => {
            if (off) return;
            setPressed(answer.id);
            answer.run?.();
          }
        },
        chosen === answer.id ? /* @__PURE__ */ jsx(Check, { "aria-hidden": true, className: "size-3.5" }) : null,
        answer.label,
        hint != null ? /* @__PURE__ */ jsx("kbd", { "aria-hidden": true, className: "ml-1 font-mono text-2xs font-normal", children: hint }) : null
      );
    }),
    busy && busyLabel ? /* @__PURE__ */ jsx("span", { role: "status", className: "text-xs text-muted-foreground", children: busyLabel }) : null
  ] });
}

export { AgentDecision, AgentDisclosure, AgentRowLine, AgentStatus, Fit, agentIndent, agentInset, agentMonoClass, onAnswerKey, stateMark };
//# sourceMappingURL=chunk-MWCRUERR.js.map
//# sourceMappingURL=chunk-MWCRUERR.js.map