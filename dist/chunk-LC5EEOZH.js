"use client";
// src/voice/call-state.ts
function callState({ connection = "open", muted, userSpeaking, agentSpeaking, busy, waiting, resting }) {
  if (connection !== "open") return { connecting: "connecting", lost: "offline", failed: "error", closed: "ended" }[connection];
  if (userSpeaking && !muted) return "hearing";
  if (agentSpeaking) return "speaking";
  if (waiting) return "asking";
  if (busy) return busy === true ? "thinking" : busy;
  if (muted) return "muted";
  return resting ? "idle" : "listening";
}

export { callState };
//# sourceMappingURL=chunk-LC5EEOZH.js.map
//# sourceMappingURL=chunk-LC5EEOZH.js.map