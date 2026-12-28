import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ArtifactCard } from "../ai/artifact-card";
import { ContextBreakdown, ContextMeter } from "../ai/token-usage";
import { ChatComposer } from "../chat/chat-composer";
import { ChatEmptyState } from "../chat/chat-empty-state";

const composer = { value: "hello", onChange: () => {}, onSend: () => {} };

describe("ChatComposer, as hosts asked", () => {
  it("says what the send button does and with which key, in the host's words", async () => {
    render(<ChatComposer {...composer} labels={{ send: "Ship it" }} />);
    // the tooltip arrives after the composer does
    await act(async () => { await import("../primitives/picker-tip"); });
    // a first touch of the composer brings it
    await act(async () => { fireEvent.focus(screen.getByRole("textbox")); });
    await userEvent.hover(screen.getByRole("button", { name: "Ship it" }));
    const tip = await screen.findByRole("tooltip");
    expect(tip).toHaveTextContent("Ship it");
    expect(tip).toHaveTextContent("↵");
  });

  it("draws a tool's second line and the host's own rows in the + menu", async () => {
    const select = vi.fn();
    await act(async () => {
      render(
        <ChatComposer
          {...composer}
          tools={[{ id: "web", label: "Web search", icon: <svg />, description: "Looks things up first", onToggle: () => {} }]}
          addItems={[{ id: "shot", label: "Take a screenshot", description: "Of this window", onSelect: select }, { id: "own", node: <p>Host drawn</p> }]}
        />,
      );
    });
    await userEvent.click(screen.getByRole("button", { name: /Tools/ }));
    expect(screen.getByText("Looks things up first")).toBeInTheDocument();
    expect(screen.getByText("Host drawn")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: /Take a screenshot/ }));
    expect(select).toHaveBeenCalledOnce();
  });
});

describe("a context window of unknown size", () => {
  const segments = [{ id: "a", label: "Messages", tokens: 1200 }];
  it("shows the count used and no ring or percentage", () => {
    const { container } = render(<ContextMeter used={1200} segments={segments} />);
    const meter = screen.getByRole("button", { name: "Context: 1.2K used" });
    expect(meter).toHaveTextContent("1.2K");
    expect(meter.querySelector("svg")).toBeNull();
    expect(container.textContent).not.toContain("%");
  });
  it("breaks it down without shares", () => {
    const { container } = render(<ContextBreakdown used={1200} limit={0} segments={segments} />);
    expect(screen.getByText("Limit unknown")).toBeInTheDocument();
    expect(screen.getByText("Messages")).toBeInTheDocument();
    expect(container.textContent).not.toContain("%");
    expect(screen.queryByText("Free space")).toBeNull();
  });
});

describe("ArtifactCard, as hosts asked", () => {
  const changes = Array.from({ length: 8 }, (_, i) => ({ name: `src/file-${i}.ts`, added: 1 }));
  it("folds back what Show more opened", () => {
    render(<ArtifactCard title="Change" kind="diff" changes={changes} />);
    fireEvent.click(screen.getByRole("button", { name: "Show 3 more" }));
    expect(screen.getByRole("region", { name: "src/file-7.ts" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(screen.queryByRole("region", { name: "src/file-7.ts" })).toBeNull();
  });
  it("takes a file's own actions, beside its row, and a hint", async () => {
    const open = vi.fn();
    const undo = vi.fn();
    render(<ArtifactCard title="Change" kind="diff" changes={[{ name: "a.ts", onOpen: open, hint: "Renamed yesterday", actions: <button type="button" onClick={undo}>Undo</button> }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledOnce();
    expect(open).not.toHaveBeenCalled();
    const row = screen.getByRole("button", { name: /a\.ts/ });
    expect(row).toHaveAttribute("aria-description", "Renamed yesterday");
    // the tooltip comes with the first pointer on the row
    await act(async () => { fireEvent.focus(row); await import("../primitives/picker-tip"); });
    await userEvent.hover(row);
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Renamed yesterday");
  });
});

describe("short centred text", () => {
  it("is balanced, so no word is left alone on the last line", () => {
    render(<ChatEmptyState title="Hello" subtitle="Ask about anything in this workspace." />);
    expect(screen.getByText("Ask about anything in this workspace.").className).toContain("text-balance");
    expect(screen.getByText("Hello").className).toContain("text-balance");
  });
});
