"use client";
import { stateMark } from './chunk-C2WHLUV5.js';
import { TextShimmer } from './chunk-4VHU44YT.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useState, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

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
  const mark = phase === "completed" ? "done" : phase === "failed" ? "failed" : phase === "cancelled" ? "cancelled" : phase === "waiting" ? "waiting" : active ? "running" : "paused";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "status",
      "aria-live": "polite",
      "aria-atomic": "true",
      "data-yunui": "agent-run-status",
      "data-phase": phase,
      "data-active": active || void 0,
      className: cn("flex min-h-8 w-fit max-w-full min-w-0 items-center gap-2 py-1 text-ui text-muted-foreground", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx("span", { "data-run-status-indicator": true, "aria-hidden": true, className: "flex shrink-0", children: stateMark(mark) }),
        /* @__PURE__ */ jsxs("span", { className: "yunui-roll min-w-0 max-w-xl", children: [
          leaving ? /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "yunui-roll-item yunui-roll-out truncate font-medium text-foreground", children: leaving.text }, leaving.id) : null,
          /* @__PURE__ */ jsx("span", { className: cn("yunui-roll-item min-w-0 truncate", rolled && "yunui-roll-in"), children: /* @__PURE__ */ jsx(
            TextShimmer,
            {
              text: label,
              active: active && !terminal,
              "data-run-status-label": true,
              className: "min-w-0 max-w-xl truncate font-medium text-foreground"
            }
          ) }, label)
        ] }),
        elapsed ? /* @__PURE__ */ jsx("span", { "data-run-status-elapsed": true, className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: elapsed }) : null
      ]
    }
  );
}
var agent_run_status_default = AgentRunStatus;

export { AgentRunStatus, agent_run_status_default };
//# sourceMappingURL=chunk-JFFY66GW.js.map
//# sourceMappingURL=chunk-JFFY66GW.js.map