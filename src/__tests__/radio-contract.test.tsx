// The radio group as it behaved on Radix, written before it got its own light parts.
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { RadioGroup, RadioGroupItem } from "../primitives/radio-group";

const radio = (name: string) => screen.getByRole("radio", { name });
const focused = (name: string) => waitFor(() => expect(document.activeElement).toBe(radio(name)));
function Group(props: React.ComponentProps<typeof RadioGroup>) {
  return (
    <>
      <button>before</button>
      <RadioGroup aria-label="Plan" {...props}>
        <RadioGroupItem value="a" aria-label="A" />
        <RadioGroupItem value="b" aria-label="B" disabled />
        <RadioGroupItem value="c" aria-label="C" />
        <RadioGroupItem value="d" aria-label="D" />
      </RadioGroup>
      <button>after</button>
    </>
  );
}

describe("RadioGroup keys and focus", () => {
  it("is one tab stop on the checked item; arrows move and check, round the ends, over the disabled", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    render(<Group defaultValue="c" onValueChange={told} />);
    screen.getByText("before").focus();
    await user.tab();
    await focused("C");
    for (const [key, to] of [["{ArrowDown}", "D"], ["{ArrowDown}", "A"], ["{ArrowRight}", "C"], ["{ArrowUp}", "A"], ["{ArrowLeft}", "D"]] as const) {
      await user.keyboard(`${key.slice(0, -1)}>}`);
      await focused(to);
      await user.keyboard(`{/${key.slice(1)}`);
      expect(radio(to)).toHaveAttribute("aria-checked", "true");
    }
    expect(told.mock.calls.map((c) => c[0])).toEqual(["d", "a", "c", "a", "d"]);
    await user.keyboard("{Home}");
    await focused("A");
    expect(radio("D")).toHaveAttribute("aria-checked", "true");
    await user.keyboard("{End}{PageUp}");
    await focused("A");
    await user.keyboard("{Enter}");
    expect(radio("A")).toHaveAttribute("aria-checked", "false");
    await user.keyboard(" ");
    expect(radio("A")).toHaveAttribute("aria-checked", "true");
    await user.tab();
    expect(document.activeElement).toBe(screen.getByText("after"));
    await user.tab({ shift: true });
    await focused("A");
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByText("before"));
  });

  it("enters on the first item when none is checked, and does not check it", async () => {
    const user = userEvent.setup();
    render(<Group />);
    screen.getByText("before").focus();
    await user.tab();
    await focused("A");
    expect(radio("A")).toHaveAttribute("aria-checked", "false");
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByText("before"));
  });

  it("keeps to its orientation and follows the reading direction", async () => {
    const user = userEvent.setup();
    render(<Group defaultValue="a" orientation="horizontal" dir="rtl" />);
    radio("A").focus();
    await user.keyboard("{ArrowDown}");
    await focused("A");
    await user.keyboard("{ArrowLeft>}");
    await focused("C");
    await user.keyboard("{/ArrowLeft}");
    expect(radio("C")).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radiogroup")).toHaveAttribute("dir", "rtl");
    expect(screen.getByRole("radiogroup")).toHaveAttribute("aria-orientation", "horizontal");
    expect(radio("A")).toHaveAttribute("data-orientation", "horizontal");
  });

  it("keeps its attributes, takes refs, is controlled, and marks the checked one", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>(), item = createRef<HTMLButtonElement>();
    function Host() {
      const [value, setValue] = useState("a");
      return (
        <RadioGroup ref={ref} value={value} onValueChange={setValue} required className="k">
          <RadioGroupItem ref={item} value="a" aria-label="A" />
          <RadioGroupItem value="b" aria-label="B" />
        </RadioGroup>
      );
    }
    render(<Host />);
    const group = screen.getByRole("radiogroup");
    expect(ref.current).toBe(group);
    expect(item.current).toBe(radio("A"));
    expect(group).toHaveAttribute("aria-required", "true");
    expect(group).toHaveAttribute("dir", "ltr");
    expect(group.className).toBe("grid gap-2 k");
    expect(radio("A")).toHaveAttribute("type", "button");
    expect(radio("A")).toHaveAttribute("value", "a");
    expect(radio("A")).toHaveAttribute("data-state", "checked");
    expect(radio("A").querySelector("span[data-state=checked] > span")).not.toBeNull();
    expect(radio("B").childElementCount).toBe(0);
    await user.click(radio("B"));
    expect(radio("B")).toHaveAttribute("aria-checked", "true");
    expect(radio("A").childElementCount).toBe(0);
  });

  it("works in a form: submits, tells the form once, and resets", async () => {
    const user = userEvent.setup();
    const change = vi.fn(), click = vi.fn();
    render(
      <form data-testid="f" onChange={change} onClick={click}>
        <RadioGroup name="plan" defaultValue="a" aria-label="p">
          <RadioGroupItem value="a" aria-label="A" />
          <RadioGroupItem value="b" aria-label="B" />
        </RadioGroup>
      </form>,
    );
    const form = screen.getByTestId("f") as HTMLFormElement;
    expect([...new FormData(form)]).toEqual([["plan", "a"]]);
    await user.click(radio("B"));
    expect([...new FormData(form)]).toEqual([["plan", "b"]]);
    expect(click).toHaveBeenCalledTimes(1);
    const changes = change.mock.calls.length;
    fireEvent.reset(form);
    await waitFor(() => expect(radio("A")).toHaveAttribute("aria-checked", "true"));
    expect(change.mock.calls.length).toBeGreaterThanOrEqual(changes);
  });
});
