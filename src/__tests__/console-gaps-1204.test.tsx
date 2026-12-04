import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "../primitives";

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
