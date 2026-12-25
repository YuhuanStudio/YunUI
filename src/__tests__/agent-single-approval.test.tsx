import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { AgentTimeline } from "../ai/agent-timeline";

it("shows one request for approval as its own row, with no count above it", () => {
    render(
        <AgentTimeline
            defaultOpen
            blocks={[{ kind: "approval", id: "a", title: "Run the tests", allowLabel: "Allow", denyLabel: "Deny" }]}
            labels={{ summary: ({ tools }) => `${tools} tool calls` }}
            onApprove={() => {}}
            onReject={() => {}}
        />,
    );
    expect(screen.getByText("Run the tests")).toBeInTheDocument();
    expect(screen.queryByText("0 tool calls")).not.toBeInTheDocument();
});
