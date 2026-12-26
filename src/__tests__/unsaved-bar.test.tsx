import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { UnsavedBar } from "../patterns/action-bar";

const bar = () => document.querySelector('[data-yunui="action-bar"]') as HTMLElement;
const noop = () => {};

describe("UnsavedBar", () => {
    it("is away but keeps its place while nothing is unsaved", () => {
        render(<UnsavedBar count={0} onSave={noop} onDiscard={noop} />);
        expect(bar()).toHaveAttribute("inert");
        expect(bar().className).toContain("invisible");
        expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });

    it("says what is unsaved and calls Save and Discard", () => {
        const onSave = vi.fn(), onDiscard = vi.fn();
        render(<UnsavedBar changes={["Name", "Limit"]} onSave={onSave} onDiscard={onDiscard} />);
        expect(bar()).not.toHaveAttribute("inert");
        expect(screen.getByRole("status")).toHaveTextContent("2 unsaved changes");
        screen.getByTitle("Name, Limit");
        fireEvent.click(screen.getByRole("button", { name: "Save" }));
        fireEvent.click(screen.getByRole("button", { name: "Discard" }));
        expect(onSave).toHaveBeenCalledOnce();
        expect(onDiscard).toHaveBeenCalledOnce();
    });

    it("has saving and failed states, and says Saved when it leaves after a save", () => {
        const { rerender } = render(<UnsavedBar count={1} saving onSave={noop} onDiscard={noop} />);
        expect(screen.getByRole("button", { name: "Discard" })).toBeDisabled();
        expect(screen.getByRole("status")).toHaveTextContent("Saving…");
        rerender(<UnsavedBar count={1} error="The server said no." onSave={noop} onDiscard={noop} />);
        screen.getByRole("button", { name: "Try again" });
        expect(screen.getByRole("status")).toHaveTextContent("The server said no.");
        rerender(<UnsavedBar count={1} saving onSave={noop} onDiscard={noop} />);
        rerender(<UnsavedBar count={0} onSave={noop} onDiscard={noop} />);
        expect(screen.getByRole("status")).toHaveTextContent("Saved");
        // what it said is what leaves
        expect(bar()).toHaveTextContent("1 unsaved change");
    });

    it("guards leaving the page only while something is unsaved and asked to", () => {
        const leave = () => {
            const event = new Event("beforeunload", { cancelable: true });
            window.dispatchEvent(event);
            return event.defaultPrevented;
        };
        const { rerender } = render(<UnsavedBar count={1} guard onSave={noop} onDiscard={noop} />);
        expect(leave()).toBe(true);
        rerender(<UnsavedBar count={0} guard onSave={noop} onDiscard={noop} />);
        expect(leave()).toBe(false);
    });

    it("gives the focus back to the field when it leaves with it", async () => {
        const page = (count: number) => (
            <>
                <input aria-label="Name" />
                <UnsavedBar count={count} onSave={noop} onDiscard={noop} />
            </>
        );
        const { rerender } = render(page(1));
        const field = screen.getByRole("textbox");
        field.focus();
        act(() => screen.getByRole("button", { name: "Discard" }).focus());
        rerender(page(0));
        expect(field).toHaveFocus();
    });
});
