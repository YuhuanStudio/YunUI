// The public Tooltip builds nothing until it is wanted. What it does once wanted is Radix's own, and written here as it
// was before the parts waited: hover delay, focus, press, Escape, control from the host, asChild and the ref.
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as Radix from "@radix-ui/react-tooltip";
import { createRef, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../index";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const pass = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const tip = () => screen.queryByRole("tooltip");
const move = (el: Element) => fireEvent.pointerMove(el, { pointerType: "mouse" });

type Props = Partial<React.ComponentProps<typeof Tooltip>> & { child?: React.ReactElement; trigger?: React.ComponentProps<typeof TooltipTrigger> };
const One = ({ child, trigger, ...root }: Props) => (
    <Tooltip {...root}>
        <TooltipTrigger asChild={!!child} {...trigger}>{child ?? "Save"}</TooltipTrigger>
        <TooltipContent>Saves it</TooltipContent>
    </Tooltip>
);

describe("a tooltip nobody has touched", () => {
    it("is its trigger's element", () => {
        const { container } = render(<One />);
        expect(container.innerHTML).toBe('<button data-state="closed">Save</button>');
        expect(tip()).toBeNull();
    });

    it("opens after the delay of its own when the pointer moves over it, and keeps the element", () => {
        const change = vi.fn();
        render(<One onOpenChange={change} />);
        const button = screen.getByRole("button");
        move(button);
        pass(200);
        expect(tip()).toBeNull();
        pass(150);
        expect(tip()).toHaveTextContent("Saves it");
        expect(screen.getByRole("button")).toBe(button);
        expect(button).toHaveAttribute("data-state", "delayed-open");
        expect(button.getAttribute("aria-describedby")).toBe(tip()!.id);
        expect(change.mock.calls).toEqual([[true]]);
    });

    it("takes the provider's delay, and opens a neighbour at once", () => {
        render(<TooltipProvider delayDuration={500}><One /><One trigger={{ id: "two" }} /></TooltipProvider>);
        const [a, b] = screen.getAllByRole("button");
        move(a);
        pass(400);
        expect(tip()).toBeNull();
        pass(150);
        expect(a).toHaveAttribute("data-state", "delayed-open");
        fireEvent.pointerLeave(a);
        fireEvent.keyDown(document.body, { key: "Escape" });
        move(b);
        pass(1);
        expect(b).toHaveAttribute("data-state", "instant-open");
    });

    it("does not open for a pointer that left again, or for touch", () => {
        render(<One />);
        const button = screen.getByRole("button");
        move(button);
        fireEvent.pointerLeave(button);
        pass(1000);
        expect(tip()).toBeNull();
        fireEvent.pointerMove(button, { pointerType: "touch" });
        pass(1000);
        expect(tip()).toBeNull();
    });

    it("opens at once with the focus, shuts with Escape and with the blur", () => {
        render(<One />);
        const button = screen.getByRole("button");
        act(() => button.focus());
        expect(button).toHaveAttribute("data-state", "instant-open");
        fireEvent.keyDown(document.activeElement!, { key: "Escape" });
        expect(tip()).toBeNull();
        act(() => button.blur());
        act(() => button.focus());
        expect(tip()).not.toBeNull();
        act(() => button.blur());
        expect(tip()).toBeNull();
    });

    it("shows nothing for the focus a press leaves", () => {
        render(<One />);
        const button = screen.getByRole("button");
        fireEvent.pointerDown(button);
        act(() => button.focus());
        fireEvent.pointerUp(button);
        fireEvent.click(button);
        pass(1000);
        expect(tip()).toBeNull();
    });

    it("lets the host's handler stop it", () => {
        render(<One trigger={{ onPointerMove: (event) => event.preventDefault(), onFocus: (event) => event.preventDefault() }} />);
        const button = screen.getByRole("button");
        move(button);
        pass(1000);
        act(() => button.focus());
        expect(tip()).toBeNull();
    });

    it("lays its handlers on an asChild trigger, after the child's, and hands both refs the element", () => {
        const calls: string[] = [];
        const own = createRef<HTMLAnchorElement>();
        const outer = createRef<HTMLButtonElement>();
        render(<One child={<a ref={own} href="#x" onFocus={() => calls.push("child")}>Save</a>} trigger={{ ref: outer, onFocus: () => calls.push("trigger") }} />);
        const link = screen.getByRole("link");
        act(() => link.focus());
        expect(calls).toEqual(["child", "trigger"]);
        expect(own.current).toBe(link);
        expect(outer.current).toBe(link);
        expect(tip()).not.toBeNull();
    });

    it("follows the host's open, from the first draw and later", () => {
        const view = render(<One open />);
        expect(tip()).not.toBeNull();
        view.rerender(<One open={false} />);
        expect(tip()).toBeNull();
        view.unmount();
        const later = render(<One open={false} />);
        expect(tip()).toBeNull();
        later.rerender(<One open />);
        expect(tip()).not.toBeNull();
        expect(screen.getByRole("button")).toHaveAttribute("aria-describedby", tip()!.id);
    });

    it("opens by default when asked to, and can be shut", () => {
        render(<One defaultOpen />);
        expect(tip()).not.toBeNull();
        fireEvent.keyDown(document.body, { key: "Escape" });
        expect(tip()).toBeNull();
    });

    it("tells a host that keeps it shut", () => {
        const change = vi.fn();
        render(<One open={false} onOpenChange={change} />);
        move(screen.getByRole("button"));
        pass(400);
        expect(change).toHaveBeenCalledWith(true);
        expect(tip()).toBeNull();
    });
});

describe("a tooltip whose content is not there to be seen", () => {
    it("still tells the host it opens when the content waits for that", () => {
        const Fetching = () => {
            const [text, setText] = useState("");
            return (
                <Tooltip onOpenChange={(open) => open && setText("Fetched")}>
                    <TooltipTrigger>Info</TooltipTrigger>
                    {text && <TooltipContent>{text}</TooltipContent>}
                </Tooltip>
            );
        };
        render(<Fetching />);
        const button = screen.getByRole("button");
        move(button);
        pass(400);
        expect(tip()).toHaveTextContent("Fetched");
        expect(screen.getByRole("button")).toBe(button);
    });

    it("works with content inside a component of the host's", () => {
        const Help = () => <TooltipContent>Help</TooltipContent>;
        render(<Tooltip><TooltipTrigger>Info</TooltipTrigger><Help /></Tooltip>);
        move(screen.getByRole("button"));
        pass(400);
        expect(tip()).toHaveTextContent("Help");
    });

    it("works with Radix's own portal and content", () => {
        render(<Tooltip><TooltipTrigger>Info</TooltipTrigger><Radix.Portal><Radix.Content>Own</Radix.Content></Radix.Portal></Tooltip>);
        move(screen.getByRole("button"));
        pass(400);
        expect(tip()).toHaveTextContent("Own");
    });


    it("works with Radix's own trigger", () => {
        render(<Tooltip><Radix.Trigger>Own</Radix.Trigger><TooltipContent>Bubble</TooltipContent></Tooltip>);
        move(screen.getByRole("button"));
        pass(400);
        expect(tip()).toHaveTextContent("Bubble");
    });
});
