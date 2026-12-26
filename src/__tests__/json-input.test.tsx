import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JsonInput, type JsonState } from "../primitives/json-input";
import { scanJson } from "../lib/json-check";

afterEach(() => vi.useRealTimers());

describe("scanJson", () => {
    it.each([
        ['{"a": 1,}', "name", 1],
        ['{\n  "a": 1\n  "b": 2\n}', "comma", 3],
        ['{\n  "a" 1}', "colon", 2],
        ['[1, 01]', "number", 1],
        ['[1, nul]', "value", 1],
        ['{"a": "x\n}', "string", 1],
        ['{"a": "\\q"}', "escape", 1],
        ['{} {}', "end", 1],
        ['{\n  "a": [1,\n\n', "value", 2],
    ])("says where %j goes wrong", (text, code, line) => {
        expect(scanJson(text).error).toMatchObject({ code, line });
    });

    it("knows the line of a path, and lays out without changing what is written", () => {
        const scan = scanJson('{"id": 12345678901234567890, "list": [\n {"rate": 1.50}], "e": {}}');
        expect(scan.lineOf(["list", 0, "rate"])).toBe(2);
        expect(scan.lineOf(["list", 3])).toBe(1);
        expect(scan.formatted).toBe('{\n  "id": 12345678901234567890,\n  "list": [\n    {\n      "rate": 1.50\n    }\n  ],\n  "e": {}\n}');
    });
});

const box = () => screen.getByRole("textbox") as HTMLTextAreaElement;
const type = (value: string) => fireEvent.change(box(), { target: { value } });

describe("JsonInput", () => {
    it("waits for the typing to rest before calling a text wrong, and clears at once", async () => {
        vi.useFakeTimers();
        const onChange = vi.fn();
        render(<JsonInput aria-label="Config" onChange={onChange} />);
        type('{"a": ');
        expect(onChange).toHaveBeenLastCalledWith('{"a": ', expect.objectContaining({ valid: false }));
        expect(box()).not.toHaveAttribute("aria-invalid");
        // the form is stopped all the same
        expect(box().validity.valid).toBe(false);
        await act(async () => vi.advanceTimersByTime(800));
        expect(box()).toHaveAttribute("aria-invalid", "true");
        expect(box()).toHaveAccessibleDescription("Line 1 A value is expected");
        type('{"a": 1}');
        expect(box()).not.toHaveAttribute("aria-invalid");
        expect(box().validity.valid).toBe(true);
    });

    it("shows the host's schema errors with their lines, and goes there on a press", () => {
        const validate = (v: unknown) => (typeof (v as { rate: unknown }).rate === "number" ? [] : [{ message: "rate must be a number", path: ["rate"] }]);
        const onChange = vi.fn<(text: string, state: JsonState) => void>();
        render(<JsonInput aria-label="c" validate={validate} defaultValue={'{\n  "rate": "fast"\n}'} onChange={onChange} />);
        fireEvent.click(screen.getByRole("button", { name: /rate must be a number/ }));
        expect(box()).toHaveFocus();
        expect(box().selectionStart).toBe(2);
        type('{"rate": 2}');
        expect(onChange.mock.lastCall![1]).toMatchObject({ valid: true, value: { rate: 2 }, issues: [] });
    });

    it("formats through onChange, controlled or not", () => {
        function Host() {
            const [text, setText] = useState('{"a":1}');
            return <><JsonInput aria-label="c" value={text} onChange={setText} /><output>{text.length}</output></>;
        }
        render(<Host />);
        fireEvent.click(screen.getByRole("button", { name: "Format" }));
        expect(box()).toHaveValue('{\n  "a": 1\n}');
        expect(screen.getByText("12")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Format" })).toBeDisabled();
    });
});
