import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StepSlider } from "../primitives/step-slider";

afterEach(cleanup);
const steps = [
    { value: "off", label: "Off" },
    { value: "low", label: "Low" },
    { value: "high", label: "High" },
] as const;

describe("StepSlider", () => {
    it("names the setting and the chosen step, with a stop for each; the first step is the resting state", () => {
        const { container, rerender } = render(<StepSlider label="Effort" steps={steps} value="off" onValueChange={() => {}} />);
        const slider = screen.getByRole("slider", { name: "Effort" });
        expect(slider.getAttribute("aria-valuetext")).toBe("Off");
        expect(screen.getByText("Off")).toBeTruthy();
        expect(container.querySelectorAll("[data-stop]")).toHaveLength(3);
        expect((container.querySelector(".yunui-step") as HTMLElement).style.getPropertyValue("--p")).toBe("0");
        rerender(<StepSlider label="Effort" steps={steps} value="high" onValueChange={() => {}} />);
        expect(slider.getAttribute("aria-valuetext")).toBe("High");
        expect(slider.getAttribute("aria-valuenow")).toBe("2");
    });

    it("moves a step at a time with the arrows, and to the ends with Home and End", () => {
        const change = vi.fn();
        const { rerender } = render(<StepSlider label="Effort" steps={steps} value="off" onValueChange={change} />);
        const slider = screen.getByRole("slider");
        fireEvent.keyDown(slider, { key: "ArrowRight" });
        expect(change).toHaveBeenLastCalledWith("low");
        fireEvent.keyDown(slider, { key: "End" });
        expect(change).toHaveBeenLastCalledWith("high");
        rerender(<StepSlider label="Effort" steps={steps} value="high" onValueChange={change} />);
        fireEvent.keyDown(slider, { key: "Home" });
        expect(change).toHaveBeenLastCalledWith("off");
    });

    it("follows the pointer and shows the step it is over, and chooses it on letting go", () => {
        const change = vi.fn();
        const { container } = render(<StepSlider label="Effort" steps={steps} value="off" onValueChange={change} />);
        const track = container.querySelector(".yunui-step") as HTMLElement;
        track.getBoundingClientRect = () => ({ left: 0, width: 228, top: 0, height: 36, right: 228, bottom: 36, x: 0, y: 0, toJSON: () => ({}) });
        fireEvent.pointerDown(track, { pointerId: 1, button: 0, clientX: 14 });
        fireEvent.pointerMove(track, { pointerId: 1, clientX: 120 });
        expect(screen.getByText("Low")).toBeTruthy();
        fireEvent.pointerMove(track, { pointerId: 1, clientX: 400 });
        expect(screen.getByText("High")).toBeTruthy();
        expect(change).not.toHaveBeenCalled();
        // another finger lifting is not this one
        fireEvent.pointerUp(track, { pointerId: 2 });
        expect(change).not.toHaveBeenCalled();
        fireEvent.pointerUp(track, { pointerId: 1 });
        expect(change).toHaveBeenCalledExactlyOnceWith("high");
    });

    it("a drag the system takes away changes nothing", () => {
        const change = vi.fn();
        const { container } = render(<StepSlider label="Effort" steps={steps} value="low" onValueChange={change} />);
        const track = container.querySelector(".yunui-step") as HTMLElement;
        track.getBoundingClientRect = () => ({ left: 0, width: 228, top: 0, height: 36, right: 228, bottom: 36, x: 0, y: 0, toJSON: () => ({}) });
        fireEvent.pointerDown(track, { pointerId: 1, button: 0, clientX: 114 });
        fireEvent.pointerMove(track, { pointerId: 1, clientX: 210 });
        fireEvent.pointerCancel(track, { pointerId: 1 });
        expect(change).not.toHaveBeenCalled();
        expect(screen.getByText("Low")).toBeTruthy();
    });

    it("does nothing when disabled", () => {
        const change = vi.fn();
        render(<StepSlider label="Effort" steps={steps} value="low" onValueChange={change} disabled />);
        fireEvent.keyDown(screen.getByRole("slider"), { key: "End" });
        expect(change).not.toHaveBeenCalled();
    });
});
