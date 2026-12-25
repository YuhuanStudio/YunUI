"use client";
import { AgentRunStatus } from './chunk-QC3KSVHL.js';
import { AgentTimeline } from './chunk-47SKNKMU.js';
import { IconTile } from './chunk-QIVY7LN5.js';
import { Progress } from './chunk-ZZ72YM52.js';
import { Button } from './chunk-FPLQ3UT3.js';
import { cn } from './chunk-HB7CGNBN.js';
import { Hourglass, Check, CircleAlert, X } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var PHASE = { running: "acting", done: "completed", failed: "failed", cancelled: "cancelled" };
function AgentJobCard({ title, icon, status, done = 0, total = 0, statusText, onCancel, steps = [], result, compact, labels, className }) {
  const running = status === "running";
  const { cancel, progress, ...timelineLabels } = labels ?? {};
  const summary = timelineLabels.summary ?? (() => running ? `Step ${Math.min(done + 1, Math.max(total, 1))} of ${Math.max(total, 1)}` : `${steps.length} ${steps.length === 1 ? "step" : "steps"}`);
  const pct = Math.max(4, Math.round((done + 0.5) / Math.max(1, total) * 100));
  const tileIcon = icon ?? (running ? /* @__PURE__ */ jsx(Hourglass, {}) : status === "done" ? /* @__PURE__ */ jsx(Check, {}) : status === "failed" ? /* @__PURE__ */ jsx(CircleAlert, {}) : /* @__PURE__ */ jsx(X, {}));
  const stop = running && onCancel ? /* @__PURE__ */ jsx(Button, { size: "sm", variant: "ghost", className: "h-7 shrink-0 px-2 text-xs", onClick: onCancel, children: cancel ?? "Stop" }) : null;
  const status_ = statusText != null ? /* @__PURE__ */ jsx(AgentRunStatus, { label: statusText, phase: PHASE[status], active: running, className: cn("min-h-0 py-0 text-xs", !compact && "mt-0.5") }) : null;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      "data-yunui": "agent-job-card",
      "data-status": status,
      "aria-label": typeof title === "string" ? title : void 0,
      className: cn(!compact && "overflow-hidden rounded-2xl border border-border bg-card text-card-foreground", className),
      children: [
        compact ? /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 items-center gap-2", children: [
          /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: status_ }),
          stop
        ] }) : /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 px-3 py-2.5", children: [
          /* @__PURE__ */ jsx(IconTile, { size: 32, children: tileIcon }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsx("p", { className: "truncate text-sm font-medium", children: title }),
            status_
          ] }),
          stop
        ] }),
        running && total > 0 && /* @__PURE__ */ jsx("div", { className: cn(compact ? "pt-1.5" : "px-3 pb-2"), children: /* @__PURE__ */ jsx(Progress, { value: pct, className: "h-1 bg-foreground/10", "aria-label": progress ?? "Progress" }) }),
        steps.length > 0 && /* @__PURE__ */ jsx("div", { className: cn(compact ? "mt-1 -ml-1.5 max-h-48 overflow-y-auto" : "border-t border-border px-2 py-1.5"), children: /* @__PURE__ */ jsx(AgentTimeline, { blocks: [...steps], active: running, defaultOpen: running, labels: { ...timelineLabels, summary } }) }),
        result != null && /* @__PURE__ */ jsx("div", { className: cn(!compact && "border-t border-border p-2"), children: result })
      ]
    }
  );
}

export { AgentJobCard };
//# sourceMappingURL=chunk-RUYVTRCS.js.map
//# sourceMappingURL=chunk-RUYVTRCS.js.map