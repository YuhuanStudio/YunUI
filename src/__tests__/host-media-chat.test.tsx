import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModelEntity } from "../ai/model-entity";
import { ModelMultiSelect } from "../ai/model-multi-select";
import { ToolCall, ToolCallGroup } from "../ai/tool-call";
import { ImageLightbox } from "../content/image-lightbox";
import { AudioPlayer } from "../patterns/audio-player";
import { ImagePreview } from "../patterns/image-preview";
import { SectionNav } from "../patterns/section-nav";
import { Picker } from "../primitives/picker";

afterEach(() => vi.unstubAllGlobals());

const sections = [{ id: "one", label: "One" }, { id: "part", label: "Part", level: 1 }];

/** Lets a test say which sections are in the band. */
function watched() {
  let say: IntersectionObserverCallback = () => {};
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: IntersectionObserverCallback) { say = callback; }
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  return (...changes: [string, boolean][]) => act(() => say(changes.map(([id, isIntersecting]) => {
    const target = document.getElementById(id)!;
    return { target, isIntersecting, boundingClientRect: target.getBoundingClientRect() } as unknown as IntersectionObserverEntry;
  }), {} as IntersectionObserver));
}

describe("SectionNav", () => {
  it("scrolls to the section itself and keeps the address when the host names its links", () => {
    watched();
    const onNavigate = vi.fn();
    render(<><SectionNav items={sections} hrefFor={(id) => `#/docs?s=${id}`} onNavigate={onNavigate} /><h2 id="part">Part</h2></>);
    const target = document.getElementById("part")!;
    target.scrollIntoView = vi.fn();
    const link = screen.getByRole("link", { name: "Part" });
    expect(link).toHaveAttribute("href", "#/docs?s=part");
    const before = location.hash;
    expect(fireEvent.click(link)).toBe(false); // the jump is not the browser's
    expect(onNavigate).toHaveBeenCalledWith("part", expect.anything());
    expect(target.scrollIntoView).toHaveBeenCalled();
    expect(target).toHaveFocus();
    expect(location.hash).toBe(before);
  });
  it("leaves a press alone that the host takes over, or that opens elsewhere", () => {
    watched();
    const onNavigate = vi.fn((_: string, event: { preventDefault: () => void }) => event.preventDefault());
    render(<><SectionNav items={sections} hrefFor={(id) => `#/${id}`} onNavigate={onNavigate} /><h2 id="one">One</h2></>);
    const target = document.getElementById("one")!;
    target.scrollIntoView = vi.fn();
    fireEvent.click(screen.getByRole("link", { name: "One" }));
    expect(target.scrollIntoView).not.toHaveBeenCalled();
    onNavigate.mockClear();
    fireEvent.click(screen.getByRole("link", { name: "One" }), { metaKey: true });
    expect(onNavigate).not.toHaveBeenCalled();
  });
  it("follows the band, and gives a part way over the section that holds it", () => {
    const say = watched();
    render(<><SectionNav items={sections} /><section id="one"><h3 id="part">Part</h3></section></>);
    const current = () => screen.getByRole("link", { current: true }).textContent;
    say(["one", true]);
    expect(current()).toBe("One");
    say(["part", true]);
    expect(current()).toBe("Part");
    say(["part", false]);
    expect(current()).toBe("One");
  });
  it("follows the band without levels", () => {
    const say = watched();
    render(<><SectionNav items={[{ id: "a", label: "A" }, { id: "b", label: "B" }]} /><p id="a" /><p id="b" /></>);
    say(["b", true]);
    expect(screen.getByRole("link", { current: true })).toHaveTextContent("B");
  });
});

describe("what one change of a multiple picker did", () => {
  const options = [{ id: "a", label: "Alpha", group: "one" }, { id: "b", label: "Beta", group: "one" }];
  it("names the place of the one removed among equal ones", () => {
    const spy = vi.fn();
    function Host() {
      const [value, setValue] = useState(["a", "b", "a"]);
      return <ModelMultiSelect allowRepeat options={options} value={value} onChange={(ids, change) => { setValue(ids); spy(ids, change); }} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByRole("button", { name: "Remove Alpha (2)" }));
    expect(spy).toHaveBeenLastCalledWith(["a", "b"], { type: "remove", id: "a", index: 2 });
    fireEvent.click(screen.getByRole("button", { expanded: false, name: /Select models/ }));
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(spy).toHaveBeenLastCalledWith([], { type: "clear" });
  });
  it("tells adding from removing every copy by the row", async () => {
    const spy = vi.fn();
    function Host() {
      const [value, setValue] = useState(["a"]);
      return <Picker multiple allowRepeat options={options.map((o) => ({ value: o.id, label: o.label }))} value={value} onChange={(next, change) => { setValue(next); spy(change); }} />;
    }
    render(<Host />);
    fireEvent.click(screen.getByRole("button", { expanded: false, name: /Select/ }));
    fireEvent.click(await screen.findByRole("button", { name: "Add another" }));
    expect(spy).toHaveBeenLastCalledWith({ type: "add", id: "a", index: 1 });
    fireEvent.click(screen.getByRole("option", { name: /Alpha/ }));
    expect(spy).toHaveBeenLastCalledWith({ type: "remove-all", id: "a", index: 0 });
  });
});

describe("a round of tool calls", () => {
  it("says the round, the number of calls and what it used, and folds", () => {
    render(
      <ToolCallGroup round="Round 2" usage="1.2k tokens" duration="3s">
        <ToolCall title="Searched" status="success" />
        <ToolCall title="Read" status="success" />
      </ToolCallGroup>,
    );
    const head = screen.getByRole("button", { name: /Round 2/ });
    expect(head).toHaveTextContent("Used 2 tools");
    expect(head).toHaveTextContent("1.2k tokens · 3s");
    expect(head).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(head);
    expect(head).toHaveAttribute("aria-expanded", "true");
  });
});

describe("ImagePreview", () => {
  it("keeps one size, opens only once loaded and can always be removed", () => {
    const onOpen = vi.fn();
    const onRemove = vi.fn();
    const { container, rerender } = render(<ImagePreview src="/a.png" alt="Cat" maxHeight={120} onOpen={onOpen} onRemove={onRemove} />);
    const box = container.firstElementChild as HTMLElement;
    expect(box.style.height).toBe("120px");
    expect(screen.queryByRole("button", { name: /Open image/ })).toBeNull();
    fireEvent.load(screen.getByRole("img", { name: "Cat" }));
    fireEvent.click(screen.getByRole("button", { name: "Open image: Cat" }));
    expect(onOpen).toHaveBeenCalled();
    rerender(<ImagePreview src="/b.png" alt="Cat" maxHeight={120} onOpen={onOpen} onRemove={onRemove} removeLabel="Take away" />);
    fireEvent.error(screen.getByRole("img", { name: "Cat" }));
    expect(screen.getByText("Image failed to load")).toBeInTheDocument();
    expect(box.style.height).toBe("120px");
    fireEvent.click(screen.getByRole("button", { name: "Take away" }));
    expect(onRemove).toHaveBeenCalled();
  });
});

describe("media actions and file names", () => {
  it("draws the same actions in the viewer and the player", () => {
    const onSelect = vi.fn();
    const actions = [{ key: "use", label: "Use again", icon: <svg />, onSelect }, { key: "src", label: "Source", icon: <svg />, href: "/s" }];
    const { unmount } = render(<AudioPlayer src="/a.wav" actions={actions} />);
    fireEvent.click(screen.getByRole("button", { name: "Use again" }));
    expect(screen.getByRole("link", { name: "Source" })).toHaveAttribute("href", "/s");
    unmount();
    render(<ImageLightbox src="/a.png" isOpen onClose={() => {}} actions={() => actions} />);
    fireEvent.click(screen.getByRole("button", { name: "Use again" }));
    expect(onSelect).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("link", { name: "Source" })).toHaveAttribute("href", "/s");
  });
  it("saves the picture under the host's name", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ blob: async () => new Blob() })));
    const names: string[] = [];
    URL.createObjectURL = () => "blob:x";
    URL.revokeObjectURL = () => {};
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { names.push(this.download); });
    render(<ImageLightbox src="/a.png" alt="Cat" downloadName="cat.png" isOpen onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Download" }));
    await waitFor(() => expect(names).toEqual(["cat.png"]));
    click.mockRestore();
  });
});

describe("ModelEntity truncate=\"id\"", () => {
  it("lets the name wrap and keeps the whole id in a title", () => {
    const id = "vendor/a-very-long-model-identifier-2026-01-01";
    render(<ModelEntity name="A long model name" id={id} truncate="id" />);
    expect(screen.getByText("A long model name")).not.toHaveClass("truncate");
    expect(screen.getByRole("button").title).toContain(id);
  });
});
