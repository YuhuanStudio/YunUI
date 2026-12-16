import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MediaInspector, StreamHealth } from "../patterns";

describe("MediaInspector", () => {
    const labels = { preview: "Input", result: "Text", noBoxes: "No positions reported" };
    it("links boxes and says so when the engine reports none", () => {
        const onActive = vi.fn();
        const { rerender } = render(
            <MediaInspector src="x.png" alt="scan" result="hello" labels={labels} boxes={[{ id: "a", x: 0.1, y: 0.1, w: 0.5, h: 0.2, label: "line 1" }]} onActiveChange={onActive} />,
        );
        fireEvent.mouseEnter(screen.getByLabelText("line 1"));
        expect(onActive).toHaveBeenCalledWith("a");
        expect(screen.queryByText("No positions reported")).toBeNull();
        rerender(<MediaInspector src="x.png" alt="scan" result="hello" labels={labels} />);
        expect(screen.getByText("No positions reported")).toBeTruthy();
        expect(screen.getByAltText("scan")).toBeTruthy();
    });
});

describe("StreamHealth", () => {
    it("shows an em dash with its reason for an unmeasured row and the source of the rest", () => {
        render(
            <StreamHealth
                title="Realtime"
                state="open"
                stateLabel="Open"
                rows={[
                    { label: "Connect", value: "42", unit: "ms", source: "browser" },
                    { label: "Buffer", value: null, unknownTitle: "not reported" },
                ]}
                note="Measured by this browser"
            />,
        );
        expect(screen.getByText("browser")).toBeTruthy();
        const dash = screen.getByText("—");
        expect(dash).toHaveAttribute("title", "not reported");
        expect(document.querySelector('[data-yunui="stream-health"]')).toHaveAttribute("data-state", "open");
    });
});
