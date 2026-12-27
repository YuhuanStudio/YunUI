import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ArtifactReview } from "../ai/artifact-review";
import { ArtifactCard } from "../ai/artifact-card";

const lines = [{ content: "a", kind: "add" as const }];
const files = [
  { name: "src/new.ts", tag: "New", status: "added" as const, lines },
  { name: "src/old.ts", tag: "Deleted", status: "deleted" as const, lines },
];

describe("the rows of a review", () => {
  it("keeps both answers in place: the one given is pressed, and pressed again it is taken back", () => {
    const onDecide = vi.fn();
    render(<ArtifactReview files={files} review={{ onDecide }} changeLabels={undefined} />);
    const row = screen.getByRole("group", { name: "src/new.ts" });
    const accept = within(row).getByRole("button", { name: "Accept" });
    const reject = within(row).getByRole("button", { name: "Reject" });
    fireEvent.click(accept);
    expect(accept).toHaveAttribute("aria-pressed", "true");
    expect(reject).toHaveAttribute("aria-pressed", "false");
    // from one answer straight to the other
    fireEvent.click(reject);
    expect(accept).toHaveAttribute("aria-pressed", "false");
    expect(reject).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(reject);
    expect(reject).toHaveAttribute("aria-pressed", "false");
    expect(onDecide.mock.calls).toEqual([[["src/new.ts"], "accepted"], [["src/new.ts"], "rejected"], [["src/new.ts"], undefined]]);
  });

  it("has nothing but the file's mark between the line and the name, and the tag on the same line", () => {
    render(<ArtifactReview files={files} review={{}} changeLabels={undefined} />);
    const row = screen.getByRole("group", { name: "src/old.ts" });
    const fold = within(row).getByRole("button", { expanded: true });
    expect(fold.firstElementChild!.querySelector(".lucide-file-minus")).not.toBeNull();
    expect(fold.firstElementChild!.querySelector(".lucide-chevron-down")).toBeNull();
    expect(within(fold).getByText("Deleted").className).not.toMatch(/flex-col/);
    expect(within(fold).getByText("Deleted").parentElement).toBe(fold);
  });
});

describe("ArtifactCard with onOpen", () => {
  it("is pressed anywhere on its head and wears the ring there; its actions stay above", () => {
    render(<ArtifactCard title="Notes" onOpen={() => {}} actions={<button type="button">Share</button>} />);
    const open = screen.getByRole("button", { name: "Notes" });
    expect(open).toHaveClass("focus-ring-cover");
    expect(screen.getByRole("button", { name: "Share" }).parentElement!.className).toMatch(/z-10/);
  });
});
