import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountMenu } from "../ai/account-menu";
import { LanguageSwitcher } from "../ai/language-switcher";

function mockGeometry(
  anchor: HTMLElement,
  { left, top, width, height = 40, panelWidth, panelHeight = 180, viewportWidth, viewportHeight }:
    { left: number; top: number; width: number; height?: number; panelWidth: number; panelHeight?: number; viewportWidth: number; viewportHeight: number },
) {
  anchor.getBoundingClientRect = () => ({
    x: left, y: top, top, right: left + width, bottom: top + height, left,
    width, height, toJSON: () => ({}),
  });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(panelWidth);
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(panelHeight);
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(viewportWidth);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(viewportHeight);
}

afterEach(() => vi.restoreAllMocks());

describe("viewport positioning for AI menus", () => {
  it("hangs a right-anchored AccountMenu on the trigger's right edge and flips it above when there is no room below", async () => {
    const user = userEvent.setup();
    const { container } = render(<AccountMenu user={{ name: "Ada" }} signInHref="/sign-in" items={[{ key: "settings", label: "Settings" }]} />);
    await user.click(screen.getByRole("button", { name: "Ada" }));
    const anchor = container.querySelector(".relative") as HTMLElement;
    const menu = screen.getByRole("menu");
    mockGeometry(anchor, { left: 360, top: 200, width: 40, panelWidth: 224, viewportWidth: 400, viewportHeight: 320 });
    fireEvent(window, new Event("resize"));

    await waitFor(() => expect(menu.dataset.placement).toBe("top"));
    expect(menu.style.position).toBe("fixed");
    expect(menu.style.left).toBe(`${400 - 8 - 224}px`);
    expect(menu.style.bottom).toBe(`${320 - 200 + 8}px`);
    expect(container.contains(menu)).toBe(false);
  });

  it("aligns a LanguageSwitcher panel to its end or start edge and keeps it inside the viewport", async () => {
    const user = userEvent.setup();
    const props = { locales: [{ value: "en", label: "English" }, { value: "zh", label: "中文" }], currentLocale: "en", onChange: () => {} };
    const { container, rerender } = render(<LanguageSwitcher {...props} />);
    await user.click(screen.getByRole("button", { name: "Language: English" }));
    let panel = screen.getByRole("group", { name: "Language" });
    mockGeometry(container.querySelector(".relative") as HTMLElement, { left: 360, top: 80, width: 40, panelWidth: 160, viewportWidth: 400, viewportHeight: 600 });
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(panel.style.left).toBe(`${400 - 8 - 160}px`));
    expect(panel.dataset.placement).toBe("bottom");

    await user.keyboard("{Escape}");
    rerender(<LanguageSwitcher align="left" {...props} />);
    await user.click(screen.getByRole("button", { name: "Language: English" }));
    panel = screen.getByRole("group", { name: "Language" });
    (container.querySelector(".relative") as HTMLElement).getBoundingClientRect = () => ({
      x: -16, y: 80, top: 80, right: 24, bottom: 120, left: -16, width: 40, height: 40, toJSON: () => ({}),
    });
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(panel.style.left).toBe("8px"));
  });
});
