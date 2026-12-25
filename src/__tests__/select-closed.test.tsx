// A shut select as hosts see it, written before shut, unfocused selects stopped drawing the options nobody can reach.
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "../primitives/select";

beforeAll(() => {
  HTMLElement.prototype.hasPointerCapture ??= () => false;
  HTMLElement.prototype.releasePointerCapture ??= () => {};
});

const items = (
  <>
    <SelectGroup><SelectLabel>Fruit</SelectLabel><SelectItem value="apple">Apple</SelectItem><SelectItem value="banana">Banana</SelectItem></SelectGroup>
    <SelectSeparator />
    {["cherry", "damson"].map((v) => <SelectItem key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</SelectItem>)}
  </>
);
const Wrapped = ({ value }: { value: string }) => <SelectItem value={value}>{value}</SelectItem>;
function Basic(props: React.ComponentProps<typeof Select> & { content?: React.ReactNode }) {
  const { content = items, ...root } = props;
  return <Select {...root}><SelectTrigger aria-label="Pick"><SelectValue placeholder="none" /></SelectTrigger><SelectContent>{content}</SelectContent></Select>;
}
const trigger = () => screen.getByRole("combobox", { hidden: true });

describe("Select, shut", () => {
  it("shows the chosen option's words, controlled or not, and follows a change from outside", async () => {
    function Host() {
      const [value, setValue] = useState("banana");
      return <><Basic value={value} onValueChange={setValue} /><button onClick={() => setValue("damson")}>set</button></>;
    }
    render(<Host />);
    await waitFor(() => expect(trigger()).toHaveTextContent("Banana"));
    await userEvent.setup().click(screen.getByText("set"));
    await waitFor(() => expect(trigger()).toHaveTextContent("Damson"));
    expect(trigger()).not.toHaveTextContent("Banana");
  });

  it("shows the placeholder with no value, and the default one when uncontrolled", async () => {
    const view = render(<Basic />);
    expect(trigger()).toHaveTextContent("none");
    view.unmount();
    render(<Basic defaultValue="cherry" />);
    await waitFor(() => expect(trigger()).toHaveTextContent("Cherry"));
  });

  it("chooses by typing on the focused trigger, and from the open list, and stays right after", async () => {
    const user = userEvent.setup();
    const told = vi.fn();
    render(<Basic defaultValue="apple" onValueChange={told} />);
    await user.tab();
    await user.keyboard("c");
    expect(told).toHaveBeenLastCalledWith("cherry");
    expect(trigger()).toHaveTextContent("Cherry");
    await user.keyboard("{Enter}");
    expect(screen.getAllByRole("option")).toHaveLength(4);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(told).toHaveBeenLastCalledWith("damson");
    await waitFor(() => expect(trigger()).toHaveTextContent("Damson"));
    expect(document.activeElement).toBe(trigger());
    await user.tab();
    expect(trigger()).toHaveTextContent("Damson");
  });

  it("submits with its form, with every option in the native select", async () => {
    render(<form data-testid="f"><Basic name="fruit" defaultValue="banana" /></form>);
    const form = screen.getByTestId("f") as HTMLFormElement;
    await waitFor(() => expect(new FormData(form).get("fruit")).toBe("banana"));
    await waitFor(() => expect(form.querySelectorAll("select option:not([value=''])")).toHaveLength(4));
  });

  it("copes with options a host wraps in its own component", async () => {
    render(<Basic value="y" content={[<Wrapped key="x" value="x" />, <Wrapped key="y" value="y" />]} />);
    await waitFor(() => expect(trigger()).toHaveTextContent("y"));
    fireEvent.focus(trigger());
    expect(trigger()).toHaveTextContent("y");
  });
});
