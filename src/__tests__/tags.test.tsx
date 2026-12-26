import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Picker, type PickerOption } from "../primitives/picker";

const ip = (value: string) => (/^\d+\.\d+\.\d+\.\d+$/.test(value) ? null : "not an address");

function Tags({ options = [], onChange, ...props }: Partial<React.ComponentProps<typeof Picker>> & { options?: PickerOption[]; onChange?: (v: string[]) => void; validate?: (v: string) => string | null; max?: number }) {
    const [value, setValue] = useState<string[]>([]);
    return <Picker {...(props as object)} multiple allowCustom aria-label="Addresses" options={options} value={value} onChange={(next) => { setValue(next); onChange?.(next); }} />;
}
const paste = (box: HTMLElement, text: string) => fireEvent.paste(box, { clipboardData: { getData: () => text } });
const chips = () => Array.from(document.querySelectorAll('[data-yunui="picker-chip"]'), (c) => c.getAttribute("data-value"));

describe("Picker as a tags input", () => {
    it("has no list without options, and takes a value on Enter, a comma and on leaving", async () => {
        render(<Tags />);
        const user = userEvent.setup();
        const box = screen.getByRole("textbox", { name: "Addresses" });
        await user.type(box, "a{Enter}b,c ");
        await user.type(box, "d");
        await user.tab();
        expect(chips()).toEqual(["a", "b", "c", "d"]);
        expect(screen.queryByRole("listbox")).toBeNull();
    });

    it("cuts a pasted list, keeps what is wrong in the field and says why", () => {
        render(<Tags validate={ip} />);
        const box = screen.getByRole("textbox");
        paste(box, "10.0.0.1, 10.0.0.2\nhost-a 10.0.0.1");
        expect(chips()).toEqual(["10.0.0.1", "10.0.0.2"]);
        expect(box).toHaveValue("host-a");
        expect(box).toHaveAttribute("aria-invalid", "true");
        expect(box).toHaveAccessibleDescription("host-a: not an address");
        fireEvent.change(box, { target: { value: "" } });
        expect(box).not.toHaveAttribute("aria-invalid");
    });

    it("stops at max, and removes by Backspace and by the chip's button", async () => {
        render(<Tags max={2} />);
        const user = userEvent.setup();
        const box = screen.getByRole("textbox");
        paste(box, "a b c");
        expect(chips()).toEqual(["a", "b"]);
        expect(box).toHaveAccessibleDescription("c: Maximum reached");
        await user.clear(box);
        await user.type(box, "{Backspace}");
        expect(chips()).toEqual(["a"]);
        await user.click(screen.getByRole("button", { name: "Remove a" }));
        expect(chips()).toEqual([]);
        expect(box).toHaveFocus();
    });

    it("marks a wrong value the host holds", () => {
        render(<Picker multiple allowCustom options={[]} value={["nope"]} validate={ip} onChange={() => {}} aria-label="x" />);
        expect(screen.getByRole("textbox")).toHaveAccessibleDescription("nope: not an address");
    });

    it("leaves a plain Enter to the form", () => {
        const submit = vi.fn((e: React.FormEvent) => e.preventDefault());
        render(<form onSubmit={submit}><Tags /></form>);
        const event = fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
        expect(event).toBe(true);
    });

    it("beside options, cuts a paste at commas and lines, never at the spaces of a name", async () => {
        const onChange = vi.fn();
        render(<Tags options={[{ value: "gpt", label: "GPT 5 mini" }, { value: "opus", label: "Claude Opus" }]} onChange={onChange} searchable />);
        await userEvent.setup().click(screen.getByRole("button", { name: "Addresses" }));
        await act(async () => {});
        paste(screen.getByRole("combobox"), "Claude Opus, gpt 5 mini\nmy model");
        expect(onChange).toHaveBeenLastCalledWith(["opus", "gpt", "my model"]);
    });
});
