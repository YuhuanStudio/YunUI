"use client";

import { AgentScreenDemo, InsightCardsDemo, WorkflowDemo } from "@/components/docs/late-demos";
import { Steps } from "yunui";
import { Demo, Section } from "./parts";


export function WatchSection() {
  return (
      <Section id="watch" title="Watch and follow">
        <Demo id="agentscreen" title="AgentScreen" description="What a computer-using agent sees: a resting card that opens into a viewer.">
          <AgentScreenDemo />
        </Demo>
        <Demo id="workflowcanvas" bleed title="WorkflowCanvas" description="Steps on a dotted canvas with branches, pan, zoom and run states.">
          <WorkflowDemo />
        </Demo>
        <Demo id="insightcards" title="InsightCards" description="Findings one at a time, each with its chart.">
          <InsightCardsDemo />
        </Demo>
      </Section>
  );
}
