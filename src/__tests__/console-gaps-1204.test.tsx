import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Button, IconButton, Chip, Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../primitives";
import { NavItem } from "../primitives/nav-item";
import { ListItem } from "../primitives/list-item";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../primitives";

describe("Button size=xs", () => {
  it("size xs maps to the .btn-xs 11px class and not to sm or lg", () => {
    render(<Button size="xs">Retry</Button>);
    const btn = screen.getByRole("button", { name: "Retry" });
    expect(btn).toHaveClass("btn", "btn-xs");
    expect(btn).not.toHaveClass("btn-sm", "btn-lg");
  });

  it("xs link action keeps the link class and the hit-area utility", () => {
    render(<Button variant="link" size="xs">Dismiss</Button>);
    const btn = screen.getByRole("button", { name: "Dismiss" });
    expect(btn).toHaveClass("btn-link", "btn-xs", "hit-area");
  });
});

describe("Button variant=link", () => {
  it("maps variant link to the .btn-link text-action class", () => {
    render(<Button variant="link">Details</Button>);
    const btn = screen.getByRole("button", { name: "Details" });
    expect(btn).toHaveClass("btn", "btn-link");
    expect(btn).not.toHaveClass("btn-primary");
  });

  it("the link text action carries hit-area: its 14 px text box is under the 24 px minimum", () => {
    render(<Button variant="link">Details</Button>);
    expect(screen.getByRole("button", { name: "Details" })).toHaveClass("hit-area");
  });

  it("asChild keeps the link styling on a trigger child (AlertCapsule text action)", () => {
    render(
      <Button asChild variant="link">
        <span role="button" tabIndex={0}>Dismiss</span>
      </Button>
    );
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveClass("btn", "btn-link");
  });
});

describe("IconButton size and tooltip", () => {
  it("keeps the md default (36 px) when no size is given", () => {
    render(<IconButton icon={<svg />} label="Close" />);
    expect(screen.getByRole("button", { name: "Close" })).toHaveClass("h-9", "w-9");
  });

  it("size sm is a 28 px box and size xs an 11 px glyph box", () => {
    const { unmount } = render(<IconButton icon={<svg />} label="Docs" size="sm" />);
    expect(screen.getByRole("button", { name: "Docs" })).toHaveClass("h-7", "w-7");
    unmount();
    render(<IconButton icon={<svg />} label="Dismiss" size="xs" />);
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveClass("h-[11px]", "w-[11px]");
  });

  it("size xs carries the hit-area utility (24 px hit target); sm and md do not", () => {
    const { unmount } = render(<IconButton icon={<svg />} label="Dismiss" size="xs" />);
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveClass("hit-area");
    unmount();
    const { unmount: unmountSm } = render(<IconButton icon={<svg />} label="Docs" size="sm" />);
    expect(screen.getByRole("button", { name: "Docs" })).not.toHaveClass("hit-area");
    unmountSm();
    render(<IconButton icon={<svg />} label="Like" size="md" />);
    expect(screen.getByRole("button", { name: "Like" })).not.toHaveClass("hit-area");
  });

  it("tooltip defaults to on: focus brings it", async () => {
    render(<IconButton icon={<svg />} label="Like" />);
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.focus(screen.getByRole("button", { name: "Like" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Like");
  });

  it("tooltip={false} renders the bare button with no Tooltip wrapper", () => {
    render(<IconButton icon={<svg />} label="Like" tooltip={false} />);
    const btn = screen.getByRole("button", { name: "Like" });
    expect(btn).not.toHaveAttribute("data-state");
    expect(btn).toHaveClass("h-9", "w-9");
  });
});

describe("Chip", () => {
  it("is a button with aria-pressed reflecting the pressed prop", () => {
    const { unmount } = render(<Chip pressed>Local</Chip>);
    expect(screen.getByRole("button", { name: "Local" })).toHaveAttribute("aria-pressed", "true");
    unmount();
    render(<Chip>Cloud</Chip>);
    expect(screen.getByRole("button", { name: "Cloud" })).toHaveAttribute("aria-pressed", "false");
  });

  it("uses the pill shape and the primary fill only when pressed", () => {
    const { unmount } = render(<Chip pressed>On</Chip>);
    const on = screen.getByRole("button", { name: "On" });
    expect(on).toHaveClass("rounded-full", "text-xs", "bg-primary");
    unmount();
    render(<Chip>Off</Chip>);
    expect(screen.getByRole("button", { name: "Off" })).not.toHaveClass("bg-primary");
  });

  it("asChild puts the chip classes and aria-pressed on the child", () => {
    render(
      <Chip asChild pressed>
        <span role="button" tabIndex={0}>Pinned</span>
      </Chip>
    );
    const el = screen.getByRole("button", { name: "Pinned" });
    expect(el).toHaveClass("rounded-full");
    expect(el).toHaveAttribute("aria-pressed", "true");
  });
});

describe("ListItem", () => {
  it("is a full-width, left-aligned dropdown-item button", () => {
    render(<ListItem>Result one</ListItem>);
    const btn = screen.getByRole("button", { name: "Result one" });
    expect(btn).toHaveClass("dropdown-item", "w-full", "text-left");
    expect(btn).toHaveAttribute("type", "button");
  });

  it("works inside an li of a divide-y list", () => {
    render(
      <ul className="divide-y">
        <li>
          <ListItem>Alpha</ListItem>
        </li>
        <li>
          <ListItem>Beta</ListItem>
        </li>
      </ul>
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Beta" }).closest("li")).not.toBeNull();
  });

  it("asChild puts the row styling on a link", () => {
    render(
      <ListItem asChild>
        <a href="/doc/1">Doc 1</a>
      </ListItem>
    );
    const link = screen.getByRole("link", { name: "Doc 1" });
    expect(link).toHaveClass("dropdown-item", "w-full");
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("SelectTrigger size", () => {
  it("defaults to the 36 px md trigger", () => {
    render(
      <Select defaultValue="a">
        <SelectTrigger aria-label="Default">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
    );
    expect(screen.getByRole("combobox", { name: "Default" })).toHaveClass("h-9");
  });

  it("size sm is the 28 px compact trigger and keeps aria-expanded", () => {
    render(
      <Select defaultValue="a">
        <SelectTrigger size="sm" aria-label="Compact">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
    );
    const trigger = screen.getByRole("combobox", { name: "Compact" });
    expect(trigger).toHaveClass("h-7");
    expect(trigger).not.toHaveClass("h-9");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});

describe("NavItem", () => {
  it("renders a button with the .nav-item class and fires onClick", () => {
    const onClick = vi.fn();
    render(<NavItem label="Models" onClick={onClick} />);
    const btn = screen.getByRole("button", { name: "Models" });
    expect(btn).toHaveClass("nav-item");
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("expanded sets aria-expanded and the chevron slot renders at the end", () => {
    render(<NavItem label="Guides" expanded chevron={<span data-testid="chev" />} />);
    const btn = screen.getByRole("button", { name: "Guides" });
    expect(btn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("chev")).toBeInTheDocument();
  });

  it("href renders a link with the active page marker", () => {
    render(<NavItem label="Chat" href="/chat" active />);
    const link = screen.getByRole("link", { name: "Chat" });
    expect(link).toHaveAttribute("href", "/chat");
    expect(link).toHaveClass("nav-item", "active");
    expect(link).toHaveAttribute("aria-current", "page");
  });

  it("depth 0 adds no indent variable; depth 2 sets --nav-depth to 2", () => {
    const { rerender } = render(<NavItem label="Top" depth={0} />);
    const top = screen.getByRole("button", { name: "Top" });
    expect(top.style.getPropertyValue("--nav-depth")).toBe("");
    rerender(<NavItem label="Deep" depth={2} />);
    const deep = screen.getByRole("button", { name: "Deep" });
    expect(deep.style.getPropertyValue("--nav-depth")).toBe("2");
    expect(deep).toHaveClass("nav-item");
  });
});

describe("TableHead uppercase", () => {
  it("is normal case by default, and capitals on request", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead uppercase>Id</TableHead>
          </TableRow>
        </TableHeader>
      </Table>
    );
    expect(screen.getByRole("columnheader", { name: "Name" })).not.toHaveClass("uppercase");
    expect(screen.getByRole("columnheader", { name: "Id" })).toHaveClass("uppercase", "tracking-wider");
  });

  it("uppercase={false} is normal case, normal tracking", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead uppercase={false}>Model</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>x</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    const th = screen.getByRole("columnheader", { name: "Model" });
    expect(th).not.toHaveClass("uppercase", "tracking-wider");
    expect(th).toHaveClass("normal-case", "tracking-normal");
  });

  it("uppercase={false} also applies to a sortable header's button", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead uppercase={false} onSort={() => {}} sortDirection="asc">Model</TableHead>
          </TableRow>
        </TableHeader>
      </Table>
    );
    const btn = screen.getByRole("button", { name: "Model" });
    expect(btn).toHaveClass("normal-case");
    expect(btn).not.toHaveClass("uppercase");
  });
});
