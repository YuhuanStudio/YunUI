"use client";
import { Progress } from './chunk-JDBTHD5J.js';
import { StateMessage } from './chunk-TUUM3HXP.js';
import { Button } from './chunk-QX4XVR5A.js';
import { cn } from './chunk-QPQLRDFA.js';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function ResultStage({ state, children, progress, preview, onCancel, onRetry, error, details, actions, icon, minHeight = "16rem", ratio, labels, className, style, ...props }) {
  const busy = state === "running" || state === "waiting";
  const title = labels?.[state]?.title ?? { empty: "Nothing here yet", running: "Working\u2026", waiting: "Waiting", failed: "Something went wrong", cancelled: "Cancelled", done: "Done" }[state];
  const description = labels?.[state]?.description;
  const { step, steps } = progress ?? {};
  const value = progress?.value ?? (step !== void 0 && steps ? step / steps * 100 : void 0);
  const stepped = step !== void 0 && steps ? labels?.step?.(step, steps) ?? `Step ${step} of ${steps}` : null;
  const retry = onRetry && /* @__PURE__ */ jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: onRetry, children: labels?.retry ?? "Retry" });
  const face = busy ? "busy" : state;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ...props,
      "data-yunui": "result-stage",
      "data-state": state,
      "aria-busy": state === "running" || void 0,
      className: cn("relative flex w-full min-w-0 flex-col rounded-2xl bg-muted-soft p-4", className),
      style: { ...ratio !== void 0 ? { aspectRatio: ratio } : { minHeight }, ...style },
      children: [
        /* @__PURE__ */ jsx("p", { role: "status", className: "sr-only", children: state === "empty" ? null : /* @__PURE__ */ jsxs(Fragment, { children: [
          title,
          state === "failed" && error != null ? /* @__PURE__ */ jsxs(Fragment, { children: [
            ". ",
            error
          ] }) : null
        ] }) }),
        /* @__PURE__ */ jsx("div", { className: "yunui-fade-in flex min-w-0 flex-1 flex-col gap-3", children: state === "done" ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children }),
          actions != null && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center justify-end gap-2", children: actions })
        ] }) : busy ? /* @__PURE__ */ jsxs("div", { className: "my-auto flex min-w-0 flex-col items-center gap-3 text-center", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 max-w-full flex-col items-center gap-0.5", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2 text-ui font-medium text-foreground", children: [
              state === "waiting" && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "size-1.5 shrink-0 rounded-full bg-muted-foreground" }),
              /* @__PURE__ */ jsx("span", { className: "min-w-0 break-words", children: title })
            ] }),
            description != null && /* @__PURE__ */ jsx("p", { className: "m-0 text-balance text-xs text-muted-foreground", children: description })
          ] }),
          state === "running" && /* @__PURE__ */ jsxs("div", { className: "flex w-full max-w-64 flex-col items-center gap-1.5", children: [
            /* @__PURE__ */ jsx(Progress, { value, indeterminate: value === void 0, label: labels?.progress ?? "Progress" }),
            (stepped || progress?.label != null) && /* @__PURE__ */ jsxs("p", { className: "m-0 flex flex-wrap justify-center gap-x-2 text-2xs tabular-nums text-muted-foreground", children: [
              stepped && /* @__PURE__ */ jsx("span", { children: stepped }),
              progress?.label != null && /* @__PURE__ */ jsx("span", { children: progress.label })
            ] })
          ] }),
          preview != null && /* @__PURE__ */ jsx("div", { "data-yunui": "result-preview", className: "w-full min-w-0", children: preview }),
          onCancel && /* @__PURE__ */ jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: onCancel, children: labels?.cancel ?? "Cancel" })
        ] }) : /* @__PURE__ */ jsx(
          StateMessage,
          {
            role: void 0,
            status: state === "failed" ? "error" : "empty",
            size: "panel",
            icon: state === "empty" ? icon : void 0,
            title,
            description: state === "failed" ? error ?? description : description,
            details: state === "failed" ? details : void 0,
            detailsLabels: labels && { details: labels.details, copy: labels.copy, copied: labels.copied, failed: labels.copyFailed },
            action: state === "empty" ? void 0 : retry,
            className: "my-auto"
          }
        ) }, face)
      ]
    }
  );
}

export { ResultStage };
//# sourceMappingURL=chunk-W3C35I5Z.js.map
//# sourceMappingURL=chunk-W3C35I5Z.js.map