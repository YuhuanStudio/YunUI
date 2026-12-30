import type { OrbState } from "./orb-moves";

/** What a host knows of a live conversation. */
export interface CallFacts {
    /** @defaultValue "open" */
    connection?: "connecting" | "open" | "lost" | "failed" | "closed";
    muted?: boolean;
    userSpeaking?: boolean;
    agentSpeaking?: boolean;
    /** The agent works on an answer; name what it does where that is known. */
    busy?: boolean | "thinking" | "searching" | "working";
    /** Something waits for the user's word. */
    waiting?: boolean;
    /** Nobody has said anything for a while. */
    resting?: boolean;
}

/** The one state to show for all that is so at once: a broken line before anything, then whoever is speaking, then work. */
export function callState({ connection = "open", muted, userSpeaking, agentSpeaking, busy, waiting, resting }: CallFacts): OrbState {
    if (connection !== "open") return ({ connecting: "connecting", lost: "offline", failed: "error", closed: "ended" } as const)[connection];
    if (userSpeaking && !muted) return "hearing";
    if (agentSpeaking) return "speaking";
    if (waiting) return "asking";
    if (busy) return busy === true ? "thinking" : busy;
    if (muted) return "muted";
    return resting ? "idle" : "listening";
}
