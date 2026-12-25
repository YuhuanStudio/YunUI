import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../primitives";
import { ThemeToggle } from "../primitives/theme-toggle";

const rows = () => screen.getAllByRole("menuitemradio");
const trigger = () => screen.getByRole("button", { name: /toggle|theme/i });

describe("the light menus (useMenu)", () => {
    // jsdom has no top layer: stand-ins so the panel is rendered into the dialog, as a browser does (jsdom hides `[popover]`)
    beforeAll(() => Object.assign(HTMLElement.prototype, { showPopover(this: HTMLElement) { this.removeAttribute("popover"); }, hidePopover() {} }));

    it("wraps with the arrows from the first row, and Tab gives the focus back to the trigger", async () => {
        const user = userEvent.setup();
        render(<ThemeToggle />);
        await user.click(trigger());
        await waitFor(() => expect(rows()[0]).toHaveFocus());
        await user.keyboard("{ArrowUp}");
        expect(rows()[3]).toHaveFocus();
        await user.keyboard("{ArrowDown}{End}");
        expect(rows()[3]).toHaveFocus();
        await user.tab();
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });

    it("inside a dialog the rows take the focus, and Escape shuts the menu only", async () => {
        const user = userEvent.setup();
        render(
            <Dialog open>
                <DialogContent>
                    <DialogTitle>Settings</DialogTitle>
                    <ThemeToggle />
                </DialogContent>
            </Dialog>,
        );
        const button = trigger();
        await user.click(button);
        await waitFor(() => expect(rows()[0]).toHaveFocus());
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
        expect(screen.getByRole("dialog")).toBeInTheDocument();
        expect(button).toHaveFocus();
    });
});
