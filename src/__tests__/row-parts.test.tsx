// What one row of a long list is made of. A library control that nobody has touched should cost little more than its
// element: these counts go up when a wrapper, a second element or a component is added to every row.
import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, type ReactElement } from "react";
import { Slot } from "@radix-ui/react-slot";
import { describe, expect, it, vi } from "vitest";
import { Badge, Button, Checkbox, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../index";

/** The components React keeps for what was rendered (function, forwardRef and memo), by their fibers. */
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

const shutMenu = () => (
    <DropdownMenu>
        <DropdownMenuTrigger asChild><Button>More</Button></DropdownMenuTrigger>
        <DropdownMenuContent><DropdownMenuItem>Rename</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>
);

describe("the parts of a row", () => {
    it("builds a shut menu from its own parts and the button: no slot between them", () => {
        const { container } = render(shutMenu());
        // DropdownMenu, DropdownMenuTrigger, Button, DropdownMenuContent
        expect(components(container)).toBe(4);
    });

    it("draws a status badge as two elements", () => {
        const { container } = render(<Badge variant="success">Active</Badge>);
        expect(container.querySelectorAll("*")).toHaveLength(2);
    });

    it("keeps a tick that stays ticked", () => {
        const view = render(<Checkbox aria-label="a" checked onCheckedChange={() => {}} />);
        const tick = view.container.querySelector("svg")!;
        view.rerender(<Checkbox aria-label="b" checked onCheckedChange={() => {}} />);
        expect(view.container.querySelector("svg")).toBe(tick);
    });

    it("lays its props on an asChild trigger as Slot does", () => {
        const calls: string[] = [];
        const childRef = createRef<HTMLButtonElement>();
        const ref = createRef<HTMLButtonElement>();
        const child = (
            <button ref={childRef} className="mine" style={{ color: "red" }} data-x="1" aria-haspopup="dialog"
                onPointerDown={() => calls.push("child down")} onClick={() => calls.push("child click")}>t</button>
        ) as ReactElement;
        const view = render(<DropdownMenu><DropdownMenuTrigger asChild ref={ref} className="ours" style={{ top: 1 }} onClick={() => calls.push("click")}>{child}</DropdownMenuTrigger></DropdownMenu>);
        const button = screen.getByRole("button");
        const reference = render(<Slot className="ours" style={{ top: 1 }} onClick={() => {}} aria-haspopup="menu">{child}</Slot>).container.firstElementChild!;
        expect(button.className).toBe(reference.className);
        expect(button.getAttribute("style")).toBe(reference.getAttribute("style"));
        // the child's own attribute wins, as with Slot
        expect(button.getAttribute("aria-haspopup")).toBe(reference.getAttribute("aria-haspopup"));
        expect(button).toHaveAttribute("data-x", "1");
        fireEvent.click(button);
        expect(calls).toEqual(["child click", "click"]);
        expect(ref.current).toBe(button);
        view.unmount();
        expect(ref.current).toBeNull();
    });

    it("lets the child's handler stop the menu from opening", () => {
        const open = vi.fn();
        render(<DropdownMenu onOpenChange={open}><DropdownMenuTrigger asChild><Button onKeyDown={(e) => e.preventDefault()}>t</Button></DropdownMenuTrigger></DropdownMenu>);
        fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
        expect(open).not.toHaveBeenCalled();
    });
});
