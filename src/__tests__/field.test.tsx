import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox, Field, Input, NumberInput, PasswordInput, RadioGroup, RadioGroupItem, Textarea, Select, SelectTrigger, SelectValue } from "../primitives";
import { Combobox } from "../primitives/combobox";
import { CustomSelect } from "../primitives/custom-select";
import { DatePicker } from "../primitives/date-picker";
import { Switch } from "../primitives/switch";

const described = (el: HTMLElement) => (el.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join("|");

describe("Field", () => {
  it("ties label, hint and required mark to the control", () => {
    render(<Field label="Name" hint="As shown to others" required><Input /></Field>);
    const input = screen.getByLabelText(/Name/);
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(described(input)).toContain("As shown to others");
  });

  it("says one message when both the field and the input have an error", () => {
    render(<Field label="Name" hint="hint" error="Taken"><Input error="Also wrong" /></Field>);
    expect(screen.getByText("Taken")).toBeInTheDocument();
    expect(screen.queryByText("Also wrong")).toBeNull();
    expect(screen.queryByText("hint")).toBeNull();
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
  });

  it("leaves a control's own error to the control", () => {
    render(<Field label="Name"><Input error="Own" /></Field>);
    expect(screen.getAllByText("Own")).toHaveLength(1);
    expect(described(screen.getByLabelText("Name"))).toContain("Own");
  });

  it("follows a control that has its own id", () => {
    render(<Field label="Key"><PasswordInput id="api-key" /></Field>);
    expect(screen.getByLabelText("Key")).toHaveAttribute("id", "api-key");
  });

  it("counts controlled and uncontrolled text", () => {
    function Controlled() {
      const [v, setV] = React.useState("abc");
      return <Field label="A" count><Textarea value={v} maxLength={10} onChange={(e) => setV(e.target.value)} /></Field>;
    }
    render(<><Controlled /><Field label="B" count maxLength={4}><Input defaultValue="ab" /></Field></>);
    expect(screen.getByText("3/10")).toBeInTheDocument();
    expect(screen.getByText("2/4")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("A"), { target: { value: "abcdefghij" } });
    expect(screen.getByText("10/10")).toBeInTheDocument();
    fireEvent.input(screen.getByLabelText("B"), { target: { value: "abcdef" } });
    expect(screen.getByText("6/4")).toHaveClass("text-error");
    expect(screen.getByLabelText("B")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("2 characters too many")).toBeInTheDocument();
  });

  it("names every kind of control", () => {
    render(
      <>
        <Field label="Count"><NumberInput value={1} unit="ms" /></Field>
        <Field label="Model" error="Pick one"><CustomSelect options={[{ value: "a", label: "Alpha" }]} value="a" onChange={() => {}} /></Field>
        <Field label="Region"><Select value="eu"><SelectTrigger><SelectValue>Europe</SelectValue></SelectTrigger></Select></Field>
        <Field label="Route"><Combobox options={[]} value="" onChange={() => {}} /></Field>
        <Field label="Day"><DatePicker value="2026-12-01" onChange={() => {}} locale="en" /></Field>
        <Field label="Active" layout="row"><Switch checked={false} onCheckedChange={() => {}} /></Field>
        <Field label="Agree" layout="check" error="Needed"><Checkbox /></Field>
        <Field label="Plan" required><RadioGroup><RadioGroupItem value="a" aria-label="a" /></RadioGroup></Field>
        <Field label="Raw">{(control) => <input {...control} />}</Field>
      </>,
    );
    expect(screen.getByLabelText("Count")).toHaveAccessibleDescription("ms");
    // the label and then itself: browsers read a self reference as the button's own words (jsdom does not)
    const model = screen.getByRole("button", { name: /Model/ });
    expect(model.getAttribute("aria-labelledby")?.split(" ")[1]).toBe(model.id);
    expect(model).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("combobox", { name: /Region/ })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Route" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Day/ })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Active" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Agree" })).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toHaveAttribute("aria-required", "true");
    expect(screen.getByLabelText("Raw")).toBeInTheDocument();
  });

  it("toggles a checkbox from its label", () => {
    const toggle = vi.fn();
    render(<Field label="Agree" layout="check"><Checkbox onCheckedChange={toggle} /></Field>);
    fireEvent.click(screen.getByText("Agree"));
    expect(toggle).toHaveBeenCalledWith(true);
  });
});

describe("Textarea autoGrow", () => {
  it("starts at its rows and stops at maxRows", () => {
    render(<Textarea aria-label="t" autoGrow rows={3} maxRows={6} />);
    const el = screen.getByLabelText("t");
    expect(el).toHaveAttribute("rows", "3");
    expect(el.className).toContain("field-sizing:content");
  });
});

describe("Field count", () => {
  it("stays out of sight until four fifths of the limit, and stands on the label's or the message's line", () => {
    const at = (value: string, extra: object = {}) => <Field label="N" count {...extra}><Input value={value} maxLength={10} onChange={() => {}} /></Field>;
    const { rerender } = render(at("abc"));
    expect(screen.getByText("3/10")).toHaveClass("invisible");
    rerender(at("abcdefgh"));
    expect(screen.getByText("8/10")).not.toHaveClass("invisible");
    expect(screen.getByText("8/10").parentElement?.parentElement).toContainElement(screen.getByText("N"));
    rerender(at("abc", { hint: "Short" }));
    expect(screen.getByText("3/10").parentElement).toContainElement(screen.getByText("Short"));
    rerender(<Field label="N" count="always"><Input value="a" maxLength={10} onChange={() => {}} /></Field>);
    expect(screen.getByText("1/10")).not.toHaveClass("invisible");
  });
});
