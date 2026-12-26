import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "../primitives/copy-button";
import { CopyField } from "../primitives/copy-field";
import { DetailList, DetailRow } from "../patterns/detail-row";

const writeText = vi.fn((_text: string) => Promise.resolve());
Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
const press = async (name: string) => {
    await act(async () => fireEvent.click(screen.getByRole("button", { name })));
};

afterEach(() => {
    writeText.mockClear();
    writeText.mockImplementation(() => Promise.resolve());
    vi.useRealTimers();
});

describe("CopyButton", () => {
    it("copies, says so, and goes back after a moment", async () => {
        vi.useFakeTimers();
        const onCopied = vi.fn();
        render(<CopyButton value="abc" onCopied={onCopied} />);
        await press("Copy");
        expect(writeText).toHaveBeenCalledWith("abc");
        expect(onCopied).toHaveBeenCalledWith(true);
        expect(screen.getByRole("status")).toHaveTextContent("Copied");
        screen.getByRole("button", { name: "Copied" });
        await act(async () => vi.advanceTimersByTime(2100));
        screen.getByRole("button", { name: "Copy" });
        expect(screen.getByRole("status")).toBeEmptyDOMElement();
    });

    it("says a failed copy in the host's words", async () => {
        writeText.mockImplementation(() => Promise.reject(new Error("denied")));
        document.execCommand = vi.fn(() => false);
        render(<CopyButton iconOnly value="abc" labels={{ copy: "複製", failed: "複製失敗" }} />);
        await press("複製");
        screen.getByRole("button", { name: "複製失敗" });
    });

    it("leaves the state to a host that holds it", async () => {
        const onClick = vi.fn();
        render(<CopyButton copied={false} onClick={onClick}>Copy page</CopyButton>);
        await press("Copy page");
        expect(onClick).toHaveBeenCalled();
        expect(writeText).not.toHaveBeenCalled();
        expect(screen.queryByRole("status")).toBeNull();
    });
});

describe("CopyField", () => {
    const KEY = "sk-live-0123456789abcdefghij";

    it("cuts in the middle and keeps the whole value for copying", async () => {
        const { container } = render(<CopyField label="Key" value={KEY} />);
        expect(container.textContent).toContain(KEY);
        expect(container.querySelector('[title="' + KEY + '"]')).not.toBeNull();
        await press("Copy");
        expect(writeText).toHaveBeenCalledWith(KEY);
    });

    it("keeps a secret out of the page until it is revealed, and copies it masked", async () => {
        const { container, rerender } = render(<CopyField label="Key" value={KEY} secret showOnce />);
        expect(container.innerHTML).not.toContain("0123456789");
        screen.getByText("Copy it now. It will not be shown again.");
        await press("Copy");
        expect(writeText).toHaveBeenCalledWith(KEY);
        await press("Show");
        expect(container.textContent).toContain(KEY);
        screen.getByRole("button", { name: "Hide" });
        // a new value starts hidden again
        rerender(<CopyField label="Key" value={`${KEY}2`} secret showOnce />);
        expect(container.innerHTML).not.toContain("0123456789");
    });

    it("shows a secret that could not be copied, to be selected by hand", async () => {
        writeText.mockImplementation(() => Promise.reject(new Error("denied")));
        document.execCommand = vi.fn(() => false);
        const { container } = render(<CopyField label="Key" value={KEY} secret />);
        await press("Copy");
        expect(container.textContent).toContain(KEY);
    });
});

describe("DetailRow", () => {
    it("copies the text it is given", async () => {
        render(<DetailList><DetailRow label="Id" value="req_1" copyValue="req_1234" /></DetailList>);
        await press("Copy");
        expect(writeText).toHaveBeenCalledWith("req_1234");
    });
});
