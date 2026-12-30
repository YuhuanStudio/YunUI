"use client";

// The shell of an app: the sidebar, a top bar of capsules floating over the page, one scroller, and at the foot what
// is still so (notices) above a status bar.
import * as React from "react";
import { Menu, PanelLeftOpen } from "lucide-react";
import { cn } from "../lib/cn";
import { useScrollableTabStop } from "../lib/hooks";
import { useOpenState } from "../lib/lazy-overlay";
import { watchSizes } from "../lib/quiet-resize";
import { IconButton } from "../primitives/icon-button";
import { SkipLink } from "../primitives/skip-link";
import { Toolbar } from "../primitives/toolbar";
import { ToolbarPriority } from "../lib/toolbar-priority";

/** What the shell hands to a sidebar given as a function: spread it on `Sidebar`. */
export interface AppShellDrawer {
    isOpen: boolean;
    onClose: () => void;
    collapsed: boolean;
    collapseMode: "offcanvas" | "rail";
    onToggleCollapse: () => void;
    /** Keeps the sidebar clear of notches and the home indicator. */
    className: string;
}

export interface AppShellProps {
    /** A `Sidebar` with its fixed layout, best as `(drawer) => <Sidebar {...drawer} … />`. */
    sidebar?: React.ReactNode | ((drawer: AppShellDrawer) => React.ReactNode);
    /** The start of the top bar: a breadcrumb, a title, a state. Each child is a capsule of its own and truncates. */
    topStart?: React.ReactNode;
    /**
     * The end of the top bar: the children of a capsule `Toolbar`. `ToolbarItem`s move into "More" when there is no
     * room; other elements stay.
     */
    topEnd?: React.ReactNode;
    /** Floats at the foot; a `StatusPillBar` is common. Hidden while the on-screen keyboard is up. */
    statusBar?: React.ReactNode;
    /** Stacked above the status bar: a `NoticeStack`. */
    notices?: React.ReactNode;
    children?: React.ReactNode;
    /** The widest the content gets, centred. @defaultValue "72rem" */
    contentMaxWidth?: number | string;
    /** `div` where the shell stands inside a page that has a `main` of its own. @defaultValue "main" */
    mainAs?: "main" | "div";
    /** Room at the sides and under the content. @defaultValue "1rem", "1.5rem" from 1024px */
    contentPadding?: number | string;
    /** The drawer of a phone, when the host holds it. */
    drawerOpen?: boolean;
    onDrawerOpenChange?: (open: boolean) => void;
    /** The sidebar put away on a wide screen, when the host holds it. */
    collapsed?: boolean;
    /** @defaultValue false */
    defaultCollapsed?: boolean;
    onCollapsedChange?: (collapsed: boolean) => void;
    /** As on `Sidebar`. @defaultValue "offcanvas" */
    collapseMode?: "offcanvas" | "rail";
    /** A dot or a count on the menu button. */
    menuBadge?: boolean | number;
    menuBadgeLabel?: string;
    /** @defaultValue "Open menu" */
    menuLabel?: string;
    /** On the button that brings a put-away sidebar back. @defaultValue "Show sidebar" */
    expandLabel?: string;
    /** Name of the tools at the end of the top bar. @defaultValue "Tools" */
    toolsLabel?: string;
    /** @defaultValue "More" */
    moreLabel?: string;
    /** As `SkipLink`'s words. */
    skipLabel?: string;
    /** The id of the main part, for the skip link. @defaultValue "main-content" */
    mainId?: string;
    className?: string;
}

const EDITABLE = "input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit]), textarea, [contenteditable=true], [contenteditable='']";

/** True while an on-screen keyboard takes a good part of the screen. */
function useKeyboardUp() {
    const [up, setUp] = React.useState(false);
    React.useEffect(() => {
        const view = window.visualViewport;
        if (!view) return;
        let width = view.width;
        let tallest = view.height * view.scale;
        const look = () => {
            // a turned phone starts over
            if (Math.abs(view.width - width) > 1 && view.scale === 1) {
                width = view.width;
                tallest = 0;
            }
            const height = view.height * view.scale;
            tallest = Math.max(tallest, height);
            setUp(tallest - height > 150 && !!document.activeElement?.matches(EDITABLE));
        };
        view.addEventListener("resize", look);
        document.addEventListener("focusin", look);
        document.addEventListener("focusout", look);
        return () => {
            view.removeEventListener("resize", look);
            document.removeEventListener("focusin", look);
            document.removeEventListener("focusout", look);
        };
    }, []);
    return up;
}

/** The parts of a slot given as a fragment, so that each gets a capsule of its own. */
const parts = (node: React.ReactNode): React.ReactNode =>
    React.isValidElement<{ children?: React.ReactNode }>(node) && node.type === React.Fragment ? node.props.children : node;

const capsule = "pointer-events-auto rounded-full border border-border bg-popover shadow-raised";

export function AppShell({
    sidebar, topStart, topEnd, statusBar, notices, children, mainAs: Main = "main", contentMaxWidth = "72rem", contentPadding,
    drawerOpen: askedDrawer, onDrawerOpenChange, collapsed: askedCollapsed, defaultCollapsed, onCollapsedChange,
    collapseMode = "offcanvas", menuBadge, menuBadgeLabel, menuLabel = "Open menu", expandLabel = "Show sidebar",
    toolsLabel = "Tools", moreLabel, skipLabel, mainId = "main-content", className,
}: AppShellProps) {
    const [drawer, setDrawer] = useOpenState(askedDrawer, false, onDrawerOpenChange);
    const [collapsed, setCollapsed, toggle] = useOpenState(askedCollapsed, defaultCollapsed, onCollapsedChange);
    const keyboard = useKeyboardUp();
    const root = React.useRef<HTMLDivElement>(null);
    const page = React.useRef<HTMLElement>(null);
    // a page of words alone has nothing to focus: the page itself is then what the arrow keys scroll
    const pageStop = useScrollableTabStop(page, "y");
    const foot = React.useRef<HTMLDivElement>(null);
    const hasSidebar = !!sidebar;
    const away = hasSidebar && collapsed && collapseMode === "offcanvas";
    const rail = hasSidebar && collapsed && collapseMode === "rail";
    const wideBar = topStart != null || topEnd != null || away;
    const bar = wideBar || hasSidebar;

    // What the foot takes, for the room under the content. It moves nothing on the first picture but that room.
    React.useLayoutEffect(() => {
        const node = foot.current;
        if (!node || typeof ResizeObserver === "undefined") return;
        return watchSizes([node], () => root.current?.style.setProperty("--app-bottom", `${node.offsetHeight}px`));
    }, []);

    const beside = !hasSidebar || away ? "" : rail ? "lg:start-[4.125rem]" : "lg:start-64";

    return (
        <div
            ref={root}
            data-yunui="app-shell"
            data-keyboard={keyboard || undefined}
            style={{ "--yunui-dt-bar-top": "var(--app-top)" } as React.CSSProperties}
            className={cn(
                "relative h-dvh w-full overflow-hidden bg-background text-foreground",
                statusBar != null ? "[--app-bottom:calc(env(safe-area-inset-bottom)+2.75rem)]" : "[--app-bottom:env(safe-area-inset-bottom)]",
                bar
                    ? "[--app-top:calc(max(0.75rem,env(safe-area-inset-top))+3rem)] pointer-coarse:[--app-top:calc(max(0.75rem,env(safe-area-inset-top))+3.5rem)]"
                    : "[--app-top:env(safe-area-inset-top)]",
                !wideBar && "lg:[--app-top:env(safe-area-inset-top)]!",
                className,
            )}
        >
            <SkipLink href={`#${mainId}`}>{skipLabel}</SkipLink>
            {typeof sidebar === "function"
                ? sidebar({
                      isOpen: drawer,
                      onClose: () => setDrawer(false),
                      collapsed,
                      collapseMode,
                      onToggleCollapse: toggle,
                      className: "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] ps-[env(safe-area-inset-left)]",
                  })
                : sidebar}
            {bar && (
                <header
                    className={cn(
                        "pointer-events-none absolute end-0 start-0 top-0 z-30 flex items-center gap-2 pe-[max(0.75rem,env(safe-area-inset-right))] ps-[max(0.75rem,env(safe-area-inset-left))] pt-[max(0.75rem,env(safe-area-inset-top))]",
                        beside,
                        !wideBar && "lg:hidden",
                    )}
                >
                    {hasSidebar && (
                        <span className={cn(capsule, "inline-flex shrink-0 lg:hidden")}>
                            <IconButton icon={<Menu />} label={menuLabel} badge={menuBadge} badgeLabel={menuBadgeLabel} onClick={() => setDrawer(true)} className="pointer-coarse:size-11" />
                        </span>
                    )}
                    {away && (
                        <span className={cn(capsule, "inline-flex shrink-0 max-lg:hidden")}>
                            <IconButton icon={<PanelLeftOpen />} label={expandLabel} onClick={() => setCollapsed(false)} className="pointer-coarse:size-11" />
                        </span>
                    )}
                    {/* keeps 10rem for its words before the tools start to fold */}
                    <div className={cn("flex min-w-0 flex-[1_1_0] items-center gap-2", topStart != null && "min-w-40")}>
                        {React.Children.toArray(parts(topStart)).map((child, at) => (
                            <div
                                key={React.isValidElement(child) && child.key != null ? child.key : at}
                                className={cn(capsule, "flex h-9 min-w-0 items-center gap-1 overflow-hidden whitespace-nowrap px-3 text-ui empty:hidden pointer-coarse:h-11 [&:has(>button,>a)]:shrink-0 [&:has(>button,>a)]:px-2.5")}
                            >
                                {typeof child === "string" ? <span className="truncate font-medium">{child}</span> : child}
                            </div>
                        ))}
                    </div>
                    {topEnd != null && (
                        <ToolbarPriority.Provider value={0}>
                            <Toolbar surface="capsules" label={toolsLabel} moreLabel={moreLabel} className="min-w-0">
                                {parts(topEnd)}
                            </Toolbar>
                        </ToolbarPriority.Provider>
                    )}
                </header>
            )}
            <Main
                ref={page as React.Ref<HTMLDivElement>}
                id={mainId}
                tabIndex={pageStop ?? -1}
                className={cn("yunui-app-scroll h-full overflow-y-auto overflow-x-hidden overscroll-contain focus-ring-inset", hasSidebar && !away && (rail ? "lg:ps-[4.125rem]" : "lg:ps-64"))}
            >
                <div className="flex min-h-full flex-col pt-(--app-top) pb-(--app-bottom)">
                    <div
                        data-yunui="app-content"
                        style={{ maxWidth: contentMaxWidth, ...(contentPadding !== undefined && { paddingInline: contentPadding, paddingBottom: contentPadding }) }}
                        className="mx-auto w-full min-w-0 flex-1 px-4 pb-4 lg:px-6 lg:pb-6"
                    >
                        {children}
                    </div>
                </div>
            </Main>
            <div
                ref={foot}
                className={cn(
                    "pointer-events-none absolute bottom-0 end-0 start-0 z-30 flex flex-col items-center gap-2 pe-[env(safe-area-inset-right)] ps-[env(safe-area-inset-left)] pb-[env(safe-area-inset-bottom)]",
                    beside,
                )}
            >
                {notices != null && <div className="pointer-events-auto w-full px-3 pb-1 empty:hidden">{notices}</div>}
                {statusBar != null && <footer className={cn("pointer-events-auto flex max-w-full justify-center", keyboard && "hidden")}>{statusBar}</footer>}
            </div>
        </div>
    );
}
