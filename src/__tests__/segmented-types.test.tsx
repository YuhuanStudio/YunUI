import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Segmented } from "../primitives/segmented";

const options = [{ value: "a", label: "A" }, { value: "b", label: "B" }];

// Type-checked by `pnpm typecheck`: a state setter is passed as it is, with no type argument.
function Host() {
    const [one, setOne] = useState("a");
    const [many, setMany] = useState(["a"]);
    return (
        <>
            <Segmented aria-label="One" options={options} value={one} onChange={setOne} />
            <Segmented multiple aria-label="Many" options={options} value={many} onChange={setMany} />
        </>
    );
}

it("takes a state setter for one value and for several", () => {
    render(<Host />);
    const [b] = screen.getAllByRole("button", { name: "B" });
    fireEvent.click(b);
    expect(b).toHaveAttribute("aria-pressed", "true");
    fireEvent.mouseDown(screen.getByRole("tab", { name: "B" }));
    expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "true");
});
