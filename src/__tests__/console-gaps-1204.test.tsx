import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button, IconButton } from "../primitives";

describe("Button variant=link", () => {
  it("maps variant link to the .btn-link text-action class", () => {
    render(<Button variant="link">Details</Button>);
    const btn = screen.getByRole("button", { name: "Details" });
    expect(btn).toHaveClass("btn", "btn-link");
    expect(btn).not.toHaveClass("btn-primary");
  });

  it("asChild keeps the link styling on a trigger child (AlertCapsule text action)", () => {
    render(
      <Button asChild variant="link">
        <span role="button" tabIndex={0}>Dismiss</span>
      </Button>
    );
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveClass("btn", "btn-link");
  });
});

describe("IconButton size and tooltip", () => {
  it("keeps the md default (p-2) when no size is given", () => {
    render(<IconButton icon={<svg />} label="Close" />);
    expect(screen.getByRole("button", { name: "Close" })).toHaveClass("p-2");
  });

  it("size sm is a 32 px box and size xs an 11 px hit area", () => {
    const { unmount } = render(<IconButton icon={<svg />} label="Docs" size="sm" />);
    expect(screen.getByRole("button", { name: "Docs" })).toHaveClass("h-8", "w-8");
    unmount();
    render(<IconButton icon={<svg />} label="Dismiss" size="xs" />);
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveClass("h-[11px]", "w-[11px]");
  });

  it("tooltip defaults to on: the trigger carries the tooltip state", () => {
    render(<IconButton icon={<svg />} label="Like" />);
    expect(screen.getByRole("button", { name: "Like" })).toHaveAttribute("data-state");
  });

  it("tooltip={false} renders the bare button with no Tooltip wrapper", () => {
    render(<IconButton icon={<svg />} label="Like" tooltip={false} />);
    const btn = screen.getByRole("button", { name: "Like" });
    expect(btn).not.toHaveAttribute("data-state");
    expect(btn).toHaveClass("p-2");
  });
});
