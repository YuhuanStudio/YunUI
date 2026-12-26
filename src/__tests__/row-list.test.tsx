import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ConnectedAccountRow } from "../patterns/connected-account-row";
import { LinkRow } from "../patterns/link-row";
import { RowList } from "../patterns/row-list";

const rows = (
    <>
        <LinkRow title="Help" href="/help" />
        <ConnectedAccountRow name="GitHub" className="account" />
    </>
);
const box = ["border", "rounded-2xl", "bg-card"];

describe("RowList", () => {
    it("leaves a row outside it a whole box", () => {
        const { container } = render(<div>{rows}</div>);
        for (const row of [screen.getByRole("link"), container.querySelector(".account")!]) {
            expect(row).toHaveClass(...box);
        }
    });

    it("draws the one box for the rows inside it", () => {
        const { container } = render(<RowList aria-label="Account">{rows}</RowList>);
        expect(screen.getByRole("group", { name: "Account" })).toHaveClass(...box, "p-1");
        // no lines between rows (RULES.md): each is a rounded fill of its own inside the card
        expect(screen.getByRole("group", { name: "Account" }).className).not.toContain("divide");
        expect(screen.getByRole("link")).toHaveClass("rounded-xl");
        for (const row of [screen.getByRole("link"), container.querySelector(".account")!]) {
            for (const name of box.filter((n) => n !== "rounded-2xl")) expect(row).not.toHaveClass(name);
        }
    });
});
