import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { YunUIProvider } from "../adapters/context";
import { Combobox } from "../primitives/combobox";

it("names what would be created with a translator that fills every placeholder", () => {
  const useT = () => (key: string, vars?: Record<string, unknown>) => (key === "creatableText" ? "Create “{value}”".replace("{value}", String(vars?.value ?? "")) : key);
  render(
    <YunUIProvider adapters={{ useT }}>
      <Combobox options={[]} value="" onChange={() => {}} />
    </YunUIProvider>,
  );
  const input = screen.getByRole("combobox");
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: "bun" } });
  expect(screen.getByRole("option", { name: "Create “bun”" })).toBeInTheDocument();
});
