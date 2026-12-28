import { StrictMode, useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Button, CalloutBlock, Sheet, Switch, ThemeToggle, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../index";
import { HoverTip } from "../primitives/hover-tip";
import { SettingsShell } from "../patterns/settings-shell";
import { Sidebar } from "../patterns/sidebar";

it("keeps an icon button and a switch at their size in a full row", () => {
  render(<><Button size="icon" aria-label="a" /><Button size="icon-lg" aria-label="b" /><Switch checked={false} onCheckedChange={() => {}} label="c" /></>);
  for (const el of [screen.getByLabelText("a"), screen.getByLabelText("b"), screen.getByRole("switch")]) expect(el.className).toMatch(/shrink-0/);
});

it("opens a tooltip on the first hover under StrictMode", async () => {
  render(<StrictMode><TooltipProvider delayDuration={20}><Tooltip><TooltipTrigger asChild><span tabIndex={0}>12:00</span></TooltipTrigger><TooltipContent>the full date</TooltipContent></Tooltip></TooltipProvider></StrictMode>);
  fireEvent.pointerMove(screen.getByText("12:00"), { pointerType: "mouse" });
  await waitFor(() => expect(screen.getAllByText("the full date").length).toBeGreaterThan(0));
});

it("lets the Escape that puts a hover tip away reach what is under it", async () => {
  const heard = vi.fn((event: KeyboardEvent) => event.defaultPrevented);
  document.addEventListener("keydown", heard);
  render(<HoverTip content="more words" delay={0}><button type="button">pill</button></HoverTip>);
  await act(async () => { screen.getByText("pill").focus(); });
  await waitFor(() => expect(screen.getAllByText("more words").length).toBeGreaterThan(0));
  fireEvent.keyDown(screen.getByText("pill"), { key: "Escape" });
  expect(screen.queryByText("more words")).toBeNull();
  expect(heard).toHaveReturnedWith(false);
  document.removeEventListener("keydown", heard);
});

it("closes a Sheet on an Escape that comes before the focus is inside, and takes the focus as it opens", async () => {
  const close = vi.fn();
  const Host = () => {
    const [open, setOpen] = useState(false);
    return <><button type="button" onClick={() => setOpen(true)}>open</button><Sheet open={open} title="Sheet" onClose={() => { close(); setOpen(false); }}>x</Sheet></>;
  };
  render(<Host />);
  screen.getByText("open").focus();
  fireEvent.click(screen.getByText("open"));
  // no frame has passed
  expect(screen.getByRole("dialog")).toHaveFocus();
  screen.getByText("open").focus();
  fireEvent.keyDown(screen.getByText("open"), { key: "Escape" });
  expect(close).toHaveBeenCalledOnce();
});

it("draws the theme button as a block, so that nothing is added under it", () => {
  render(<ThemeToggle />);
  expect(screen.getByRole("button").className.split(" ")).toContain("flex");
});

it("puts the close button of SettingsShell in the corner, and the navigation beside the content from the width asked for", () => {
  const shell = { header: "Settings", groups: [{ key: "g", items: [{ key: "a", label: "A" }] }], value: "a", onValueChange: () => {} };
  const { container } = render(<SettingsShell {...shell} onClose={() => {}} closePosition="corner" sidebarFrom="xl">x</SettingsShell>);
  const aside = container.querySelector("aside")!;
  expect(aside.className).toMatch(/xl:flex/);
  expect(aside.className).not.toMatch(/sm:flex/);
  expect(aside.querySelector("[aria-label=Close]")).toBeNull();
  expect(screen.getAllByRole("button", { name: "Close" })).toHaveLength(2);
});

it("gives a callout from the root", () => {
  render(<CalloutBlock type="note">words</CalloutBlock>);
  expect(screen.getByText("words")).toBeInTheDocument();
});

it("draws one line between groups of rows, whatever the host puts there", () => {
  const { container } = render(<Sidebar sections={[{ items: [{ label: "Home", href: "/" }] }, { title: "Work", items: [{ label: "Docs", href: "/d" }] }, { items: [{ label: "Out", href: "/o" }] }]} currentPath="/" isOpen onClose={() => {}} appName="App" logoSrc="/l.png" />);
  expect(container.querySelectorAll(".nav-section")).toHaveLength(1);
  // the first group needs none, the second has its heading's
  expect(container.querySelectorAll(".row-rule")).toHaveLength(1);
});
