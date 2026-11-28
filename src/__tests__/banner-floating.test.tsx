import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AlertStack, Banner } from "../patterns/banner";
import { NotificationItem } from "../patterns/notification";

describe("floating alerts", () => {
    it("a floating banner shows its description and actions on their own lines", () => {
        render(
            <AlertStack top="4rem">
                <Banner floating tone="warning" title="Engine offline" description="Retrying in 5 s" actions={<button>Retry</button>} />
            </AlertStack>,
        );
        expect(screen.getByText("Retrying in 5 s").className).not.toContain("hidden");
        expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
        expect(document.querySelector(".alert-stack")).toHaveProperty("style.top", "4rem");
    });
    it("a bottom stack is pinned to the bottom edge and grows upward", () => {
        render(
            <AlertStack bottom="3rem">
                <Banner floating title="Offline" />
            </AlertStack>,
        );
        const stack = document.querySelector(".alert-stack") as HTMLElement;
        expect(stack.className).toContain("is-bottom");
        expect(stack.style.bottom).toBe("3rem");
        expect(stack.style.top).toBe("");
    });
    it("a grouped notification row carries its count", () => {
        render(<NotificationItem title="Memory is high" count={3} />);
        expect(screen.getByText("×3")).toBeTruthy();
    });
    it("a single event has no count chip", () => {
        render(<NotificationItem title="Memory is high" count={1} />);
        expect(screen.queryByText("×1")).toBeNull();
    });
});
