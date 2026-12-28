import type { Metadata } from "next";
import { AgentWorkspaceDemo } from "@/components/docs/agent-workspace";

export const metadata: Metadata = { title: "Agent workspace", robots: { index: false } };

/** The showcase's agent by itself: to look at it alone, and to test it without the 11,000 elements around it. */
export default function AgentWorkspacePage() {
  return (
    <div className="mx-auto max-w-[1152px] px-4 pb-[60vh] sm:px-6">
      <h1 className="sr-only">Showcase</h1>
      <h2 className="sr-only">Agent workspace</h2>
      <AgentWorkspaceDemo />
    </div>
  );
}
