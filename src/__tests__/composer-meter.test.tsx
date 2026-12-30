import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatComposer } from "../chat/chat-composer";

// jsdom lays nothing out: the row, its left half and the meter are given the widths a browser found
describe("a wide meter in the composer", () => {
    afterEach(() => vi.restoreAllMocks());
    const draw = (row: number, meter: number) => {
        vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) { return this.querySelector(":scope > [data-testid=meter]") ? meter : row; });
        vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) { return this.querySelector(":scope > [data-testid=meter]") ? meter : 28; });
        vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(124);
        render(<ChatComposer value="" onChange={() => {}} onSend={() => {}} attach onFiles={() => {}} onVoice={() => {}} sourceItems={[]} commandItems={[]} meter={<div data-testid="meter" />} />);
    };
    it("folds the buttons for one of 140px", () => {
        draw(320, 140);
        expect(screen.queryByRole("button", { name: /commands/i })).toBeNull();
    });
    it("leaves them for a ring of 28px in the same room", () => {
        draw(320, 28);
        expect(screen.getByRole("button", { name: /commands/i })).toBeInTheDocument();
    });
});
