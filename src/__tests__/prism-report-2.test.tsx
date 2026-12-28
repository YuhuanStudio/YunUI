import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentAvatarGroup } from "../ai/agent-avatar";
import { AgentHandoff } from "../ai/agent-squares";
import { ArtifactCard } from "../ai/artifact-card";
import { CommandOutput } from "../ai/command-output";
import { ChatMarker } from "../chat/chat-marker";
import { SplitHandle } from "../patterns";
import { ContextMenu } from "../primitives/context-menu";
import { DropdownMenuItem } from "../primitives/dropdown-menu";
import { NavItem } from "../primitives/nav-item";

it("draws a plain file for a status it does not know", () => {
  for (const status of ["conflicted", "constructor", ""]) {
    const { container, unmount } = render(<ArtifactCard title="Change" changes={[{ name: "a.ts", tag: "Conflict", status: status as "added" }, { name: "b.ts" }]} />);
    expect(container.querySelectorAll(".lucide-file")).toHaveLength(2);
    // no mark stands for the word, so it stays at every width
    expect(screen.getByText("Conflict").className).not.toMatch(/sr-only/);
    unmount();
  }
});

it("shares the squares in a small group with a leader, who comes first, and has a badge only where there is room", () => {
  const agents = ["a", "b", "c"].map((id, i) => ({ id, color: `rgb(${i}, 0, 0)` }));
  const colours = (size: number) => {
    const { container, unmount } = render(<AgentAvatarGroup agents={agents} lead="c" size={size} />);
    const fields = [...container.querySelectorAll("[data-cells]")].map((field) => [...field.children].map((cell) => (cell as HTMLElement).style.color).filter(Boolean));
    unmount();
    return fields;
  };
  expect(colours(36)).toHaveLength(1);
  expect(new Set(colours(36)[0])).toEqual(new Set(["rgb(2, 0, 0)", "rgb(0, 0, 0)", "rgb(1, 0, 0)"]));
  expect(colours(36)[0]![0]).toBe("rgb(2, 0, 0)");
  expect(colours(48)).toHaveLength(2);
});

it("draws a small handoff as two blocks and an arrow", () => {
  const { container, rerender } = render(<AgentHandoff from={{ id: "a", color: "red" }} to={{ id: "b", color: "blue" }} size={20} label="a to b" />);
  const mark = screen.getByRole("img", { name: "a to b" });
  expect(mark.querySelector("[data-cells]")).toBeNull();
  expect([...mark.children].map((one) => (one as HTMLElement).style.background || one.tagName)).toEqual(["red", "svg", "blue"]);
  rerender(<AgentHandoff from={{ id: "a" }} to={{ id: "b" }} size={28} />);
  expect(container.querySelector("[data-cells]")).not.toBeNull();
});

describe("a folding NavItem", () => {
  it("keeps its arrow beside a count, gives rows their attributes, and folds what stands under them", () => {
    render(<NavItem label="Files" chevron={<span>12</span>} items={[{ label: "a", title: "a of twelve", "data-id": "a1" }, { label: "b", href: "/b", "data-id": "b1" }]} itemsFooter={<button type="button">Show all</button>} />);
    const row = screen.getByRole("button", { name: /Files/ });
    expect(row.textContent).toContain("12");
    expect(row.querySelector(".lucide-chevron-down")).not.toBeNull();
    const [a, b] = [document.querySelector("[data-id=a1]")!, document.querySelector("[data-id=b1]")!];
    expect(a.tagName).toBe("BUTTON");
    expect(a).toHaveAttribute("title", "a of twelve");
    expect(b.tagName).toBe("A");
    expect(screen.getByText("Show all").closest("[inert]")).not.toBeNull();
    fireEvent.click(row);
    expect(screen.getByText("Show all").closest("[inert]")).toBeNull();
  });
});

describe("CommandOutput follow", () => {
  const box = (el: HTMLElement, at: { top: number }) => {
    Object.defineProperty(el, "scrollHeight", { configurable: true, get: () => 1000 });
    Object.defineProperty(el, "clientHeight", { configurable: true, get: () => 200 });
    Object.defineProperty(el, "scrollTop", { configurable: true, get: () => at.top, set: (to: number) => { at.top = Math.min(800, to); } });
  };
  it("is turned by the host without losing what is unfolded, and by the reader's own scrolling, which is told", () => {
    const told = vi.fn();
    const long = Array.from({ length: 200 }, (_, i) => `line ${i}`).join("\n");
    const at = { top: 0 };
    const draw = (follow: boolean, output = long) => <CommandOutput output={output} running follow={follow} onFollowChange={told} />;
    const view = render(draw(true));
    const region = screen.getByRole("region");
    box(region, at);
    view.rerender(draw(true, `${long}\nmore`));
    expect(at.top).toBe(800);
    at.top = 300;
    fireEvent.scroll(region);
    expect(told.mock.calls).toEqual([[false]]);
    view.rerender(draw(false, `${long}\nmore\nand more`));
    expect(at.top).toBe(300);
    fireEvent.click(screen.getByRole("button", { name: /hidden lines/ }));
    view.rerender(draw(true, `${long}\nmore\nand more`));
    expect(at.top).toBe(800);
    expect(told).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /^Hide/ })).toHaveAttribute("aria-expanded", "true");
  });
});

it("opens a ContextMenu where the host says, and asks the host to shut it", async () => {
  await import("../primitives/context-menu-panel");
  const told = vi.fn();
  const Host = () => {
    const [at, setAt] = useState<{ x: number; y: number }>();
    return (
      <>
        <button type="button" onClick={() => setAt({ x: 40, y: 60 })}>ask</button>
        <ContextMenu open={!!at} at={at} onOpenChange={(open) => { told(open); if (!open) setAt(undefined); }} menu={<DropdownMenuItem>Rename</DropdownMenuItem>} />
      </>
    );
  };
  render(<Host />);
  expect(screen.queryByRole("menu")).toBeNull();
  await act(async () => { fireEvent.click(screen.getByText("ask")); });
  await screen.findByRole("menuitem", { name: "Rename" });
  expect(document.querySelector<HTMLElement>("[data-yunui=context-point]")!.style.left).toBe("40px");
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  expect(told.mock.calls).toEqual([[false]]);
});

it("keeps what is selected in the page through a ContextMenu, and lets the host say where the focus goes", async () => {
  await import("../primitives/context-menu-panel");
  const seen: string[] = [];
  const Host = () => {
    const [at, setAt] = useState<{ x: number; y: number }>();
    return (
      <>
        <p>alpha beta</p>
        <button type="button" onClick={() => setAt({ x: 40, y: 60 })}>ask</button>
        <button type="button">next</button>
        <ContextMenu
          open={!!at}
          at={at}
          onOpenChange={(open) => { if (!open) setAt(undefined); }}
          contentProps={{ "data-host-menu": "message", onCloseAutoFocus: (event) => { event.preventDefault(); screen.getByText("next").focus(); } }}
          menu={<><DropdownMenuItem onSelect={() => seen.push(String(document.getSelection()))}>Copy</DropdownMenuItem><input aria-label="find" /></>}
        />
      </>
    );
  };
  render(<Host />);
  const text = screen.getByText("alpha beta").firstChild!;
  document.getSelection()!.setBaseAndExtent(text, 6, text, 10);
  await act(async () => { fireEvent.click(screen.getByText("ask")); });
  const copy = await screen.findByRole("menuitem", { name: "Copy" });
  expect(screen.getByRole("menu")).toHaveAttribute("data-host-menu", "message");
  // Safari lets go before the event of the focus, jsdom after it: so the event once more
  expect(String(document.getSelection())).toBe("");
  fireEvent.focusIn(copy);
  expect(String(document.getSelection())).toBe("beta");
  // a press on a row does not begin a selection, a press in a field does
  expect(fireEvent.mouseDown(copy)).toBe(false);
  expect(fireEvent.mouseDown(screen.getByLabelText("find"))).toBe(true);
  await act(async () => { fireEvent.click(copy); });
  expect(seen).toEqual(["beta"]);
  await waitFor(() => expect(screen.getByText("next")).toHaveFocus());
});

it("marks a failure in a thread with a red dot and the host's words", () => {
  const { container } = render(<ChatMarker kind="note" tone="error" label="Writer failed" />);
  expect(screen.getByText("Writer failed")).toBeInTheDocument();
  expect(container.querySelector("[data-tone=error] [aria-hidden]")!.className).toMatch(/--error/);
});

it("exports the handle alone", () => {
  const keep = vi.fn();
  render(<SplitHandle label="Width" value={200} min={100} max={400} onLive={() => {}} onCommit={keep} />);
  fireEvent.keyDown(screen.getByRole("separator", { name: "Width" }), { key: "End" });
  expect(keep).toHaveBeenCalledWith(400);
});
