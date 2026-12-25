// Menus and popovers as they behave for a host, written before their roots became lazy: none of this may change.
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  Button, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent,
  DropdownMenuSubTrigger, DropdownMenuTrigger, Popover, PopoverAnchor, PopoverClose, PopoverContent, PopoverTrigger,
} from "../index";

function Menu(props: Partial<React.ComponentProps<typeof DropdownMenu>> & { onPick?: () => void }) {
  const { onPick, ...root } = props;
  const [check, setCheck] = useState(false);
  const [radio, setRadio] = useState("a");
  return (
    <DropdownMenu {...root}>
      <DropdownMenuTrigger asChild><Button>Menu</Button></DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Heading</DropdownMenuLabel>
        <DropdownMenuGroup><DropdownMenuItem onSelect={onPick}>Alpha</DropdownMenuItem><DropdownMenuItem>Beta</DropdownMenuItem></DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={check} onCheckedChange={setCheck}>Check</DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup value={radio} onValueChange={setRadio}><DropdownMenuRadioItem value="a">RadioA</DropdownMenuRadioItem><DropdownMenuRadioItem value="b">RadioB</DropdownMenuRadioItem></DropdownMenuRadioGroup>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
          <DropdownMenuPortal><DropdownMenuSubContent><DropdownMenuItem>Deep</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
const trigger = () => screen.getByRole("button", { name: "Menu", hidden: true });
const strip = (html: string) => html.replace(/(id|aria-controls|aria-labelledby)="[^"]*"/g, '$1=""');

describe("DropdownMenu as hosts use it", () => {
  it("renders the same closed markup on the server", () => {
    expect(strip(renderToString(<Menu />))).toMatchInlineSnapshot(`"<button class="btn btn-primary" type="button" id="" aria-haspopup="menu" aria-expanded="false" data-state="closed">Menu</button>"`);
    expect(strip(renderToString(<DropdownMenu><DropdownMenuTrigger disabled className="x">t</DropdownMenuTrigger></DropdownMenu>))).toMatchInlineSnapshot(`"<button type="button" id="" aria-haspopup="menu" aria-expanded="false" data-state="closed" data-disabled="" disabled="" class="x">t</button>"`);
    expect(strip(renderToString(<Menu defaultOpen />))).toMatchInlineSnapshot(`"<button class="btn btn-primary" type="button" id="" aria-haspopup="menu" aria-expanded="true" aria-controls="" data-state="open">Menu</button>"`);
  });

  it("keeps the trigger element, and its attributes follow the state", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    render(<DropdownMenu><DropdownMenuTrigger ref={ref}>Menu</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Alpha</DropdownMenuItem></DropdownMenuContent></DropdownMenu>);
    const button = trigger();
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("data-state", "closed");
    expect(button).not.toHaveAttribute("aria-controls");
    expect(button).toHaveAttribute("type", "button");
    await user.click(button);
    const menu = screen.getByRole("menu");
    expect(trigger()).toBe(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAttribute("data-state", "open");
    expect(button.getAttribute("aria-controls")).toBe(menu.id);
    expect(menu.getAttribute("aria-labelledby")).toBe(button.id);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(button));
    expect(trigger()).toBe(button);
    expect(ref.current).toBe(button);
  });

  it.each(["{Enter}", " ", "{ArrowDown}"])("opens from the keyboard with %s on the first item, arrows and typeahead move", async (key) => {
    const user = userEvent.setup();
    const pick = vi.fn();
    render(<Menu onPick={pick} />);
    await user.tab();
    expect(document.activeElement).toBe(trigger());
    await user.keyboard(key);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Alpha" })));
    await user.keyboard("{ArrowDown}");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Beta" })));
    await user.keyboard("{End}");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "More" })));
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Deep" })));
    await user.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.queryByRole("menuitem", { name: "Deep" })).toBeNull());
    await user.keyboard("{Home}");
    await user.keyboard("ch");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menuitemcheckbox", { name: "Check" })));
    await user.keyboard("{Home}{Enter}");
    expect(pick).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger()));
    // and again, once the menu has been open
    await user.keyboard(key);
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Alpha" })));
  });

  it("keeps checkbox and radio items, and the pointer opens on the content", async () => {
    const user = userEvent.setup();
    render(<Menu />);
    await user.click(trigger());
    expect(document.activeElement).toBe(screen.getByRole("menu"));
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Check" }));
    await user.click(trigger());
    expect(screen.getByRole("menuitemcheckbox", { name: "Check" })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("menuitemradio", { name: "RadioB" }));
    await user.click(trigger());
    expect(screen.getByRole("menuitemradio", { name: "RadioB" })).toHaveAttribute("aria-checked", "true");
  });

  it("is modal unless told otherwise", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<><Menu /><button>outside</button></>);
    await user.click(trigger());
    expect(document.body.style.pointerEvents).toBe("none");
    expect(screen.queryByRole("button", { name: "outside" })).toBeNull();
    unmount();
    render(<><Menu modal={false} /><button>outside</button></>);
    await user.click(trigger());
    expect(document.body.style.pointerEvents).not.toBe("none");
    await user.click(screen.getByRole("button", { name: "outside" }));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "outside" }));
    await user.click(trigger());
    await user.click(trigger());
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("tells a host about opening and closing once each, controlled or not", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    const { unmount } = render(<Menu onOpenChange={told} />);
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(told.mock.calls).toEqual([[true], [false]]);
    unmount();
    told.mockClear();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return <><button onClick={() => setOpen(true)}>from outside</button><Menu open={open} onOpenChange={(next) => { told(next); setOpen(next); }} /></>;
    }
    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: "from outside" }));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(told).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(told.mock.calls).toEqual([[false]]);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger()));
  });

  it("starts open with defaultOpen or open", () => {
    const first = render(<Menu defaultOpen />);
    expect(screen.getByRole("menu").getAttribute("aria-labelledby")).toBe(trigger().id);
    first.unmount();
    render(<Menu open />);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("does not open while disabled, and lets a handler stop it", async () => {
    const user = userEvent.setup();
    render(<>
      <DropdownMenu><DropdownMenuTrigger disabled>off</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>x</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
      <DropdownMenu><DropdownMenuTrigger asChild><button onPointerDown={(e) => e.preventDefault()} onKeyDown={(e) => e.preventDefault()}>held</button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>y</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
    </>);
    await user.click(screen.getByRole("button", { name: "off" }));
    await user.click(screen.getByRole("button", { name: "held" }));
    screen.getByRole("button", { name: "held" }).focus();
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("works with the content wrapped in a host's own component, in a portal, or before the trigger", async () => {
    const user = userEvent.setup();
    const Wrapped = () => <DropdownMenuContent><DropdownMenuItem>inside</DropdownMenuItem></DropdownMenuContent>;
    render(<>
      <DropdownMenu><DropdownMenuTrigger>one</DropdownMenuTrigger><Wrapped /></DropdownMenu>
      <DropdownMenu><DropdownMenuTrigger>two</DropdownMenuTrigger><DropdownMenuPortal><DropdownMenuContent><DropdownMenuItem>portalled</DropdownMenuItem></DropdownMenuContent></DropdownMenuPortal></DropdownMenu>
      <DropdownMenu defaultOpen modal={false}><DropdownMenuContent><DropdownMenuItem>early</DropdownMenuItem></DropdownMenuContent><DropdownMenuTrigger>three</DropdownMenuTrigger></DropdownMenu>
    </>);
    expect(screen.getByRole("menuitem", { name: "early" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "one" }));
    expect(screen.getByRole("menuitem", { name: "inside" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "two" }));
    expect(screen.getByRole("menuitem", { name: "portalled" })).toBeInTheDocument();
  });
});

describe("Popover as hosts use it", () => {
  const Pop = (props: Partial<React.ComponentProps<typeof Popover>>) => (
    <Popover {...props}>
      <PopoverTrigger asChild><Button>Pop</Button></PopoverTrigger>
      <PopoverContent><input aria-label="field" /><PopoverClose>shut</PopoverClose></PopoverContent>
    </Popover>
  );
  const pop = () => screen.getByRole("button", { name: "Pop", hidden: true });

  it("renders the same closed markup on the server", () => {
    expect(strip(renderToString(<Pop />))).toMatchInlineSnapshot(`"<button class="btn btn-primary" type="button" aria-haspopup="dialog" aria-expanded="false" data-state="closed">Pop</button>"`);
    expect(strip(renderToString(<Popover><PopoverAnchor className="a">anchor</PopoverAnchor><PopoverTrigger>t</PopoverTrigger></Popover>))).toMatchInlineSnapshot(`"<div class="a">anchor</div><button type="button" aria-haspopup="dialog" aria-expanded="false" data-state="closed">t</button>"`);
  });

  it("toggles, focuses inside, returns focus and keeps the trigger element", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    render(<Pop onOpenChange={told} />);
    const button = pop();
    expect(button).toHaveAttribute("aria-haspopup", "dialog");
    expect(button).toHaveAttribute("aria-expanded", "false");
    await user.tab();
    await user.keyboard("{Enter}");
    const dialog = screen.getByRole("dialog");
    expect(pop()).toBe(button);
    expect(button.getAttribute("aria-controls")).toBe(dialog.id);
    expect(button).toHaveAttribute("data-state", "open");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("field")));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(button));
    await user.click(button);
    await user.click(screen.getByRole("button", { name: "shut" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await user.click(button);
    await user.click(button);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(told.mock.calls).toEqual([[true], [false], [true], [false], [true], [false]]);
  });

  it("starts open, is controlled, closes from a PopoverClose beside the trigger and hangs on an anchor", async () => {
    const user = userEvent.setup();
    const first = render(<Pop defaultOpen />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    first.unmount();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverAnchor data-testid="anchor">anchor</PopoverAnchor>
          <PopoverTrigger>t</PopoverTrigger>
          <PopoverClose>beside</PopoverClose>
          <button onClick={() => setOpen(true)}>from outside</button>
          <PopoverContent>body</PopoverContent>
        </Popover>
      );
    }
    render(<Controlled />);
    const anchor = screen.getByTestId("anchor");
    await user.click(screen.getByRole("button", { name: "from outside" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("body");
    expect(screen.getByTestId("anchor")).toBe(anchor);
    await user.click(screen.getByRole("button", { name: "beside" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

// Counts, not times: what a shut overlay is made of. A Radix root brings listeners and a dozen components per row.
describe("a shut overlay costs its trigger", () => {
  const rows = (n: number) => Array.from({ length: n }, (_, i) => (
    <DropdownMenu key={i}><DropdownMenuTrigger asChild><button>row {i}</button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Rename</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
  ));
  /** React components and elements under a node, from the fiber tree. */
  function fibers(node: Element) {
    const key = Object.keys(node).find((k) => k.startsWith("__reactContainer"))!;
    let count = 0;
    const walk = (fiber: { child?: unknown; sibling?: unknown } | null | undefined) => {
      for (; fiber; fiber = fiber.sibling as typeof fiber) {
        count += 1;
        walk(fiber.child as typeof fiber);
      }
    };
    walk((node as unknown as Record<string, { stateNode: { current: Parameters<typeof walk>[0] } }>)[key].stateNode.current);
    return count;
  }

  it("adds no listener on the document or window, and a few fibers a row", () => {
    const listened: string[] = [];
    const spies = [vi.spyOn(document, "addEventListener"), vi.spyOn(window, "addEventListener")].map((spy) => spy);
    const { container, unmount } = render(<>{rows(50)}</>);
    for (const spy of spies) listened.push(...spy.mock.calls.map(([type]) => type));
    expect(listened.filter((type) => ["keydown", "pointerdown", "pointermove", "focusin", "scroll", "resize", "blur"].includes(type))).toEqual([]);
    // root, its context, trigger, slot, button, content, gate: under ten each
    expect(fibers(container) / 50).toBeLessThanOrEqual(10);
    unmount();
    spies.forEach((spy) => spy.mockRestore());
  });

  it("lets go of what focus built once a shut trigger loses it: tabbing down a list does not add up", async () => {
    const user = userEvent.setup();
    const { container } = render(<>{rows(30)}</>);
    const before = fibers(container);
    await user.tab();
    const one = fibers(container) - before;
    expect(one).toBeGreaterThan(3);
    for (let i = 1; i < 30; i += 1) await user.tab();
    expect(fibers(container) - before).toBe(one);
    act(() => (document.activeElement as HTMLElement).blur());
    expect(fibers(container)).toBe(before);
    // and it is built again, listening, when the focus comes back
    await user.tab({ shift: true });
    await user.keyboard("{Enter}");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Rename" })));
  });

  it("opens on the first item from a key that came before anything was built", async () => {
    render(<>{rows(1)}</>);
    fireEvent.keyDown(screen.getByRole("button", { name: "row 0" }), { key: "Enter" });
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Rename" })));
  });

  it("opens from a key although the trigger never had the focus, and from focus in a later row", async () => {
    render(<>{rows(2)}</>);
    fireEvent.keyDown(screen.getByRole("button", { name: "row 1" }), { key: "Enter" });
    expect(screen.getByRole("menuitem", { name: "Rename" })).toBeInTheDocument();
    expect(screen.getAllByRole("menu", { hidden: true })).toHaveLength(1);
  });
});
