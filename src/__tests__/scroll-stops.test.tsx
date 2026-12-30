// What scrolls must be reachable by keyboard, and what slides must have a name.
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ScrollArea, Slider } from "../index";
import { AppShell } from "../patterns";

describe("a stop for Tab", () => {
    beforeEach(() => {
        vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(900);
        vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(300);
    });
    afterEach(() => vi.restoreAllMocks());

    it("a ScrollArea that scrolls up and down is one", () => {
        const { container } = render(<ScrollArea>words</ScrollArea>);
        expect(container.querySelector("[data-radix-scroll-area-viewport]")).toHaveAttribute("tabindex", "0");
    });
    it("so is the page of an AppShell", () => {
        render(<AppShell>words</AppShell>);
        expect(screen.getByRole("main")).toHaveAttribute("tabindex", "0");
    });
});

it("a page that fits is no stop, but a skip link can still go to it", () => {
    render(<AppShell>words</AppShell>);
    expect(screen.getByRole("main")).toHaveAttribute("tabindex", "-1");
});

it("a Slider's thumb takes its name from aria-label too", () => {
    render(<Slider aria-label="Members" defaultValue={[3]} />);
    expect(screen.getByRole("slider", { name: "Members" })).toBeInTheDocument();
});
