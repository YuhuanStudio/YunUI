import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ImageLightbox } from "../content/image-lightbox";
import { ConnectedAccountRow } from "../patterns/connected-account-row";
import { MediaGallery, type MediaResult } from "../patterns/media-gallery";
import { PageHeader } from "../patterns/page-header";
import { SessionItem } from "../patterns/session-item";
import { Sidebar } from "../patterns/sidebar";
import { ListItem } from "../primitives/list-item";

const day = (back: number) => new Date(Date.now() - back * 864e5);
const media: MediaResult[] = [
  { id: "a", url: "data:image/png;base64,a", prompt: "Harbour", date: day(0) },
  { id: "b", url: "data:image/png;base64,b", prompt: "Cliffs", date: day(1), favorite: true },
  { id: "c", url: "data:image/png;base64,c", prompt: "Forest", date: day(1) },
];

describe("MediaGallery", () => {
  it("has none of the new controls until asked", () => {
    render(<MediaGallery items={media} />);
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.queryByRole("button", { name: /favorites/ })).toBeNull();
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  });

  it("selects, takes a range with Shift, and clears", () => {
    const onSelectionChange = vi.fn();
    render(<MediaGallery items={media} onSelectionChange={onSelectionChange} selectionActions={(ids) => <span>{`act on ${ids.join("")}`}</span>} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select: Harbour" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select: Forest" }), { shiftKey: true });
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b", "c"]);
    expect(screen.getByRole("status").textContent).toBe("3 selected");
    expect(screen.getByText("act on abc")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([]);
  });

  it("heads each day, marks favourites and draws the host's own buttons", () => {
    const onToggleFavorite = vi.fn();
    render(<MediaGallery items={media} groupByDate onToggleFavorite={onToggleFavorite} itemActions={(item) => <button type="button">{`share ${item.id}`}</button>} />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Today", "Yesterday"]);
    fireEvent.click(screen.getByRole("button", { name: "Remove from favorites" }));
    expect(onToggleFavorite).toHaveBeenCalledWith(media[1]);
    expect(screen.getByRole("button", { name: "share c" })).toBeTruthy();
  });
});

describe("ImageLightbox", () => {
  const items = ["a", "b", "c", "d", "e"].map((id) => ({ src: "", alt: id }));

  it("asks for the item shown and its two neighbours, once each", async () => {
    const loadSrc = vi.fn(async (item: { alt?: string }) => `data:,${item.alt}`);
    const { rerender } = render(<ImageLightbox isOpen onClose={() => {}} items={items} index={0} loadSrc={loadSrc} />);
    await waitFor(() => expect(document.querySelector("img")?.getAttribute("src")).toBe("data:,a"));
    expect(loadSrc.mock.calls.map(([item]) => item.alt).sort()).toEqual(["a", "b", "e"]);
    rerender(<ImageLightbox isOpen onClose={() => {}} items={items} index={1} loadSrc={loadSrc} />);
    await waitFor(() => expect(loadSrc).toHaveBeenCalledTimes(4));
    expect(loadSrc.mock.calls[3]![0].alt).toBe("c");
  });

  it("says a picture did not load, and tries again", async () => {
    const loadSrc = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue("data:,ok");
    render(<ImageLightbox isOpen onClose={() => {}} items={[items[0]!]} loadSrc={loadSrc} />);
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    await waitFor(() => expect(document.querySelector("img")?.getAttribute("src")).toBe("data:,ok"));
  });

  it("turns the download off, or gives it to the host", () => {
    const { rerender } = render(<ImageLightbox isOpen onClose={() => {}} src="data:,x" download={false} />);
    expect(screen.queryByRole("button", { name: "Download" })).toBeNull();
    const download = vi.fn();
    rerender(<ImageLightbox isOpen onClose={() => {}} src="data:,x" download={download} />);
    fireEvent.click(screen.getByRole("button", { name: "Download" }));
    expect(download).toHaveBeenCalledWith(expect.objectContaining({ src: "data:,x" }), 0);
  });
});

describe("rows and headers", () => {
  it("marks the chosen ListItem", () => {
    render(<><ListItem selected>One</ListItem><ListItem>Two</ListItem></>);
    const [one, two] = screen.getAllByRole("button");
    expect(one!.classList.contains("active")).toBe(true);
    expect(one!.getAttribute("aria-current")).toBe("true");
    expect(two!.hasAttribute("aria-current")).toBe(false);
  });

  it("takes the host's buttons and a minimum height in a session row", () => {
    const { container } = render(<SessionItem name="iPhone" minHeight={64} actions={<button type="button">Rename</button>} current onRevoke={() => {}} />);
    expect(screen.getByRole("button", { name: "Rename" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
    expect((container.firstElementChild as HTMLElement).style.minHeight).toBe("64px");
  });

  it("takes a control in an account row, with no disconnect button", () => {
    render(<ConnectedAccountRow name="Email" action={<button type="button">Connect</button>} />);
    expect(screen.getByRole("button").textContent).toBe("Connect");
  });

  it("takes a mark and a node as the page's title", () => {
    render(<PageHeader mark={<svg data-testid="mark" />} title={<span>Usage</span>} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Usage");
    expect(screen.getByTestId("mark")).toBeTruthy();
  });
});

describe("Sidebar", () => {
  const sections = [{ title: "Workspace", action: <button type="button">New</button>, items: [{ label: "Keys", href: "/k" }] }];

  it("keeps its line and slides away unless told otherwise", () => {
    render(<Sidebar appName="Harbour" sections={sections} collapsed />);
    const nav = screen.getByRole("navigation", { hidden: true });
    expect(nav.className).toContain("border-r");
    expect(nav.className.split(" ")).toContain("invisible");
    expect(nav.className).not.toContain("yunui-sidebar-rail");
  });

  it("narrows to a rail with names kept, and drops its line on request", () => {
    const onToggle = vi.fn();
    render(<Sidebar appName="Harbour" sections={sections} collapsed collapseMode="rail" border={false} onToggleCollapse={onToggle} />);
    const nav = screen.getByRole("navigation");
    expect(nav.className).not.toContain("border-r");
    expect(nav.className.split(" ")).not.toContain("invisible");
    expect(screen.getByRole("link", { name: /Keys/ }).getAttribute("title")).toBe("Keys");
    fireEvent.click(screen.getByRole("button", { name: "Expand" }));
    expect(onToggle).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "New" })).toBeTruthy();
  });
});
