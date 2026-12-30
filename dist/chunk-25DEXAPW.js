"use client";
import { mark, FAINT, Squares, sharedMark, fitSquares, colouredBy } from './chunk-553ENBTT.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useMemo } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var cellOf = (size) => ({ cell: size <= 20 ? 4 : Math.round(size * 0.19), gap: Math.max(1, Math.round(size * 0.04)) });
var inkOf = (tone, color, hue) => color ? { color } : tone === "color" ? { color: colouredBy(hue) } : void 0;
function AgentAvatar({ seed, size = 28, tone = "ink", color, state = "idle", progress, label, className }) {
  const { cells, hue } = useMemo(() => mark(seed), [seed]);
  const working = state === "working";
  const squares = useMemo(() => {
    if (progress === void 0) return cells.map((ink, i) => ({ ink, beat: working && ink === 1 ? i * 100 : void 0 }));
    const done = Math.floor(Math.min(1, Math.max(0, progress)) * 9 + 1e-9);
    return cells.map((_, i) => ({ ink: i < done ? 1 : FAINT, beat: working && i === done ? 0 : void 0 }));
  }, [cells, progress, working]);
  const dot = Math.max(7, Math.min(16, Math.round(size * 0.26)));
  const at = Math.round(dot * 0.3);
  const waiting = state === "waiting";
  const cut = waiting ? `radial-gradient(circle at ${size - at}px ${at}px, transparent ${dot / 2 + 1.5}px, #000 ${dot / 2 + 2}px)` : void 0;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      "data-yunui": "agent-avatar",
      "data-state": state,
      "data-tone": tone,
      role: label ? "img" : void 0,
      "aria-label": label,
      "aria-hidden": label ? void 0 : true,
      className: cn("relative inline-flex shrink-0 align-middle text-foreground", className),
      style: { width: size, height: size, ...inkOf(tone, color, hue) },
      children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": "true",
            className: cn("flex size-full items-center justify-center bg-tile", size <= 20 ? "rounded-md" : size <= 36 ? "rounded-lg" : size <= 44 ? "rounded-xl" : "rounded-2xl"),
            style: cut ? { maskImage: cut, WebkitMaskImage: cut } : void 0,
            children: /* @__PURE__ */ jsx(Squares, { squares, side: 3, ...cellOf(size) })
          }
        ),
        waiting ? /* @__PURE__ */ jsx("span", { "data-dot": true, className: "absolute rounded-full bg-(--warning)", style: { width: dot, height: dot, right: at - dot / 2, top: at - dot / 2 } }) : null
      ]
    }
  );
}
function AgentAvatarGroup({ agents, lead, size = 36, className }) {
  const first = lead === void 0 ? void 0 : agents.find((agent) => agent.id === lead);
  const leader = size < 44 ? void 0 : first;
  const others = first ? agents.filter((agent) => agent !== first) : agents;
  const team = first && !leader ? [first, ...others] : others;
  if (!agents.length) return null;
  if (agents.length === 1) {
    const { id, color, state } = agents[0];
    return /* @__PURE__ */ jsx(AgentAvatar, { seed: id, color, tone: "color", state, size, className });
  }
  const hues = team.map((agent) => mark(agent.id).hue);
  const waiting = agents.some((agent) => agent.state === "waiting");
  const members = team.map((agent, i) => ({ color: agent.color, hue: hues[i], working: agent.state === "working" }));
  const badge = Math.round(size * 0.5);
  const { squares, side } = sharedMark(members, leader ? badge >= 32 ? 5 : badge >= 20 ? 4 : 3 : 5, leader && !leader.color ? mark(leader.id).hue : void 0);
  if (!leader)
    return /* @__PURE__ */ jsx(Tile, { size, waiting, className, children: /* @__PURE__ */ jsx(Squares, { squares, side, ...fitSquares(size, side) }) });
  const out = Math.round(size * 0.13);
  const { cells, hue } = mark(leader.id);
  const at = `calc(100% - ${badge / 2 - out}px)`;
  const rim = badge / 2 + Math.max(1.5, size * 0.035);
  return /* @__PURE__ */ jsx(
    Tile,
    {
      size,
      waiting,
      className,
      cut: `radial-gradient(circle at ${at} ${at}, transparent ${rim}px, #000 ${rim + 0.5}px)`,
      badge: /* @__PURE__ */ jsx("span", { className: "absolute flex items-center justify-center rounded-full bg-tile", style: { width: badge, height: badge, right: -out, bottom: -out }, children: /* @__PURE__ */ jsx(Squares, { squares, side, ...fitSquares(badge, side, 0.72) }) }),
      children: /* @__PURE__ */ jsx("span", { className: "contents", style: { color: leader.color ?? colouredBy(hue) }, children: /* @__PURE__ */ jsx(Squares, { squares: cells.map((ink, i) => ({ ink, beat: leader.state === "working" && ink === 1 ? i * 100 : void 0 })), side: 3, ...fitSquares(size, 3, 0.62) }) })
    }
  );
}
function Tile({ size, waiting, cut, badge, className, children }) {
  const dot = Math.max(7, Math.min(16, Math.round(size * 0.26)));
  const at = Math.round(dot * 0.3);
  const masks = [cut, waiting ? `radial-gradient(circle at ${size - at}px ${at}px, transparent ${dot / 2 + 1.5}px, #000 ${dot / 2 + 2}px)` : void 0].filter(Boolean).join(", ");
  return /* @__PURE__ */ jsxs("span", { "data-yunui": "agent-avatar-group", "data-state": waiting ? "waiting" : void 0, "aria-hidden": "true", className: cn("relative inline-flex shrink-0 align-middle text-foreground", className), style: { width: size, height: size }, children: [
    /* @__PURE__ */ jsx("span", { className: "flex size-full items-center justify-center bg-tile", style: { borderRadius: Math.round(size * 0.25), ...masks ? { maskImage: masks, WebkitMaskImage: masks, maskComposite: "intersect", WebkitMaskComposite: "source-in" } : void 0 }, children }),
    badge,
    waiting ? /* @__PURE__ */ jsx("span", { "data-dot": true, className: "absolute rounded-full bg-(--warning)", style: { width: dot, height: dot, right: at - dot / 2, top: at - dot / 2 } }) : null
  ] });
}

export { AgentAvatar, AgentAvatarGroup };
//# sourceMappingURL=chunk-25DEXAPW.js.map
//# sourceMappingURL=chunk-25DEXAPW.js.map