// Collapsible as it behaved on Radix, written before it got its own light parts.
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../primitives/collapsible";
import { DisclosureCard } from "../patterns/disclosure-card";

const strip = (html: string) => html.replace(/(id|aria-controls)="[^"]*"/g, '$1=""');
const Basic = (props: React.ComponentProps<typeof Collapsible>) => (
  <Collapsible {...props}><CollapsibleTrigger>head</CollapsibleTrigger><CollapsibleContent className="c">body</CollapsibleContent></Collapsible>
);

describe("Collapsible", () => {
  it("renders the same markup on the server", () => {
    expect(strip(renderToString(<Basic />))).toMatchInlineSnapshot(`"<div data-state="closed"><button type="button" aria-expanded="false" data-state="closed">head</button><div data-state="closed" id="" hidden="" class="overflow-hidden c"></div></div>"`);
    expect(strip(renderToString(<Basic defaultOpen className="x" />))).toMatchInlineSnapshot(`"<div data-state="open" class="x"><button type="button" aria-controls="" aria-expanded="true" data-state="open">head</button><div data-state="open" id="" class="overflow-hidden c">body</div></div>"`);
    expect(strip(renderToString(<Basic disabled />))).toMatchInlineSnapshot(`"<div data-state="closed" data-disabled=""><button type="button" aria-expanded="false" data-state="closed" data-disabled="" disabled="">head</button><div data-state="closed" data-disabled="" id="" hidden="" class="overflow-hidden c"></div></div>"`);
    expect(strip(renderToString(<DisclosureCard title="T" summary="S">b</DisclosureCard>))).toMatchInlineSnapshot(`"<div data-state="closed" data-yunui="disclosure-card" class="rounded-2xl border border-border bg-card p-1.5"><button type="button" class="group/disclosure flex min-h-7 w-full min-w-0 items-center gap-2 rounded-xl px-2 text-left text-ui transition-colors duration-(--dur-fast) hover:bg-hover disabled:pointer-events-none focus-ring-inset cursor-pointer" aria-expanded="false" data-state="closed"><span title="T" class="max-w-[70%] shrink-0 truncate font-medium text-foreground">T</span><span data-slot="summary" class="min-w-0 flex-1 truncate leading-snug text-muted-foreground">S</span><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></button><div data-state="closed" id="" hidden="" class="overflow-hidden motion-reduce:animate-none"></div></div>"`);
  });

  it("opens and shuts from the pointer and the keys, with the same attributes", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    const ref = createRef<HTMLDivElement>();
    render(<Collapsible ref={ref} onOpenChange={told}><CollapsibleTrigger>head</CollapsibleTrigger><CollapsibleContent>body</CollapsibleContent></Collapsible>);
    const button = screen.getByRole("button");
    const root = ref.current!;
    const content = () => root.lastElementChild as HTMLElement;
    expect(root).toHaveAttribute("data-state", "closed");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).not.toHaveAttribute("aria-controls");
    expect(content()).toHaveAttribute("hidden");
    expect(content()).toBeEmptyDOMElement();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAttribute("data-state", "open");
    expect(button.getAttribute("aria-controls")).toBe(content().id);
    expect(content()).not.toHaveAttribute("hidden");
    expect(content()).toHaveTextContent("body");
    expect(content().className).toContain("data-[state=open]:animate-fd-collapsible-down");
    expect(content().style.getPropertyValue("--radix-collapsible-content-height")).toBe("");
    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(content()).toHaveAttribute("hidden");
    expect(content()).toBeEmptyDOMElement();
    expect(told.mock.calls).toEqual([[true], [false]]);
    expect(screen.getByRole("button")).toBe(button);
  });

  it("is controlled, disabled, force mounted, and takes a host's own elements", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    function Host() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>outside</button>
          <Collapsible open={open} onOpenChange={(next) => { told(next); setOpen(next); }}>
            <CollapsibleTrigger asChild><a role="button" tabIndex={0}>own</a></CollapsibleTrigger>
            <CollapsibleContent forceMount asChild><section data-testid="s">kept</section></CollapsibleContent>
          </Collapsible>
          <Basic disabled onOpenChange={told} />
        </>
      );
    }
    render(<Host />);
    expect(screen.getByTestId("s").tagName).toBe("SECTION");
    await user.click(screen.getByText("outside"));
    expect(screen.getByText("own")).toHaveAttribute("aria-expanded", "true");
    expect(told).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("own"));
    expect(told.mock.calls).toEqual([[false]]);
    await user.click(screen.getByText("head"));
    expect(screen.getByText("head")).toHaveAttribute("data-disabled", "");
    expect(screen.getByText("head")).toBeDisabled();
    expect(told).toHaveBeenCalledTimes(1);
  });

  it("shows a force mounted body whether open or not, as Radix does: the host's classes say how it shuts", () => {
    render(<Collapsible><CollapsibleTrigger>t</CollapsibleTrigger><CollapsibleContent forceMount>kept</CollapsibleContent></Collapsible>);
    expect(screen.getByText("kept")).not.toHaveAttribute("hidden");
    expect(screen.getByText("kept")).toHaveAttribute("data-state", "closed");
  });

  it("toggles a DisclosureCard and shows the summary only shut", async () => {
    const user = userEvent.setup();
    render(<DisclosureCard title="Title" summary="one line">inside</DisclosureCard>);
    expect(screen.getByText("one line")).toBeInTheDocument();
    await user.click(screen.getByRole("button"));
    expect(screen.queryByText("one line")).toBeNull();
    expect(screen.getByText("inside")).toBeVisible();
    await user.click(screen.getByRole("button"));
    expect(screen.queryByText("inside")).toBeNull();
  });
});
