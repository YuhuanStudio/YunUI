// A select nobody has touched is its button, the chosen words and, in a form, the browser's own select. Counted here so
// that Radix's parts do not come back to every field of a form; what it does once touched is compared in real engines.
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../index";

/** The components React keeps for what was rendered. */
function components(container: HTMLElement) {
    const key = Object.keys(container).find((k) => k.startsWith("__reactContainer"))!;
    let count = 0;
    const walk = (fiber: any) => {
        for (let f = fiber; f; f = f.sibling) {
            if ([0, 1, 11, 14, 15].includes(f.tag)) count++;
            walk(f.child);
        }
    };
    walk(((container as any)[key] as any).stateNode.current);
    return count;
}

const Fruit = (props: Partial<React.ComponentProps<typeof Select>>) => (
    <Select {...props}>
        <SelectTrigger aria-label="Fruit"><SelectValue placeholder="Pick" /></SelectTrigger>
        <SelectContent>
            <SelectItem value="a">Apple</SelectItem>
            <SelectGroup><SelectLabel>More</SelectLabel><SelectItem value="b">Banana</SelectItem></SelectGroup>
        </SelectContent>
    </Select>
);
const trigger = () => document.querySelector<HTMLButtonElement>("button[role=combobox]")!;

describe("a shut select", () => {
    it("is its button and the chosen words: a few components, no options, no Radix", () => {
        const { container } = render(<Fruit defaultValue="b" />);
        expect(trigger()).toHaveTextContent("Banana");
        expect(document.querySelectorAll("[role=option]")).toHaveLength(0);
        expect(document.querySelector("select")).toBeNull();
        // the test's own Fruit; then Select, the resting one, SelectTrigger, SelectValue, SelectContent, the native
        // select (which draws nothing here) and the icon's two
        expect(components(container)).toBeLessThanOrEqual(9);
    });

    it("has the browser's own select in a form, with every option", () => {
        const { container } = render(<form><Fruit name="fruit" defaultValue="b" /></form>);
        const native = container.querySelector("select")!;
        expect([...native.options].map((o) => [o.value, o.textContent])).toEqual([["a", "Apple"], ["b", "Banana"]]);
        expect(new FormData(container.querySelector("form")!).get("fruit")).toBe("b");
        expect(document.querySelectorAll("[role=option]")).toHaveLength(0);
    });

    it("follows the host, and tells the form", () => {
        const change = vi.fn();
        const view = render(<form onChange={change}><Fruit name="fruit" value="a" /></form>);
        view.rerender(<form onChange={change}><Fruit name="fruit" value="b" /></form>);
        expect(trigger()).toHaveTextContent("Banana");
        expect(view.container.querySelector("select")!.value).toBe("b");
    });

    it("goes back on reset to what it began with, also after being touched", async () => {
        const change = vi.fn();
        const Host = () => {
            const [value, set] = useState("a");
            return (
                <form>
                    <Fruit name="fruit" value={value} onValueChange={(next) => { change(next); set(next); }} />
                    <button type="button" onClick={() => set("b")}>host</button>
                    <button type="reset">reset</button>
                </form>
            );
        };
        const user = userEvent.setup();
        render(<Host />);
        await user.click(screen.getByText("host"));
        act(() => trigger().focus());
        await user.click(screen.getByText("reset"));
        expect(trigger()).toHaveTextContent("Apple");
        expect(change.mock.calls).toEqual([["a"]]);
    });

    it("stays the same button when it is touched, and chooses by typing", async () => {
        const user = userEvent.setup();
        const change = vi.fn();
        render(<Fruit onValueChange={change} />);
        const button = trigger();
        act(() => button.focus());
        expect(trigger()).toBe(button);
        await user.keyboard("b");
        expect(change).toHaveBeenCalledWith("b");
        expect(button).toHaveTextContent("Banana");
    });

    it("opens with the first press or key that reaches it", () => {
        const open = vi.fn();
        render(<Fruit onOpenChange={open} />);
        fireEvent.keyDown(trigger(), { key: "Enter" });
        expect(open).toHaveBeenCalledWith(true);
        expect(document.querySelectorAll("[role=option]")).toHaveLength(2);
    });

    it("has Radix from the start where it cannot read its options", () => {
        const Option = () => <SelectItem value="a">Apple</SelectItem>;
        render(<Select defaultValue="a"><SelectTrigger aria-label="Fruit"><SelectValue /></SelectTrigger><SelectContent><Option /></SelectContent></Select>);
        expect(trigger()).toHaveTextContent("Apple");
    });
});
