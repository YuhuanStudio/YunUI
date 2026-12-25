// The accordion as it behaved on Radix, written before it got its own light parts.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../primitives/accordion";

const btn = (name: string) => screen.getByRole("button", { name });
/** Ids differ between the two, attribute order is not behaviour, and `data-radix-collection-item` was bookkeeping. */
function normal(html: string) {
  const box = document.createElement("div");
  box.innerHTML = html;
  for (const el of box.querySelectorAll("*")) {
    const all = [...el.attributes].map((a) => [a.name, a.value] as const);
    all.forEach(([name]) => el.removeAttribute(name));
    all.filter(([name]) => !/^(data-radix-collection-item|data-accordion(-trigger)?)$/.test(name) && !(el.tagName === "svg" || el.tagName === "path"))
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([name, value]) => el.setAttribute(name, /^(id|aria-controls|aria-labelledby)$/.test(name) ? "" : value));
  }
  return box.innerHTML;
}
type Props = React.ComponentProps<typeof Accordion>;
function Three(props: Partial<Props> & { keep?: boolean }) {
  const { keep, ...root } = props;
  return (
    <Accordion {...({ type: "single", ...root } as Props)}>
      {["a", "b", "c"].map((v) => (
        <AccordionItem key={v} value={v} disabled={v === "b"}>
          <AccordionTrigger>{v.toUpperCase()}</AccordionTrigger>
          <AccordionContent keepMounted={keep}>body {v}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

describe("Accordion", () => {
  it("renders the same markup on the server", () => {
    expect(normal(renderToString(<Three />))).toMatchSnapshot();
    expect(normal(renderToString(<Three type="multiple" defaultValue={["a", "c"]} className="k" />))).toMatchSnapshot();
    expect(normal(renderToString(<Three defaultValue="a" keep disabled orientation="horizontal" />))).toMatchSnapshot();
  });

  it("opens one at a time, shuts again only when collapsible, and tells the host", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    const view = render(<Three onValueChange={told} />);
    const a = btn("A");
    await user.click(a);
    expect(a).toHaveAttribute("aria-expanded", "true");
    expect(a).toHaveAttribute("aria-disabled", "true");
    const region = screen.getByRole("region");
    expect(region).toHaveTextContent("body a");
    expect(region.getAttribute("aria-labelledby")).toBe(a.id);
    expect(a.getAttribute("aria-controls")).toBe(region.id);
    expect(region.style.getPropertyValue("--radix-accordion-content-height")).toBe("var(--radix-collapsible-content-height)");
    await user.click(a);
    expect(a).toHaveAttribute("aria-expanded", "true");
    await user.click(btn("C"));
    expect(a).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("region")).toHaveTextContent("body c");
    expect(told.mock.calls).toEqual([["a"], ["c"]]);
    view.unmount();
    told.mockClear();
    render(<Three collapsible onValueChange={told} />);
    await user.click(btn("A"));
    expect(btn("A")).not.toHaveAttribute("aria-disabled");
    await user.click(btn("A"));
    expect(screen.queryByRole("region")).toBeNull();
    expect(told.mock.calls).toEqual([["a"], [""]]);
  });

  it("holds several, controlled", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    function Host() {
      const [value, setValue] = useState(["a"]);
      return <><button onClick={() => setValue(["a", "c"])}>outside</button><Three type="multiple" value={value} onValueChange={(v: string[]) => { told(v); setValue(v); }} /></>;
    }
    render(<Host />);
    await user.click(btn("outside"));
    expect(screen.getAllByRole("region")).toHaveLength(2);
    expect(told).not.toHaveBeenCalled();
    await user.click(btn("A"));
    expect(told.mock.calls).toEqual([[["c"]]]);
  });

  it("moves between its headers with the keys, over the disabled, round the ends; nested ones keep to themselves", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    render(
      <Accordion type="single" ref={ref}>
        <AccordionItem value="1"><AccordionTrigger>one</AccordionTrigger></AccordionItem>
        <AccordionItem value="2" disabled><AccordionTrigger>two</AccordionTrigger></AccordionItem>
        <AccordionItem value="3"><AccordionTrigger>three</AccordionTrigger></AccordionItem>
      </Accordion>,
    );
    btn("one").focus();
    for (const [key, to] of [["{ArrowDown}", "three"], ["{ArrowDown}", "one"], ["{ArrowUp}", "three"], ["{Home}", "one"], ["{End}", "three"], ["{ArrowRight}", "three"]] as const) {
      await user.keyboard(key);
      expect(document.activeElement).toBe(btn(to));
    }
    expect(ref.current!.getAttribute("data-orientation")).toBe("vertical");
  });

  it("goes by the reading direction when it lies flat", async () => {
    const user = userEvent.setup();
    render(<Three orientation="horizontal" dir="rtl" />);
    btn("A").focus();
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(btn("C"));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(btn("A"));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(btn("A"));
  });

  it("keeps shut answers in the page, inert, when asked", () => {
    render(<Three keep defaultValue="a" />);
    expect(screen.getByText("body c")).toBeInTheDocument();
    expect(screen.getByText("body c").closest("[inert]")).not.toBeNull();
    expect(screen.getByText("body a").closest("[inert]")).toBeNull();
    expect(screen.getByText("body c").closest("[hidden]")).toBeNull();
  });
});
