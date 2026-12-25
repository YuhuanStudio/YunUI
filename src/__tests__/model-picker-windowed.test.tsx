import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ModelSelect } from "../ai/model-select";

const options = Array.from({ length: 5000 }, (_, i) => ({ id: `m${i}`, label: `Model ${i}`, group: `g${i % 4}` }));
const mounted = () => document.querySelectorAll("[data-model-id]").length;
let observed: { el: Element; tell: (near: boolean) => void }[];

beforeEach(() => {
    observed = [];
    Element.prototype.scrollIntoView = vi.fn();
    vi.stubGlobal("IntersectionObserver", class {
        constructor(private callback: (entries: { isIntersecting: boolean }[]) => void) {}
        observe(el: Element) { observed.push({ el, tell: (near) => act(() => this.callback([{ isIntersecting: near }])) }); }
        disconnect() {}
    });
});
afterEach(() => vi.unstubAllGlobals());

function open(value = "m4321") {
    const onChange = vi.fn();
    render(<ModelSelect options={options} value={value} onChange={onChange} />);
    fireEvent.click(screen.getAllByRole("button")[0]);
    return { onChange, search: screen.getByRole("combobox", { name: /search/i }) };
}

describe("ModelSelect with thousands of models", () => {
    it("mounts the start of the list and the selected row, and says how long the list is", () => {
        open();
        expect(mounted()).toBeLessThanOrEqual(60);
        const selected = document.querySelector('[data-model-id="m4321"] [role=option]')!;
        expect(selected.getAttribute("aria-setsize")).toBe("5000");
        const owned = document.querySelector("[role=listbox]")!.getAttribute("aria-owns")!.split(" ");
        expect(owned.every((id) => document.getElementById(id))).toBe(true);
        expect(owned.length).toBe(mounted());
    });

    it("mounts rows as they come near and drops them when they leave", () => {
        open();
        const before = mounted();
        const far = observed.find((o) => o.el.childElementCount === 0)!;
        far.tell(true);
        expect(mounted()).toBe(before + 30);
        far.tell(false);
        expect(mounted()).toBe(before);
    });

    it("reaches the last row by keyboard and picks it", () => {
        const { onChange, search } = open();
        fireEvent.keyDown(search, { key: "ArrowUp" });
        const active = document.getElementById(search.getAttribute("aria-activedescendant")!);
        expect(active?.textContent).toContain("Model 4999");
        fireEvent.keyDown(search, { key: "Enter" });
        expect(onChange).toHaveBeenCalledWith("m4999");
    });

    it("finds a model far down by search", () => {
        const { search } = open();
        fireEvent.change(search, { target: { value: "Model 3777" } });
        expect(mounted()).toBe(1);
    });
});
