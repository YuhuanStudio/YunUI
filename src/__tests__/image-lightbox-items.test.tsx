import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ImageLightbox } from "../content/image-lightbox";

const items = [
    { src: "/a.png", alt: "First" },
    { src: "/b.mp4", alt: "Clip", type: "video" as const },
    { src: "/c.png", alt: "Third" },
];

describe("ImageLightbox items", () => {
    it("pages with buttons and arrows, wrapping, and plays video with controls", () => {
        const onIndexChange = vi.fn();
        render(<ImageLightbox isOpen onClose={() => {}} items={items} onIndexChange={onIndexChange} actions={(item) => <button type="button">Share {item.alt}</button>} />);
        expect(screen.getByText("1 of 3")).toBeTruthy();
        fireEvent.keyDown(window, { key: "ArrowRight" });
        expect(screen.getByText("2 of 3")).toBeTruthy();
        expect(document.querySelector("video")!.controls).toBe(true);
        expect(screen.queryByRole("button", { name: "Zoom in" })).toBeNull();
        expect(screen.getByRole("button", { name: "Share Clip" })).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(screen.getByText("1 of 3")).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Previous" }));
        expect(onIndexChange).toHaveBeenLastCalledWith(2);
    });

    it("leaves a single image without paging", () => {
        render(<ImageLightbox isOpen onClose={() => {}} src="/a.png" alt="One" />);
        expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
        expect(screen.getByRole("button", { name: "Zoom in" })).toBeTruthy();
    });
});
