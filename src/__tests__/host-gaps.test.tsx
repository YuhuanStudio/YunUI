import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LanguageSwitcher } from "../ai/language-switcher";
import { ImageLightbox } from "../content/image-lightbox";
import { ConnectedAccountRow } from "../patterns/connected-account-row";
import { MediaGallery, type MediaResult } from "../patterns/media-gallery";
import { PageHeader } from "../patterns/page-header";
import { SessionItem } from "../patterns/session-item";
import { Sidebar } from "../patterns/sidebar";
import { ListItem } from "../primitives/list-item";
import { NavTabs } from "../primitives/nav-tabs";
import { Tabs, TabsList, TabsTrigger } from "../primitives/tabs";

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

describe("closing a tab the host may keep", () => {
  const tabs = [{ key: "a", label: "A" }, { key: "b", label: "B" }];
  const ways = {
    cross: () => fireEvent.click(screen.getByRole("button", { name: "Close A" })),
    key: () => fireEvent.keyDown(screen.getByRole("button", { name: "A" }), { key: "Delete" }),
    middle: () => fireEvent(screen.getByRole("button", { name: "A" }), new MouseEvent("auxclick", { bubbles: true, button: 1 })),
  };

  for (const [way, close] of Object.entries(ways)) {
    it(`NavTabs asks onClose first, and keeps everything on false (${way})`, async () => {
      const calls: string[] = [];
      let answer: boolean | Promise<boolean> | undefined = false;
      render(<NavTabs tabs={tabs} activeKey="a" onChange={(key) => calls.push(`change ${key}`)} onClose={(key) => { calls.push(`close ${key}`); return answer; }} />);
      close();
      expect(calls).toEqual(["close a"]);
      answer = Promise.resolve(false);
      await act(async () => close());
      expect(calls).toEqual(["close a", "close a"]);
      answer = undefined;
      close();
      expect(calls.slice(2)).toEqual(["close a", "change b"]);
    });
  }

  it("NavTabs does not ask twice while a promise is open, then chooses the neighbour", async () => {
    let say!: (value: boolean) => void;
    const onClose = vi.fn(() => new Promise<boolean>((done) => { say = done; }));
    const onChange = vi.fn();
    render(<NavTabs tabs={tabs} activeKey="a" onChange={onChange} onClose={onClose} />);
    ways.cross();
    ways.cross();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
    await act(async () => say(true));
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("TabsTrigger keeps the tab chosen on false, and moves on otherwise", async () => {
    const onValueChange = vi.fn();
    let answer: boolean | Promise<boolean> | undefined = false;
    render(
      <Tabs defaultValue="a" onValueChange={onValueChange}>
        <TabsList><TabsTrigger value="a" onClose={() => answer}>A</TabsTrigger><TabsTrigger value="b">B</TabsTrigger></TabsList>
      </Tabs>,
    );
    const tab = screen.getByRole("tab", { name: "A" });
    fireEvent.keyDown(tab, { key: "Delete" });
    answer = Promise.resolve(false);
    await act(async () => { fireEvent.keyDown(tab, { key: "Delete" }); });
    fireEvent(tab, new MouseEvent("auxclick", { bubbles: true, button: 1 }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(tab.getAttribute("aria-selected")).toBe("true");
    await act(async () => {});
    answer = undefined;
    fireEvent.keyDown(tab, { key: "Delete" });
    expect(onValueChange).toHaveBeenCalledWith("b");
  });
});

describe("MediaGallery, as a host reported it", () => {
  it("hides the grid and list switch", () => {
    render(<MediaGallery items={media} viewToggle={false} />);
    expect(screen.queryByRole("button", { name: "List view" })).toBeNull();
  });

  it("leaves selecting when the host takes the props away", () => {
    const { rerender } = render(<MediaGallery items={media} defaultSelectedIds={[]} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select: Harbour" }));
    rerender(<MediaGallery items={media} />);
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    // and nothing is left selected when they come back
    rerender(<MediaGallery items={media} defaultSelectedIds={[]} />);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("redraws a label function whose answer changed", () => {
    const view = (unit: string) => <MediaGallery items={media} selectedIds={["a"]} groupByDate labels={{ selected: (n) => `${n} ${unit}`, date: () => unit, yesterday: unit }} />;
    const { rerender } = render(view("first"));
    rerender(view("second"));
    expect(screen.getByRole("status").textContent).toBe("1 second");
    expect(screen.getAllByRole("heading", { level: 3 })[1]!.textContent).toBe("second");
  });

  it("asks loadSrc only for a tile that nears the view", async () => {
    const seen: ((entries: { isIntersecting: boolean }[]) => void)[] = [];
    vi.stubGlobal("IntersectionObserver", class { constructor(back: (e: { isIntersecting: boolean }[]) => void) { seen.push(back); } observe() {} disconnect() {} });
    const loadSrc = vi.fn((item: MediaResult) => Promise.resolve(`data:,${item.id}`));
    render(<MediaGallery items={media.map((item) => ({ ...item, url: "" }))} loadSrc={loadSrc} />);
    expect(loadSrc).not.toHaveBeenCalled();
    expect(document.querySelectorAll('[data-yunui="media-waiting"]')).toHaveLength(3);
    await act(async () => seen[0]!([{ isIntersecting: true }]));
    expect(loadSrc.mock.calls.map(([item]) => item.id)).toEqual(["a"]);
    await waitFor(() => expect(document.querySelector("img")?.getAttribute("src")).toBe("data:,a"));
    vi.unstubAllGlobals();
  });
});

describe("LanguageSwitcher field", () => {
  it("is a field with the name of the language, and chooses as ever", () => {
    const onChange = vi.fn();
    render(<LanguageSwitcher variant="field" locales={[{ value: "en", label: "English" }, { value: "de", label: "Deutsch" }]} currentLocale="en" onChange={onChange} />);
    const field = screen.getByRole("button", { name: "Language: English" });
    expect(field.className).toContain("w-full");
    expect(field.className).toContain("h-9");
    fireEvent.click(field);
    fireEvent.click(screen.getByRole("button", { name: "Deutsch" }));
    expect(onChange).toHaveBeenCalledWith("de");
  });
});
