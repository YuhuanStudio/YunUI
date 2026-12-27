// Every field on a page measures itself as it mounts. One that writes what is already there makes the next one lay
// the page out again, so words that fit are not written a second time.
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MiddleCut } from "../primitives/middle-cut";

afterEach(() => vi.restoreAllMocks());

function room(box: number, words: number) {
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(box);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        return { width: this.getAttribute("aria-hidden") === "true" && this.classList.contains("invisible") ? words : box } as DOMRect;
    });
}
describe("words that fit", () => {
    it("are not written again", () => {
        room(300, 100);
        const host = document.body.appendChild(document.createElement("div"));
        // everything is built before it is attached, so a change inside the box is a later write
        const watch = new MutationObserver(() => {});
        watch.observe(host, { subtree: true, childList: true, characterData: true });
        render(<MiddleCut text="sk-live-abcdef" />, { container: host });
        expect(watch.takeRecords().filter((record) => record.target !== host)).toHaveLength(0);
        expect(host.querySelector(".truncate")!.textContent).toBe("sk-live-abcdef");
        host.remove();
    });
});
