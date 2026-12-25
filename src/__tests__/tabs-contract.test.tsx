// The public Tabs parts as they behaved on Radix, written before they got their own light parts.
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../primitives/tabs";

function normal(html: string) {
  const box = document.createElement("div");
  box.innerHTML = html;
  for (const el of box.querySelectorAll("*")) {
    const all = [...el.attributes].map((a) => [a.name, a.value] as const);
    all.forEach(([name]) => el.removeAttribute(name));
    all.filter(([name]) => !/^(data-radix-collection-item|tabindex|style|data-tabs(-list)?)$/.test(name))
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([name, value]) => el.setAttribute(name, /^(id|aria-controls|aria-labelledby)$/.test(name) ? "" : value));
  }
  return box.innerHTML;
}
function Three(props: React.ComponentProps<typeof Tabs> & { keep?: boolean; indicator?: boolean }) {
  const { keep, indicator, ...root } = props;
  return (
    <>
      <button>before</button>
      <Tabs {...root}>
        <TabsList indicator={indicator} aria-label="views">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" disabled>B</TabsTrigger>
          <TabsTrigger value="c">C</TabsTrigger>
          <TabsTrigger value="d">D</TabsTrigger>
        </TabsList>
        {["a", "b", "c", "d"].map((v) => <TabsContent key={v} value={v} forceMount={keep || undefined}>panel {v}</TabsContent>)}
      </Tabs>
      <button>after</button>
    </>
  );
}
const tab = (name: string) => screen.getByRole("tab", { name });
const focused = (name: string) => waitFor(() => expect(document.activeElement).toBe(tab(name)));

describe("Tabs", () => {
  it("renders the same markup on the server", () => {
    expect(normal(renderToString(<Three defaultValue="c" />))).toMatchSnapshot();
    expect(normal(renderToString(<Three value="a" orientation="vertical" dir="rtl" keep indicator className="k" />))).toMatchSnapshot();
  });

  it("is one tab stop on the chosen tab, then the panel; arrows choose as they go, round the ends, over the disabled", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    render(<Three defaultValue="c" onValueChange={told} />);
    screen.getByText("before").focus();
    await user.tab();
    await focused("C");
    for (const [key, to] of [["{ArrowRight}", "D"], ["{ArrowRight}", "A"], ["{ArrowRight}", "C"], ["{ArrowLeft}", "A"], ["{ArrowLeft}", "D"], ["{Home}", "A"], ["{End}", "D"], ["{PageUp}", "A"], ["{PageDown}", "D"]] as const) {
      await user.keyboard(key);
      await focused(to);
      expect(tab(to)).toHaveAttribute("aria-selected", "true");
    }
    await user.keyboard("{ArrowUp}{ArrowDown}");
    expect(tab("D")).toHaveAttribute("aria-selected", "true");
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("tabpanel"));
    await user.tab({ shift: true });
    await focused("D");
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByText("before"));
  });

  it("chooses only on Enter or Space when activation is manual", async () => {
    const user = userEvent.setup();
    render(<Three defaultValue="a" activationMode="manual" />);
    tab("A").focus();
    await user.keyboard("{ArrowRight}");
    await focused("C");
    expect(tab("A")).toHaveAttribute("aria-selected", "true");
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByText("before"));
    await user.tab();
    await focused("A");
    await user.keyboard("{ArrowRight}{Enter}");
    expect(tab("C")).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowRight} ");
    expect(tab("D")).toHaveAttribute("aria-selected", "true");
  });

  it("ties each tab to its panel, shows only the chosen one, and is controlled", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    const list = createRef<HTMLDivElement>();
    function Host() {
      const [value, setValue] = useState("a");
      return (
        <>
          <button onClick={() => setValue("d")}>outside</button>
          <Tabs value={value} onValueChange={(v) => { told(v); setValue(v); }}>
            <TabsList ref={list}><TabsTrigger value="a">A</TabsTrigger><TabsTrigger value="d">D</TabsTrigger></TabsList>
            <TabsContent value="a">panel a</TabsContent><TabsContent value="d">panel d</TabsContent>
          </Tabs>
        </>
      );
    }
    render(<Host />);
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent("panel a");
    expect(panel.getAttribute("aria-labelledby")).toBe(tab("A").id);
    expect(tab("A").getAttribute("aria-controls")).toBe(panel.id);
    expect(panel).toHaveAttribute("tabindex", "0");
    expect(list.current).toBe(screen.getByRole("tablist"));
    await user.click(screen.getByText("outside"));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("panel d");
    expect(screen.queryByText("panel a")).toBeNull();
    expect(told).not.toHaveBeenCalled();
    fireEvent.mouseDown(tab("A"), { button: 2 });
    expect(told).not.toHaveBeenCalled();
    await user.click(tab("A"));
    expect(told.mock.calls).toEqual([["a"]]);
  });

  it("follows the reading direction and its orientation, and takes a host's own element", async () => {
    const user = userEvent.setup();
    const view = render(<Three defaultValue="a" dir="rtl" />);
    tab("A").focus();
    await user.keyboard("{ArrowLeft}");
    await focused("C");
    view.unmount();
    render(
      <Tabs defaultValue="a" orientation="vertical">
        <TabsList><TabsTrigger value="a" asChild><a href="#a">A</a></TabsTrigger><TabsTrigger value="d">D</TabsTrigger></TabsList>
      </Tabs>,
    );
    expect(tab("A").tagName).toBe("A");
    tab("A").focus();
    await user.keyboard("{ArrowRight}");
    await focused("A");
    await user.keyboard("{ArrowDown}");
    await focused("D");
  });
});
