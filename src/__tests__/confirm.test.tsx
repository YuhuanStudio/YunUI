import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { confirm, ConfirmHost } from "../primitives/confirm";
import { Dialog, DialogContent, DialogTitle } from "../primitives/dialog";

afterEach(() => vi.restoreAllMocks());
const ask = (question: Parameters<typeof confirm>[0]) => {
    let answered: boolean | undefined;
    act(() => {
        void confirm(question).then((value) => (answered = value));
    });
    return () => answered;
};
const press = async (name: string) => userEvent.setup().click(await screen.findByRole("button", { name }));
const settle = () => act(() => new Promise((done) => setTimeout(done, 250)));

describe("confirm", () => {
    it("asks a string as the question and answers true or false", async () => {
        render(<ConfirmHost />);
        const first = ask("Delete the key?");
        screen.getByText("Delete the key?");
        screen.getByRole("dialog", { name: "Are you sure?" });
        await press("Confirm");
        expect(first()).toBe(true);
        expect(screen.queryByRole("dialog")).toBeNull();
        const second = ask({ title: "Revoke?", confirmText: "Revoke", cancelText: "Keep" });
        await press("Keep");
        await settle();
        expect(second()).toBe(false);
    });

    it("asks one at a time, in order, and answers false on Escape", async () => {
        render(<ConfirmHost />);
        const first = ask("One?");
        const second = ask("Two?");
        expect(screen.queryByText("Two?")).toBeNull();
        await userEvent.setup().keyboard("{Escape}");
        await settle();
        expect(first()).toBe(false);
        screen.getByText("Two?");
        await press("Confirm");
        expect(second()).toBe(true);
    });

    it("gives the focus back to what opened it", async () => {
        render(
            <>
                <button type="button">Opener</button>
                <ConfirmHost />
            </>,
        );
        const opener = screen.getByRole("button", { name: "Opener" });
        opener.focus();
        ask("One?");
        ask("Two?");
        await press("Cancel");
        await settle();
        await press("Cancel");
        await settle();
        expect(opener).toHaveFocus();
    });

    it("stays busy while the action runs and keeps the dialog when it fails", async () => {
        render(<ConfirmHost />);
        let fail!: (error: Error) => void;
        const action = vi.fn().mockImplementationOnce(() => new Promise((_, reject) => (fail = reject))).mockResolvedValue(undefined);
        const answered = ask({ title: "Delete?", action });
        await press("Confirm");
        expect(screen.getByRole("button", { name: "Processing…" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
        await userEvent.setup().keyboard("{Escape}");
        await settle();
        expect(answered()).toBeUndefined();
        await act(async () => fail(new Error("Still in use.")));
        expect(screen.getByRole("alert")).toHaveTextContent("Still in use.");
        await press("Confirm");
        expect(action).toHaveBeenCalledTimes(2);
        expect(answered()).toBe(true);
    });

    it("draws once with two hosts, and leaves a dialog under it open", async () => {
        const onOpenChange = vi.fn();
        render(
            <>
                <Dialog open onOpenChange={onOpenChange}>
                    <DialogContent aria-describedby={undefined}>
                        <DialogTitle>Settings</DialogTitle>
                    </DialogContent>
                </Dialog>
                <ConfirmHost />
                <ConfirmHost />
            </>,
        );
        ask("Sure?");
        expect(screen.getAllByText("Sure?")).toHaveLength(1);
        // jsdom has no stylesheet to give the dialog its pointer events back, so the events are sent by hand
        await settle();
        const cancel = screen.getByRole("button", { name: "Cancel" });
        expect(cancel).toHaveFocus();
        fireEvent.pointerDown(cancel);
        fireEvent.pointerUp(cancel);
        fireEvent.click(cancel);
        await settle();
        expect(screen.queryByText("Sure?")).toBeNull();
        expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("uses the browser's own without a host", async () => {
        vi.spyOn(console, "warn").mockImplementation(() => {});
        const native = vi.spyOn(window, "confirm").mockReturnValue(true);
        await expect(confirm("Really?")).resolves.toBe(true);
        expect(native).toHaveBeenCalledWith("Really?");
    });

    it("answers false to what is waiting when the host goes", async () => {
        const { unmount } = render(<ConfirmHost />);
        const answered = ask("Gone?");
        await act(async () => unmount());
        expect(answered()).toBe(false);
    });
});
