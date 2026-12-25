import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AgentJobCard } from "../ai/agent-job-card";

const steps = [{ kind: "task" as const, id: "a", label: "Outline", status: "done" as const }];
const summary = () => screen.getByRole("button", { name: /1 step|Step 1/ });

describe("AgentJobCard steps", () => {
  it("are open while the job runs and fold once it is over", () => {
    const { rerender } = render(<AgentJobCard title="Guide" status="running" done={0} total={1} steps={steps} />);
    expect(summary()).toHaveAttribute("aria-expanded", "true");
    rerender(<AgentJobCard title="Guide" status="done" done={1} total={1} steps={steps} />);
    expect(summary()).toHaveAttribute("aria-expanded", "false");
  });

  it("stay as the person left them", () => {
    const { rerender } = render(<AgentJobCard title="Guide" status="running" done={0} total={1} steps={steps} />);
    fireEvent.click(summary());
    fireEvent.click(summary());
    rerender(<AgentJobCard title="Guide" status="done" done={1} total={1} steps={steps} />);
    expect(summary()).toHaveAttribute("aria-expanded", "true");
  });
});
