// A host that writes its rows inline hands every control new elements and new handlers on each render. A control may
// stop there when nothing it draws has changed, and never at the cost of acting on what the host said before.
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
    Badge, Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, TableCell,
} from "../index";

type RowProps = { label?: string; pick?: () => void; change?: (open: boolean) => void; open?: boolean; disabled?: boolean; press?: () => void; item?: string; modal?: boolean; triggerRef?: React.Ref<HTMLButtonElement> };
function Menu({ label = "More", pick, change, open, disabled, press, item = "Rename", modal, triggerRef }: RowProps) {
    return (
        <DropdownMenu open={open} onOpenChange={change} modal={modal}>
            <DropdownMenuTrigger asChild disabled={disabled} ref={triggerRef}><Button size="sm" variant="ghost" onClick={press}>{label}</Button></DropdownMenuTrigger>
            <DropdownMenuContent><DropdownMenuItem onSelect={() => pick?.()}>{item}</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
    );
}

describe("a shut menu that has not changed", () => {
    it("opens with the newest items and handlers", async () => {
        const user = userEvent.setup();
        const first = vi.fn(), second = vi.fn();
        const view = render(<Menu pick={first} />);
        view.rerender(<Menu pick={second} item="Move" />);
        await user.click(screen.getByRole("button", { name: "More" }));
        await user.click(screen.getByRole("menuitem", { name: "Move" }));
        expect(second).toHaveBeenCalledTimes(1);
        expect(first).not.toHaveBeenCalled();
    });

    it("tells the newest onOpenChange", async () => {
        const user = userEvent.setup();
        const first = vi.fn(), second = vi.fn();
        const view = render(<Menu change={first} />);
        view.rerender(<Menu change={second} />);
        await user.click(screen.getByRole("button", { name: "More" }));
        expect(second).toHaveBeenCalledWith(true);
        expect(first).not.toHaveBeenCalled();
    });

    it("draws a new trigger label and disabled state", () => {
        const view = render(<Menu />);
        view.rerender(<Menu label="Actions" disabled />);
        expect(screen.getByRole("button")).toHaveTextContent("Actions");
        expect(screen.getByRole("button")).toBeDisabled();
        view.rerender(<Menu label="Actions" />);
        expect(screen.getByRole("button")).toBeEnabled();
    });

    it("uses the trigger's newest handler and ref", () => {
        const first = vi.fn(), second = vi.fn();
        const a = createRef<HTMLButtonElement>(), b = createRef<HTMLButtonElement>();
        const view = render(<Menu press={first} triggerRef={a} />);
        view.rerender(<Menu press={second} triggerRef={b} />);
        fireEvent.click(screen.getByRole("button"));
        expect(second).toHaveBeenCalledTimes(1);
        expect(first).not.toHaveBeenCalled();
        expect(b.current).toBe(screen.getByRole("button"));
        expect(a.current).toBeNull();
    });

    it("follows the host opening and shutting it", async () => {
        const view = render(<Menu open={false} />);
        view.rerender(<Menu open={false} />);
        view.rerender(<Menu open item="Archive" />);
        expect(await screen.findByRole("menuitem", { name: "Archive" })).toBeInTheDocument();
        view.rerender(<Menu open={false} />);
        expect(screen.queryByRole("menu")).toBeNull();
    });

    it("shows what changed while open, and again after it was shut", async () => {
        const user = userEvent.setup();
        const view = render(<Menu />);
        await user.click(screen.getByRole("button"));
        view.rerender(<Menu item="Copy" />);
        expect(screen.getByRole("menuitem", { name: "Copy" })).toBeInTheDocument();
        await user.keyboard("{Escape}");
        view.rerender(<Menu item="Paste" />);
        await user.click(screen.getByRole("button", { name: "More" }));
        expect(screen.getByRole("menuitem", { name: "Paste" })).toBeInTheDocument();
    });

    it("draws again for a child it cannot read: data changed in place, a component of the host's", () => {
        const data = { name: "one" };
        let outside = "a";
        const Own = () => <button type="button">{data.name} {outside}</button>;
        const Host = () => (
            <DropdownMenu>
                <DropdownMenuTrigger asChild><Own /></DropdownMenuTrigger>
                <DropdownMenuContent><DropdownMenuItem>x</DropdownMenuItem></DropdownMenuContent>
            </DropdownMenu>
        );
        const view = render(<Host />);
        data.name = "two";
        outside = "b";
        view.rerender(<Host />);
        expect(screen.getByRole("button")).toHaveTextContent("two b");
    });

    it("keeps a forced content up to date while shut", async () => {
        const Host = ({ item }: { item: string }) => (
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger>t</DropdownMenuTrigger>
                <DropdownMenuContent forceMount portal={false}><DropdownMenuItem>{item}</DropdownMenuItem></DropdownMenuContent>
            </DropdownMenu>
        );
        const view = render(<Host item="one" />);
        await screen.findByText("one");
        view.rerender(<Host item="two" />);
        expect(await screen.findByText("two")).toBeInTheDocument();
    });
});

describe("a cell and a badge of plain words", () => {
    it("draw new words, classes and attributes", () => {
        const table = (words: string, className: string, label?: string) => (
            <table><tbody><tr><TableCell className={className} label={label}>{words}</TableCell><td><Badge variant="success" title={label}>{words}</Badge></td></tr></tbody></table>
        );
        const view = render(table("one", "a"));
        view.rerender(table("two", "b", "Name"));
        const [cell] = view.container.querySelectorAll("td");
        expect(cell).toHaveTextContent("two");
        expect(cell).toHaveClass("b");
        expect(cell).toHaveAttribute("data-label", "Name");
        expect(view.container.querySelector("[data-variant]")).toHaveAttribute("title", "Name");
    });
});

describe("a cell's ref", () => {
    it("still reaches the td", () => {
        const ref = createRef<HTMLTableCellElement>();
        render(<table><tbody><tr><TableCell ref={ref}>x</TableCell></tr></tbody></table>);
        expect(ref.current?.tagName).toBe("TD");
    });
});
