import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NumberInput } from "../primitives/number-input";

describe("NumberInput with only a defaultValue", () => {
  it("keeps its own value, without React's controlled and uncontrolled complaint", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<NumberInput defaultValue={3} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Increase" }));
    expect(screen.getByRole("spinbutton")).toHaveValue(4);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
