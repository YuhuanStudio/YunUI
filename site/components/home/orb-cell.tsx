"use client";

import { useEffect, useState } from "react";
import { AgentOrb, type OrbState } from "yunui/voice";

const TURN: OrbState[] = ["listening", "thinking", "searching", "working", "speaking", "idle"];
const voice = () => { const t = performance.now() / 1000; return Math.max(0, Math.sin(t * 0.9) + 0.6) * (0.2 + 0.7 * Math.abs(Math.sin(t * 6.3 + Math.sin(t * 2.1) * 1.6))); };

/** The orb goes through what an agent does; a press takes the next one. */
export function OrbCell() {
  const [at, setAt] = useState(1);
  useEffect(() => { const timer = setTimeout(() => setAt((n) => n + 1), 6500); return () => clearTimeout(timer); }, [at]);
  return <AgentOrb state={TURN[at % TURN.length]!} level={voice} size={216} onPress={() => setAt((n) => n + 1)} />;
}
