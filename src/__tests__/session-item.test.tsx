import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RowList } from "../patterns/row-list";
import { SessionItem } from "../patterns/session-item";

const row = (c: HTMLElement) => c.querySelector('[data-yunui="session-item"]')!;

describe("SessionItem card", () => {
    it("is a box of its own when it stands alone", () => {
        const { container } = render(<SessionItem name="Desktop" />);
        expect(row(container)).toHaveClass("rounded-2xl", "border", "bg-card");
    });

    it("is a plain row inside a RowList", () => {
        const { container } = render(
            <RowList>
                <SessionItem name="Desktop" />
            </RowList>,
        );
        expect(row(container)).not.toHaveClass("rounded-2xl");
        expect(row(container)).not.toHaveClass("border");
        expect(row(container)).not.toHaveClass("bg-card");
    });
});
