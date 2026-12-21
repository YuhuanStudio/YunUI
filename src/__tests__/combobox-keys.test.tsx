import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Combobox } from "../primitives/combobox";

const OPTIONS = [{ value: "math", label: "Math" }];

describe("Combobox keys", () => {
    it("leaves Enter to the input method while a candidate is being chosen", () => {
        const onChange = vi.fn();
        render(<Combobox options={OPTIONS} value="" onChange={onChange} />);
        const input = screen.getByRole("combobox");
        fireEvent.change(input, { target: { value: "ㄨㄟ" } });
        fireEvent.keyDown(input, { key: "Enter", isComposing: true });
        fireEvent.keyDown(input, { key: "Enter", keyCode: 229 }); // Safari
        expect(onChange).not.toHaveBeenCalled();
        fireEvent.change(input, { target: { value: "微積分" } });
        fireEvent.keyDown(input, { key: "Enter", keyCode: 13 });
        expect(onChange).toHaveBeenCalledWith("微積分");
    });

    it("Escape closes the list even when focus has left the input, and nothing behind it hears the key", () => {
        const behind = vi.fn();
        document.addEventListener("keydown", behind);
        render(<Combobox options={OPTIONS} value="" onChange={() => {}} />);
        const input = screen.getByRole("combobox");
        fireEvent.focus(input);
        expect(screen.getByText("Math")).toBeInTheDocument();
        fireEvent.keyDown(document.body, { key: "Escape" });
        expect(screen.queryByText("Math")).toBeNull();
        expect(behind).not.toHaveBeenCalled();
        fireEvent.keyDown(document.body, { key: "Escape" });
        expect(behind).toHaveBeenCalledTimes(1);
        document.removeEventListener("keydown", behind);
    });
});
