import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PageHeader } from "../patterns/page-header";
import { StatCard } from "../patterns/stat-card";
import { Figure } from "../patterns/detail-row";
import { BoundedText } from "../patterns/bounded-message";
import { LiveBar } from "../live/live-bar";
import { Button } from "../primitives/button";
import { IconButton } from "../primitives/icon-button";
import { StatusIndicator } from "../primitives/chip";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "../primitives/collapsible";
import { EmptyState } from "../primitives/empty-state";
import { formatBytes, formatDuration } from "../lib/format";

afterEach(() => vi.restoreAllMocks());

describe("PageHeader actions as a list", () => {
  it("draws every action as a button and keeps the others behind a named menu", async () => {
    const save = vi.fn();
    const remove = vi.fn();
    // the menu is fetched: `act` lets React take it up
    await act(async () => void (await import("../patterns/page-header-menu")));
    await act(async () => void render(
      <PageHeader
        title="Projects"
        moreLabel="Other actions"
        actions={[
          { key: "new", label: "New", primary: true, onSelect: save },
          { key: "del", label: "Delete", danger: true, onSelect: remove },
          { key: "exp", label: "Export", reason: "Nothing to export" },
        ]}
      />,
    ));
    await userEvent.click(screen.getByRole("button", { name: "New" }));
    expect(save).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Export" })).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(screen.getByRole("button", { name: "Other actions", expanded: false }));
    expect(screen.queryByRole("menuitem", { name: "New" })).toBeNull();
    const held = screen.getByRole("menuitem", { name: /Export/ });
    expect(held).toHaveAttribute("aria-disabled", "true");
    expect(held).toHaveAccessibleDescription("Nothing to export");
    await userEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(remove).toHaveBeenCalledOnce();
  });

  it("makes a link of an action with href, and no menu when all are primary", () => {
    render(<PageHeader title="Docs" actions={[{ key: "a", label: "Open", href: "/open", primary: true }]} />);
    expect(screen.getByRole("link", { name: "Open" })).toHaveAttribute("href", "/open");
    expect(screen.queryByRole("button", { name: "More" })).toBeNull();
  });

  it("still places a list of elements as a node", () => {
    render(<PageHeader title="T" actions={[<button key="x">Mine</button>]} />);
    expect(screen.getByRole("button", { name: "Mine" })).toBeInTheDocument();
  });
});

describe("disabledReason", () => {
  it("stays focusable, does nothing, and says why", async () => {
    const click = vi.fn();
    const submit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const row = vi.fn();
    render(
      <div onClick={row}>
        <form onSubmit={submit}>
          <input aria-label="name" />
          <Button onClick={click} disabledReason="Name it first">Save</Button>
        </form>
      </div>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    await userEvent.tab();
    await userEvent.tab();
    expect(button).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Name it first");
    expect(button).toHaveAccessibleDescription("Name it first");
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await userEvent.click(button);
    expect(row).not.toHaveBeenCalled();
    await userEvent.type(screen.getByRole("textbox"), "a{Enter}");
    expect(click).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
  });

  it("is the same button with the reason gone", async () => {
    const click = vi.fn();
    const { rerender } = render(<Button onClick={click} disabledReason="Wait">Go</Button>);
    const button = screen.getByRole("button");
    rerender(<Button onClick={click}>Go</Button>);
    expect(screen.getByRole("button")).toBe(button);
    expect(button).not.toHaveAttribute("aria-disabled");
    await userEvent.click(button);
    expect(click).toHaveBeenCalledOnce();
  });

  it("works on IconButton, with its name kept", async () => {
    const click = vi.fn();
    render(<IconButton icon={<i />} label="Send" disabled onClick={click} disabledReason="Nothing written" />);
    const button = screen.getByRole("button", { name: "Send" });
    expect(button).not.toBeDisabled();
    await userEvent.click(button);
    expect(click).not.toHaveBeenCalled();
    await screen.findByText("Nothing written", { selector: "[hidden]" });
    expect(button).toHaveAccessibleDescription("Nothing written");
  });
});

describe("IconButton badge", () => {
  it("shows a count up to 9+ and says it", () => {
    const { rerender } = render(<IconButton icon={<i />} label="Inbox" badge={12} />);
    const button = screen.getByRole("button", { name: "Inbox" });
    expect(button).toHaveTextContent("9+");
    expect(button).toHaveAccessibleDescription("12 new");
    rerender(<IconButton icon={<i />} label="Inbox" badge badgeLabel="Unread" />);
    expect(button).toHaveAccessibleDescription("Unread");
    rerender(<IconButton icon={<i />} label="Inbox" badge={0} />);
    expect(button).not.toHaveAttribute("aria-describedby");
  });
});

describe("small additions", () => {
  it("StatCard passes attributes to its root and sets a unit after the value", () => {
    const { container } = render(<StatCard label="Speed" value={80} unit="tok/s" id="s" title="hint" data-testid="card" aria-label="Speed card" wrapSubtext={2} />);
    const card = screen.getByTestId("card");
    expect(card).toBe(container.firstElementChild);
    expect(card).toHaveAttribute("title", "hint");
    expect(card).toHaveAttribute("id", "s");
    expect(card).toHaveTextContent("tok/s");
    // the room for two lines is there before there is a sub line
    expect(card.querySelector('[data-wrap="2"]')).not.toBeNull();
  });

  it("Figure keeps a line for an empty hint and none when left out", () => {
    const { container, rerender } = render(<Figure label="a" value="1" />);
    const hint = () => container.querySelector('[data-yunui="figure-hint"]');
    expect(hint()).toBeNull();
    rerender(<Figure label="a" value="1" hint="" />);
    expect(hint()).not.toBeNull();
    rerender(<Figure label="a" value="1" hint={null} />);
    expect(hint()).not.toBeNull();
  });

  it("LiveBar legend names each part with its share", () => {
    render(<LiveBar label="Tokens" live={0.25} liveLabel="Computed" legend fixed={[{ fraction: 0.5, label: "Cached" }, { fraction: 0.1 }]} />);
    const items = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(items).toEqual(["Cached50%", "Computed25%"]);
    expect(screen.getByRole("progressbar", { name: "Tokens" })).toBeInTheDocument();
  });

  it("BoundedText opens only a cut text, by press or Enter", async () => {
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(60);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(20);
    render(<BoundedText text="A long failure." expandable labels={{ expand: "Open", collapse: "Close" }} />);
    const button = screen.getByRole("button", { expanded: false });
    expect(button).toHaveAttribute("title", "Open");
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAttribute("title", "Close");
    button.focus();
    await userEvent.keyboard("{Enter}");
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("BoundedText that fits is not a button", () => {
    render(<BoundedText text="Short." expandable />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("Collapsible line trigger opens its section", () => {
    render(
      <Collapsible>
        <CollapsibleTrigger variant="line">Details</CollapsibleTrigger>
        <CollapsibleContent>Body</CollapsibleContent>
      </Collapsible>,
    );
    const trigger = screen.getByRole("button", { name: "Details" });
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Body")).toBeInTheDocument();
  });

  it("EmptyState line has no icon unless given; StatusIndicator takes info", () => {
    const { container } = render(<><EmptyState size="line" title="Nothing yet" /><StatusIndicator status="info" label="Note" /></>);
    expect(container.querySelector('[data-size="line"] svg')).toBeNull();
    expect(screen.getByRole("img", { name: "Note" })).toBeInTheDocument();
  });

  it("formats with fixed decimals and as before without", () => {
    expect(formatBytes(1_500_000)).toBe("1.5 MB");
    expect(formatBytes(2_000_000, "en-US", { digits: 2 })).toBe("2.00 MB");
    expect(formatBytes(12_000_000, "en-US", { digits: 1 })).toBe("12.0 MB");
    expect(formatDuration(2000)).toBe("2 s");
    expect(formatDuration(2000, "en-US", { digits: 1 })).toBe("2.0 s");
    expect(formatDuration(59_990, "en-US", { digits: 2 })).toBe("59.99 s");
    expect(formatDuration(59_996, "en-US", { digits: 1 })).toBe("1m");
    expect(formatDuration(125_000, "en-US", { digits: 1 })).toBe("2m 5s");
  });
});
