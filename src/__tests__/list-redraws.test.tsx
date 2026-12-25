import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { YunUIProvider } from "../adapters/context";
import { Combobox } from "../primitives/combobox";
import { Picker } from "../primitives/picker";

// Hosts build `options`, the icons in them and the handlers inside their render. Rows that look the same are not drawn
// again for it. Counted by the icon: a row that is drawn draws its new icon element.
let marks = 0;
const Mark = ({ n }: { n: number }) => { marks += 1; return <i data-n={n} />; };
let images = 0;
const Image = (props: { src: string }) => { images += 1; return <img alt="" data-src={props.src} />; };
const adapters = { Image: Image as never };

let asked = 0;
const PickerHost = ({ tick }: { tick: number }) => (
    <Picker
        aria-label="Big"
        value="v3"
        onChange={() => tick}
        options={Array.from({ length: 100 }, (_, i) => ({ value: `v${i}`, icon: <Mark n={i} />, get label() { asked += 1; return `Option ${i}`; } }))}
    />
);
const ComboHost = ({ tick, count = 100 }: { tick: number; count?: number }) => (
    <YunUIProvider adapters={adapters}>
        <Combobox value="v3" onChange={() => tick} options={Array.from({ length: count }, (_, i) => ({ value: `v${i}`, label: `Option ${i}`, iconUrl: `/i/${i}.png` }))} />
    </YunUIProvider>
);

afterEach(() => vi.unstubAllGlobals());

describe("Picker with inline options", () => {
    it("shut, mounts no row and only finds what the field shows", () => {
        const { rerender } = render(<PickerHost tick={0} />);
        expect(document.querySelectorAll("[data-model-id]")).toHaveLength(0);
        asked = 0;
        rerender(<PickerHost tick={1} />);
        // the chosen label, not a walk over the hundred
        expect(asked).toBeLessThanOrEqual(3);
    });

    it("open, draws no row again when the host renders", () => {
        const { rerender } = render(<PickerHost tick={0} />);
        fireEvent.click(screen.getByRole("button", { name: /Big/ }));
        marks = 0;
        rerender(<PickerHost tick={1} />);
        // the field's own mark, and no row's
        expect(marks).toBe(1);
    });
});

describe("Combobox with inline options", () => {
    const open = () => fireEvent.focus(screen.getByRole("combobox"));

    it("shut, mounts no row", () => {
        render(<ComboHost tick={0} />);
        expect(screen.queryByRole("listbox")).toBeNull();
        expect(document.querySelectorAll("[data-model-id]")).toHaveLength(0);
    });

    it("draws no row for a host render or a letter, and two for an arrow", () => {
        const { rerender } = render(<ComboHost tick={0} />);
        open();
        images = 0;
        rerender(<ComboHost tick={1} />);
        expect(images).toBe(1); // the field's own picture
        images = 0;
        // every row still matches "Option": none is drawn again
        fireEvent.change(screen.getByRole("combobox"), { target: { value: "Option" } });
        expect(images).toBe(0);
        const field = screen.getByRole("combobox");
        fireEvent.keyDown(field, { key: "ArrowDown" });
        images = 0;
        fireEvent.keyDown(field, { key: "ArrowDown" });
        expect(images).toBeLessThanOrEqual(2);
        expect(document.getElementById(field.getAttribute("aria-activedescendant")!)).toHaveTextContent("Option 1");
    });

    it("keeps a long list mostly out of the document, with the highlighted row in it", () => {
        vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
        vi.stubGlobal("CSS", { escape: (s: string) => s });
        render(<ComboHost tick={0} count={500} />);
        open();
        expect(document.querySelectorAll("[data-model-id]").length).toBeLessThanOrEqual(60);
        const field = screen.getByRole("combobox");
        fireEvent.keyDown(field, { key: "End" });
        const row = document.getElementById(field.getAttribute("aria-activedescendant")!)!;
        expect(row).toHaveTextContent("Option 499");
        expect(row).toHaveAttribute("aria-posinset", "500");
        expect(row).toHaveAttribute("aria-setsize", "500");
    });
});
