import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "../primitives/field";
import { Input } from "../primitives/input";

describe("Input slots", () => {
    it("draws a plain input as before", () => {
        const { container } = render(<Input icon={<svg />} aria-label="q" />);
        expect(container.querySelector('[data-yunui="input-box"]')).toBeNull();
        expect(screen.getByRole("textbox").className).toContain("pl-9");
    });

    it("reads the prefix and the unit with the field, and keeps the suffix usable", async () => {
        const onCopy = vi.fn();
        render(<Input aria-label="Budget" prefix="$" unit="USD" suffix={<button type="button" onClick={onCopy}>Max</button>} />);
        expect(screen.getByRole("textbox")).toHaveAccessibleDescription("$ USD");
        await userEvent.setup().click(screen.getByRole("button", { name: "Max" }));
        expect(onCopy).toHaveBeenCalled();
    });

    it("keeps the same input when a suffix comes and goes, and goes to it from the words beside it", () => {
        const { rerender } = render(<Input aria-label="x" prefix="https://" suffix={undefined} />);
        const input = screen.getByRole("textbox");
        rerender(<Input aria-label="x" prefix="https://" suffix="ok" />);
        expect(screen.getByRole("textbox")).toBe(input);
        fireEvent.mouseDown(screen.getByText("https://"));
        expect(input).toHaveFocus();
    });

    it.each([["controlled", true], ["uncontrolled", false]])("clears a %s value through onChange and keeps the focus", async (_name, controlled) => {
        const onChange = vi.fn();
        function Host() {
            const [value, setValue] = useState("abc");
            return <Input aria-label="x" clearable {...(controlled ? { value } : { defaultValue: "abc" })} onChange={(e) => { setValue(e.target.value); onChange(e.target.value); }} />;
        }
        render(<Host />);
        await userEvent.setup().click(screen.getByRole("button", { name: "Clear" }));
        expect(screen.getByRole("textbox")).toHaveValue("");
        expect(screen.getByRole("textbox")).toHaveFocus();
        expect(onChange).toHaveBeenLastCalledWith("");
        expect(screen.getByRole("button", { name: "Clear" }).className).toContain("invisible");
    });

    it("leaves Field's count right after a clear", async () => {
        render(<Field label="Name" count><Input clearable maxLength={20} defaultValue="abc" /></Field>);
        screen.getByText("3/20");
        await userEvent.setup().click(screen.getByRole("button", { name: "Clear" }));
        screen.getByText("0/20");
    });
});
