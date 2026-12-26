import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Picker } from "../primitives/picker";
import { Spinner } from "../primitives/spinner";

const options = [{ value: "", label: "All regions" }, { value: "eu", label: "Europe" }];

describe('Picker with an option whose value is ""', () => {
  it("shows it as chosen, marks its row and offers no clear", () => {
    const onChange = vi.fn();
    render(<Picker aria-label="Region" value="" options={options} onChange={onChange} clearable labels={{ placeholder: "Pick" }} />);
    expect(screen.getByRole("button", { name: "Region: All regions" })).toHaveTextContent("All regions");
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Region: All regions" }));
    expect(screen.getByRole("option", { name: "All regions" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("option", { name: "Europe" }));
    expect(onChange).toHaveBeenCalledWith("eu");
  });

  it('keeps "" meaning nothing where no option has it', () => {
    render(<Picker value="" options={options.slice(1)} onChange={() => {}} labels={{ placeholder: "Pick" }} />);
    expect(screen.getByRole("button")).toHaveTextContent("Pick");
  });

  it("can be picked again", () => {
    const onChange = vi.fn();
    render(<Picker aria-label="Region" value="eu" options={options} onChange={onChange} clearable />);
    fireEvent.click(screen.getByRole("button", { name: "Region: Europe" }));
    fireEvent.click(screen.getByRole("option", { name: "All regions" }));
    expect(onChange).toHaveBeenCalledWith("");
  });
});

it("Spinner has a 12px size", () => {
  const { container } = render(<Spinner size="xs" />);
  expect(container.querySelector("svg")).toHaveClass("w-3", "h-3");
});
