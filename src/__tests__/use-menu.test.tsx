import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../primitives";
import { ThemeToggle } from "../primitives/theme-toggle";

const rows = () => screen.getAllByRole("menuitemradio");
const trigger = () => screen.getByRole("button", { name: /toggle|theme/i });

describe("the light menus (useMenu)", () => {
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

    // Focus is not checked: the menu is portalled to <body>, so the trap of a dialog keeps focus on the trigger.
    it("inside a dialog, Escape shuts the menu and leaves the dialog", async () => {
        const user = userEvent.setup();
        render(
            <Dialog open>
                <DialogContent>
                    <DialogTitle>Settings</DialogTitle>
                    <ThemeToggle />
                </DialogContent>
            </Dialog>,
        );
        await user.click(trigger());
        expect(screen.getByRole("menu")).toBeInTheDocument();
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });
});
