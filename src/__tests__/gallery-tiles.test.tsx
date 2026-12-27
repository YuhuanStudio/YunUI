// The browser does not style or lay out a tile that is off screen: with 500 pictures that was most of the mount.
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { MediaGallery } from "../patterns/media-gallery";

it("leaves a gallery's tiles to the browser while they are off screen; the square keeps its size by its ratio", () => {
    const { container } = render(<MediaGallery items={[{ id: "a", url: "data:," }]} />);
    expect(container.querySelector(".aspect-square")!.className).toContain("[content-visibility:auto]");
});
