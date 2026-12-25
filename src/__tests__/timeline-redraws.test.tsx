import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentTimeline, type AgentTimelineEntry, type AgentTimelineProps } from "../ai/agent-timeline";

// every row is drawn through AgentRowLine: its titles say which rows ran
const titles = vi.hoisted(() => [] as unknown[]);
vi.mock("../ai/agent-row", async (actual) => {
  const real = await actual<typeof import("../ai/agent-row")>();
  return { ...real, AgentRowLine: (props: Parameters<typeof real.AgentRowLine>[0]) => { titles.push(props.title); return real.AgentRowLine(props); } };
});

// The host rebuilds every block and every handler on each update, as hosts do.
const tools = (changed: Partial<Record<string, unknown>> = {}): AgentTimelineEntry[] =>
  Array.from({ length: 50 }, (_, i) => ({ kind: "tool", id: `t${i}`, verb: `Read${i}`, summary: `file ${i}`, status: "done", command: "cat", details: [{ id: "d", text: "line" }], ...(i === 7 ? changed : null) }) as AgentTimelineEntry);
// labels and handlers written inline, as hosts write them
const view = (blocks: AgentTimelineEntry[], extra: Partial<AgentTimelineProps> = {}) => <AgentTimeline blocks={blocks} labels={{ summary: (counts) => `${counts.steps} steps`, toolOutput: (verb) => `${verb} output`, showDiff: (file) => `diff of ${file}` }} onApprove={() => {}} onToggleRow={() => {}} {...extra} />;
/** Rows drawn since the last look. */
const drawn = () => titles.splice(0).filter((title) => String(title).startsWith("Read"));

describe("AgentTimeline redraws", () => {
  it("draws only the row whose block changed", () => {
    const { rerender } = render(view(tools()));
    drawn();
    rerender(view(tools()));
    expect(drawn()).toEqual([]);
    rerender(view(tools({ duration: "1.2s" })));
    expect(drawn()).toEqual(["Read7"]);
    expect(screen.getByText("1.2s")).toBeInTheDocument();
    rerender(view(tools({ duration: "1.3s", summary: "another" })));
    expect(drawn()).toEqual(["Read7"]);
    expect(screen.getByText("another")).toBeInTheDocument();
  });

  it("is never stale: labels, the open state, a node, a change made in place, the latest handler", () => {
    const blocks = tools({ defaultOpen: true, outputContent: <b>first</b> });
    const { rerender } = render(view(blocks));
    rerender(view(tools({ defaultOpen: true, outputContent: <b>second</b> })));
    expect(screen.getByText("second")).toBeInTheDocument();
    rerender(view(tools({ open: true })));
    expect(screen.getByRole("button", { name: /Read7/ })).toHaveAttribute("aria-expanded", "true");
    rerender(view(tools({ open: false })));
    expect(screen.getByRole("button", { name: /Read7/ })).toHaveAttribute("aria-expanded", "false");
    rerender(<AgentTimeline blocks={tools()} labels={{ completed: "Fertig" }} />);
    expect(screen.getAllByText("Fertig")).toHaveLength(50);
    const mutated = tools();
    rerender(view(mutated));
    (mutated[7] as { summary: string }).summary = "changed where it was";
    rerender(view([...mutated]));
    expect(screen.getByText("changed where it was")).toBeInTheDocument();
  });

  it("calls the handler of the latest render from a row that was not redrawn", () => {
    const asking: AgentTimelineEntry[] = [{ kind: "approval", id: "a", title: "Run it?", allowLabel: "Allow", denyLabel: "Deny" }];
    const old = vi.fn(), latest = vi.fn();
    const { rerender } = render(view(asking, { onApprove: old }));
    rerender(view([{ ...asking[0] } as AgentTimelineEntry], { onApprove: latest }));
    fireEvent.click(screen.getByRole("button", { name: "Allow" }));
    expect(old).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledWith("a");
  });
});

describe("AgentTimeline closed rows", () => {
  it("builds what a row opens only when it is first opened, and keeps it", () => {
    render(view([{ kind: "tool", id: "t", verb: "Read", status: "done", output: "the whole file" }], { onToggleRow: undefined }));
    const row = screen.getByRole("button", { name: /Read/ });
    expect(screen.queryByText("the whole file")).toBeNull();
    expect(document.getElementById(row.getAttribute("aria-controls")!)).not.toBeNull();
    fireEvent.click(row);
    expect(screen.getByText("the whole file")).toBeInTheDocument();
    fireEvent.click(row);
    expect(screen.getByText("the whole file")).toBeInTheDocument();
  });
});
