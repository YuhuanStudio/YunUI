import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { AppShell, NoticeStack, Sidebar, SidebarSection, SidebarSelectBar, type Notice } from "../patterns";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, Toolbar, ToolbarItem } from "../index";

afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
});

/** jsdom lays nothing out: every item shown is 100 wide (32 as an icon), and the bar is as wide as `room` allows. */
function widths(room: number) {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
        if (this.getAttribute("role") !== "toolbar") {
            return this.style.maxWidth ? parseFloat(this.style.maxWidth) : 100;
        }
        const natural = Array.from(this.querySelectorAll<HTMLElement>("button")).reduce((sum, button) => {
            if (button.getAttribute("data-fit") === "more") return sum;
            if (button.closest("[data-toolbar-more]:not([data-shown])")) return sum;
            if (button.getAttribute("data-fit") === "icon") return sum + 32;
            return sum + (button.style.maxWidth ? parseFloat(button.style.maxWidth) : 100);
        }, 0);
        return this.style.width === "max-content" ? natural : Math.min(natural, room);
    });
}

const bar = (run = () => {}) => (
    <Toolbar label="Tools">
        <ToolbarItem label="Model name" showLabel truncate />
        <ToolbarItem label="Docs" icon={<svg />} showLabel priority={2} />
        <ToolbarItem label="Search" icon={<svg />} showLabel priority={1} onClick={run} />
    </Toolbar>
);
const button = (name: string) => screen.getByRole("button", { name });

describe("Toolbar with too little room", () => {
    it("leaves everything when there is room", () => {
        widths(400);
        render(bar());
        expect(button("Docs")).not.toHaveAttribute("data-fit");
        expect(button("Search")).not.toHaveAttribute("data-fit");
    });

    it("cuts words first, and says them whole in the title", () => {
        widths(280);
        render(bar());
        expect(button("Model name").style.maxWidth).toBe("80px");
        expect(button("Model name")).toHaveAttribute("title", "Model name");
        expect(button("Search")).not.toHaveAttribute("data-fit");
    });

    it("then drops the lowest priority to its icon, keeping its name", () => {
        widths(210);
        render(bar());
        expect(button("Search")).toHaveAttribute("data-fit", "icon");
        expect(button("Search")).toHaveAttribute("title", "Search");
        expect(button("Docs")).not.toHaveAttribute("data-fit");
    });

    it("then moves items into More, where pressing one presses it", async () => {
        widths(130);
        const run = vi.fn();
        render(bar(run));
        expect(screen.getByRole("toolbar").querySelector('[data-toolbar-fit="Search"]')).toHaveAttribute("data-fit", "more");
        await act(async () => { await import("../primitives/toolbar-more"); });
        const more = button("More");
        fireEvent.keyDown(more, { key: "Enter" });
        fireEvent.click(await screen.findByRole("menuitem", { name: "Search" }));
        expect(run).toHaveBeenCalledTimes(1);
    });

    it("does nothing to a bar whose items never give way", () => {
        widths(10);
        render(<Toolbar label="Plain"><ToolbarItem label="One" showLabel /></Toolbar>);
        expect(screen.queryByRole("button", { name: "More" })).toBeNull();
        expect(button("One").attributes.getNamedItem("data-toolbar-fit")).toBeNull();
    });
});

describe("a menu trigger given an element without children", () => {
    it("draws one button, not one inside another", () => {
        const { container } = render(
            <DropdownMenu>
                <DropdownMenuTrigger asChild><ToolbarItem label="Open" icon={<svg />} /></DropdownMenuTrigger>
                <DropdownMenuContent />
            </DropdownMenu>,
        );
        expect(container.querySelectorAll("button")).toHaveLength(1);
    });
});

describe("AppShell", () => {
    const shell = (
        <AppShell
            sidebar={(drawer) => <Sidebar {...drawer} appName="App" sections={[{ items: [{ label: "Home", href: "/" }] }]} />}
            topStart="Title"
            topEnd={<><ToolbarItem label="Search" icon={<svg />} /></>}
            statusBar={<span>Ready</span>}
        >
            Page
        </AppShell>
    );

    it("has a skip link to the one main part, a banner, a footer and a named toolbar", () => {
        render(shell);
        expect(screen.getByRole("link", { name: "Skip to main content" })).toHaveAttribute("href", "#main-content");
        expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
        expect(screen.getByRole("banner")).toBeInTheDocument();
        expect(screen.getByRole("contentinfo")).toHaveTextContent("Ready");
        expect(screen.getByRole("toolbar", { name: "Tools" })).toBeInTheDocument();
    });

    it("opens the drawer from the menu button", () => {
        render(shell);
        const drawer = screen.getByRole("navigation", { name: "Main navigation" });
        expect(drawer.className).toContain("-translate-x-full");
        fireEvent.click(button("Open menu"));
        expect(drawer.className).toContain("translate-x-0");
    });

    it("draws on a server, with its items", () => {
        const html = renderToString(shell);
        expect(html).toContain("--app-top");
        expect(html).toContain("Page");
    });
});

describe("Sidebar content", () => {
    const sections = [{ items: [{ label: "Home", href: "/" }] }];

    it("adds a page's own list under the navigation, or takes its place", () => {
        const { rerender } = render(<Sidebar appName="App" sections={sections} content={<p>Mine</p>} />);
        expect(screen.getByText("Home")).toBeInTheDocument();
        expect(screen.getByText("Mine")).toBeInTheDocument();
        rerender(<Sidebar appName="App" sections={sections} content={<p>Mine</p>} contentPlacement="replace" />);
        expect(screen.queryByText("Home")).toBeNull();
        rerender(<Sidebar appName="App" sections={sections} content={<p>Mine</p>} contentPlacement="replace" collapsed collapseMode="rail" />);
        // the rail has no room for the list: the navigation is there, the list is what the stylesheet hides
        expect(screen.getByText("Home")).toBeInTheDocument();
        expect(screen.getByText("Mine").closest(".yunui-rail-full")).not.toBeNull();
    });

    it("folds a section, and says when it is empty", () => {
        const change = vi.fn();
        render(<SidebarSection title="Chats" empty="None yet" collapsible onOpenChange={change} />);
        expect(screen.getByRole("group", { name: "Chats" })).toHaveTextContent("None yet");
        fireEvent.click(button("Chats"));
        expect(button("Chats")).toHaveAttribute("aria-expanded", "false");
        expect(change).toHaveBeenCalledWith(false);
    });

    it("chooses rows under a bar in place of the heading, and Escape ends it", () => {
        const done = vi.fn();
        const all = vi.fn();
        const remove = vi.fn();
        const { rerender } = render(
            <SidebarSection title="Chats" selectBar={<SidebarSelectBar count={0} total={2} onDone={done} onSelectAll={all} onDelete={remove} />}>
                <button type="button">Row</button>
            </SidebarSection>,
        );
        expect(screen.queryByText("Chats")).toBeNull();
        expect(screen.getByRole("status")).toHaveTextContent("0 selected");
        expect(button("Delete")).toBeDisabled();
        fireEvent.click(button("Select all"));
        expect(all).toHaveBeenCalled();
        fireEvent.keyDown(button("Row"), { key: "Escape" });
        expect(done).toHaveBeenCalledTimes(1);
        rerender(
            <SidebarSection title="Chats" selectBar={<SidebarSelectBar count={2} total={2} onDone={done} onSelectAll={all} onDelete={remove} labels={{ done: "Fertig" }} />}>
                <button type="button">Row</button>
            </SidebarSection>,
        );
        expect(screen.queryByRole("button", { name: "Select all" })).toBeNull();
        fireEvent.click(button("Delete"));
        expect(remove).toHaveBeenCalled();
        expect(button("Fertig")).toBeInTheDocument();
    });
});

describe("NoticeStack", () => {
    const lost: Notice = { id: "c", tone: "error", title: "Connection lost" };
    const download: Notice = { id: "d", title: "Downloading", progress: 10 };
    const key: Notice = { id: "k", tone: "warning", title: "A key is wanted" };

    it("shows the worst on top, and the others once pressed; Escape closes them", () => {
        render(<NoticeStack notices={[lost, download, key]} />);
        expect(screen.getAllByRole("listitem")).toHaveLength(1);
        expect(screen.getByRole("listitem")).toHaveTextContent("Connection lost");
        fireEvent.click(button("2 more"));
        expect(screen.getAllByRole("listitem").map((item) => item.getAttribute("data-tone"))).toEqual(["error", "warning", "neutral"]);
        fireEvent.keyDown(button("Show less"), { key: "Escape" });
        expect(screen.getAllByRole("listitem")).toHaveLength(1);
    });

    it("says each once, not every tick of its progress", () => {
        const { rerender } = render(<NoticeStack notices={[download]} />);
        expect(screen.getByRole("status")).toHaveTextContent("Downloading");
        rerender(<NoticeStack notices={[download, lost]} />);
        expect(screen.getByRole("alert")).toHaveTextContent("Connection lost");
        rerender(<NoticeStack notices={[{ ...download, progress: 50 }, lost]} />);
        expect(screen.getByRole("status")).toHaveTextContent("Downloading");
        expect(screen.getByRole("status")).not.toHaveTextContent("50");
    });

    it("keeps a notice while it leaves, then lets it go, and dismisses through the host", () => {
        vi.useFakeTimers();
        const dismiss = vi.fn();
        const { rerender } = render(<NoticeStack notices={[{ ...key, onDismiss: dismiss }]} />);
        fireEvent.click(button("Dismiss"));
        expect(dismiss).toHaveBeenCalled();
        act(() => { vi.advanceTimersByTime(60_000); });
        expect(screen.getByRole("listitem")).toBeInTheDocument();
        rerender(<NoticeStack notices={[]} />);
        expect(screen.getByRole("listitem", { hidden: true })).toHaveAttribute("data-leaving");
        act(() => { vi.advanceTimersByTime(200); });
        expect(screen.queryByRole("listitem", { hidden: true })).toBeNull();
    });
});
