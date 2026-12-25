import { render, screen, fireEvent, act } from "@testing-library/react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { AgentTimeline, ArtifactCard } from "../ai";
import { Modal } from "../primitives";
import { CommandPalette } from "../primitives/command-palette";
import { StatusPill } from "../patterns";
import { revealHidden, RevealedText } from "../lib/reveal-hidden";

// Defects reported by the projects that use YunUI.
describe("reported by host apps", () => {
  it("writes out characters that hide or reorder text, and leaves ordinary text alone", () => {
    expect(revealHidden("rm \u202Etxt.exe\u2066 a\u200Bb")).toBe("rm [U+202E]txt.exe[U+2066] a[U+200B]b");
    const plain = "a\tb\n中文 👨‍👩‍👧 क्‍ष é نص";
    expect(revealHidden(plain)).toBe(plain);
    render(<RevealedText>{"ls\u202E"}</RevealedText>);
    expect(screen.getByText("U+202E").tagName).toBe("MARK");
  });

  it("shows them in what a person is asked to approve", () => {
    render(<AgentTimeline blocks={[{ id: "a", kind: "approval", title: "Run", argsText: "cat \u202Egpj.sh", allowLabel: "Allow", denyLabel: "Deny" }]} onApprove={() => {}} onReject={() => {}} />);
    expect(screen.getByText("U+202E")).toBeInTheDocument();
  });

  it("closes the palette and a modal with Escape inside a shadow root", async () => {
    for (const draw of [(close: () => void) => <CommandPalette open onClose={close} query="" onQueryChange={() => {}} items={[{ title: "Item" }] as never} />, (close: () => void) => <Modal isOpen onClose={close} title="T"><input aria-label="in" /></Modal>]) {
      const close = vi.fn();
      const host = document.body.appendChild(document.createElement("div"));
      const inside = host.attachShadow({ mode: "open" }).appendChild(document.createElement("div"));
      const root = createRoot(inside);
      await act(async () => root.render(draw(close)));
      const field = (inside.querySelector("input") ?? document.querySelector("input"))!;
      fireEvent.keyDown(field, { key: "Escape", bubbles: true, composed: true });
      await act(async () => { await new Promise((r) => setTimeout(r, 400)); });
      expect(close).toHaveBeenCalled();
      await act(async () => root.unmount());
      host.remove();
    }
  });

  it("draws a StatusPill with help outside a StatusPillBar", () => {
    render(<ul><StatusPill label="Engine" help="Running" /></ul>);
    expect(screen.getByText("Engine")).toBeInTheDocument();
  });

  it("counts and marks the lines of a change", () => {
    render(<ArtifactCard title="fix" kind="diff" changes={[{ name: "a.ts", lines: [{ kind: "remove", content: "x" }, { kind: "add", content: "y" }, { kind: "add", content: "z" }] }]} />);
    const file = screen.getByRole("region", { name: "a.ts" });
    expect(file).toHaveTextContent("+2");
    expect(file).toHaveTextContent("−1");
    expect(file.querySelectorAll('[data-line-kind="add"]')).toHaveLength(2);
  });
});
