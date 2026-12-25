"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { useRef, useState, useEffect } from 'react';
import { Check, CircleAlert, X, Clock3, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '../lib/cn.js';
import { TextShimmer } from '../primitives/text-shimmer.js';

function AgentRunStatus({
  label,
  phase = "thinking",
  active = !["waiting", "completed", "failed", "cancelled"].includes(phase),
  elapsed,
  className,
  ...props
}) {
  const lastLabel = useRef(label);
  const [leaving, setLeaving] = useState(null);
  const [rolled, setRolled] = useState(false);
  const leaveId = useRef(0);
  useEffect(() => {
    if (lastLabel.current === label) return;
    setLeaving({ id: ++leaveId.current, text: lastLabel.current });
    setRolled(true);
    lastLabel.current = label;
    const timer = setTimeout(() => setLeaving(null), 200);
    return () => clearTimeout(timer);
  }, [label]);
  const terminal = phase === "completed" || phase === "failed" || phase === "cancelled";
  const Icon = phase === "completed" ? Check : phase === "failed" ? CircleAlert : phase === "cancelled" ? X : phase === "waiting" ? Clock3 : phase === "thinking" && active ? Sparkles : active ? Loader2 : Clock3;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "status",
      "aria-live": "polite",
      "aria-atomic": "true",
      "data-yunui": "agent-run-status",
      "data-phase": phase,
      "data-active": active || void 0,
      className: cn("flex min-h-8 w-fit max-w-full min-w-0 items-center gap-2 py-1 text-[13px] text-muted-foreground", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx(
          Icon,
          {
            "data-run-status-indicator": true,
            "aria-hidden": true,
            className: cn(
              "h-3.5 w-3.5 shrink-0",
              active && !terminal && phase === "thinking" ? "text-primary" : "",
              active && !terminal && phase !== "thinking" ? "motion-safe:animate-spin text-primary" : "",
              phase === "completed" ? "text-(--success)" : "",
              phase === "failed" ? "text-(--error)" : ""
            )
          }
        ),
        /* @__PURE__ */ jsxs("span", { className: "yunui-roll min-w-0 max-w-xl", children: [
          leaving ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "yunui-roll-out truncate font-medium text-foreground", children: leaving.text }, leaving.id) : null,
          /* @__PURE__ */ jsx("span", { className: cn("min-w-0 truncate", rolled && "yunui-roll-in"), children: /* @__PURE__ */ jsx(
            TextShimmer,
            {
              text: label,
              active: active && !terminal,
              "data-run-status-label": true,
              className: "min-w-0 max-w-xl truncate font-medium text-foreground"
            }
          ) }, label)
        ] }),
        elapsed ? /* @__PURE__ */ jsx("span", { "data-run-status-elapsed": true, className: "shrink-0 text-[12px] tabular-nums text-muted-foreground", children: elapsed }) : null
      ]
    }
  );
}
var agent_run_status_default = AgentRunStatus;

export { AgentRunStatus, agent_run_status_default as default };
//# sourceMappingURL=agent-run-status.js.map
//# sourceMappingURL=agent-run-status.js.map