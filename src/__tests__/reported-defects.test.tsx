import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Navbar } from "../ai/navbar";
import { Picker } from "../primitives/picker";

const options = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta", icon: <img src="x.png" alt="Beta" /> }];

describe("Picker without a search box", () => {
  it("names the highlighted row from the list, never from the button", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Picker aria-label="Letter" searchable={false} options={options} value="a" onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: /Letter/ });
    await user.click(trigger);
    const list = screen.getByRole("listbox");
    await waitFor(() => expect(list).toHaveFocus());
    expect(trigger).not.toHaveAttribute("aria-activedescendant");
    expect(list).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: "Alpha" }).id);
    await user.keyboard("{ArrowDown}");
    expect(list).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: "Beta" }).id);
    await user.keyboard(" ");
    expect(onChange).toHaveBeenCalledWith("b");
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    await waitFor(() => expect(screen.getByRole("listbox")).toHaveFocus());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("closes on Tab and goes on from the field", async () => {
    const user = userEvent.setup();
    render(<Picker aria-label="Letter" searchable={false} options={options} value="a" onChange={() => {}} />);
    await user.click(screen.getByRole("button", { name: /Letter/ }));
    await waitFor(() => expect(screen.getByRole("listbox")).toHaveFocus());
    // jsdom's Tab starts from the pressed element; a browser moves on from wherever the handler left the focus.
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Tab" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("button", { name: /Letter/ })).toHaveFocus();
  });

  it("leaves a row's icon out of the option's name", async () => {
    render(<Picker aria-label="Letter" options={options} value="a" onChange={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: /Letter/ }));
    expect(screen.getByRole("option", { name: "Beta" })).toBeInTheDocument();
  });
});

describe("brand colour", () => {
  const css = readFileSync("styles/yunui.css", "utf8");
  it("keeps the solid action in ink under the gray brand", () => {
    expect(css).toMatch(/\[data-accent-source="brand"\]\[data-brand="gray"\][^{]*\{[^}]*--brand-solid-strong: var\(--text-primary\)/);
  });
  it("draws the navbar underline in the brand's ink, as the other marks are", () => {
    const { container } = render(<Navbar appName="App" links={[{ href: "/", label: "Home" }]} />);
    expect(container.querySelector(".yunui-navbar-line")).not.toBeNull();
    expect(css).toMatch(/\[data-accent-source="brand"\] \.yunui-navbar-line \{\s*background: var\(--brand-ink\)/);
  });
});
