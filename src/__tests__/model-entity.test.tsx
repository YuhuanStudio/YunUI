import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ModelEntity } from "../ai/model-entity";
import { YunUIProvider } from "../adapters";

const renderP = (ui: React.ReactNode) => render(<YunUIProvider adapters={{ useT: () => (k: string) => k }}>{ui}</YunUIProvider>);

describe("ModelEntity", () => {
  it("renders the name as the title and the id as a copy badge, never the other way round", () => {
    renderP(<ModelEntity name="Claude Opus" id="claude-opus-4-8" icon={<img alt="" src="x.png" />} />);
    expect(screen.getByText("Claude Opus")).toBeInTheDocument();
    const badge = screen.getByRole("button", { name: "clickToCopy" });
    expect(badge).toHaveTextContent("claude-opus-4-8");
  });
  it("copies the id on click", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    renderP(<ModelEntity name="M" id="m-1" />);
    fireEvent.click(screen.getByRole("button", { name: "clickToCopy" }));
    await Promise.resolve();
    expect(writeText).toHaveBeenCalledWith("m-1");
  });
  it("never leaves the icon slot empty", () => {
    const { container, rerender } = render(<ModelEntity name="M" />);
    const slot = () => container.querySelector('[data-yunui="model-entity-icon"]')!;
    expect(slot()).toHaveAttribute("data-fallback");
    expect(slot().querySelector("svg")).not.toBeNull();
    rerender(<ModelEntity name="M" fallbackIcon={<i data-testid="fb" />} />);
    expect(screen.getByTestId("fb")).toBeInTheDocument();
    rerender(<ModelEntity name="M" icon={<i data-testid="real" />} fallbackIcon={<i data-testid="fb" />} />);
    expect(screen.getByTestId("real")).toBeInTheDocument();
    expect(screen.queryByTestId("fb")).toBeNull();
    expect(slot()).not.toHaveAttribute("data-fallback");
  });
  it("keeps a fixed icon box per size", () => {
    const sizes = { row: "size-7", card: "size-10", header: "size-[52px]" } as const;
    for (const [size, cls] of Object.entries(sizes)) {
      const { container, unmount } = render(<ModelEntity name="M" size={size as keyof typeof sizes} />);
      expect(container.querySelector('[data-yunui="model-entity-icon"]')!.className).toContain(cls);
      unmount();
    }
  });
  it("renders the name element and header-only eyebrow", () => {
    const { rerender } = render(<ModelEntity name="Qwen" as="h1" size="header" eyebrow="Alibaba" />);
    expect(screen.getByRole("heading", { level: 1, name: "Qwen" })).toBeInTheDocument();
    expect(screen.getByText("Alibaba")).toBeInTheDocument();
    rerender(<ModelEntity name="Qwen" as="h2" size="row" eyebrow="Alibaba" />);
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    expect(screen.queryByText("Alibaba")).toBeNull();
  });
  it("the header name uses the entity hero scale, not the density-shrunk heading-lg", () => {
    render(<ModelEntity name="Gemma" as="h1" size="header" />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.className).toContain("heading-entity");
    expect(h1.className).not.toContain("heading-lg");
  });
  it("truncates by default for row and card but not header", () => {
    const cls = (size: "row" | "card" | "header", truncate?: boolean) => {
      const { container, unmount } = render(<ModelEntity name="Name" size={size} truncate={truncate} />);
      const c = container.querySelector("div.m-0, .m-0")!.className;
      unmount();
      return c;
    };
    expect(cls("row")).toContain("truncate");
    expect(cls("card")).toContain("truncate");
    expect(cls("header")).not.toContain("truncate");
    expect(cls("header", true)).toContain("truncate");
    expect(cls("row", false)).not.toContain("truncate");
  });
  it("renders badges and meta", () => {
    render(<ModelEntity name="M" badges={<b>cap</b>} meta={<span>200K</span>} />);
    expect(screen.getByText("cap")).toBeInTheDocument();
    expect(screen.getByText("200K")).toBeInTheDocument();
  });
});
