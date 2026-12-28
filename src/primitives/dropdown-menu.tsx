"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Slot } from "@radix-ui/react-slot";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { cn } from "../lib/cn";
import { isComposingKey } from "../lib/composing";
import { chain, ElementProxy, plainChild, useKeptRef, useLatch, useOpenState, useSlotted } from "../lib/lazy-overlay";
import { PageShield } from "../lib/page-shield";
import { fromProps, panels } from "../lib/shut-parts";
import { IconAction, panelClass, rowHeadingClass, searchFieldClass, searchRowClass } from "./parts";

type RootProps = React.ComponentProps<typeof DropdownMenuPrimitive.Root>;
type Menu = {
    open: boolean;
    setOpen: (open: boolean) => void;
    toggle: () => void;
    trigger: React.RefObject<HTMLButtonElement | null>;
    triggerId: string;
    contentId: string;
    modal: boolean | undefined;
    dir: RootProps["dir"];
    /**
     * True while the trigger has the focus: the Radix root has to be listening before a key opens the menu. False once
     * a shut trigger has lost it, which lets the root go again; null before either.
     */
    warm: boolean | null;
    setWarm: (warm: boolean) => void;
    /** The last thing that reached the trigger was a key. */
    keyed: React.RefObject<boolean>;
    /** Set below the Radix root, once it is built: the parts there are Radix's own. */
    hosted: boolean;
};
const MenuContext = React.createContext<Menu | null>(null);
function useMenuContext(part: string) {
    const menu = React.useContext(MenuContext);
    if (!menu) throw new Error(`\`${part}\` must be used within \`DropdownMenu\``);
    return menu;
}

/** The root of a contextual actions menu. Compose with DropdownMenu* parts. A shut menu costs no more than its trigger. */
export function DropdownMenu({ children, open: openProp, defaultOpen, onOpenChange, modal = true, dir }: RootProps) {
    const [open, setOpen, toggle] = useOpenState(openProp, defaultOpen, onOpenChange);
    const trigger = React.useRef<HTMLButtonElement>(null);
    const [warm, setWarm] = React.useState<boolean | null>(null);
    const keyed = React.useRef(false);
    const triggerId = `radix-${React.useId()}`;
    const contentId = `radix-${React.useId()}`;
    const element = (
        <MenuContext.Provider value={{ open, setOpen, toggle, trigger, triggerId, contentId, modal, dir, warm, setWarm, keyed, hosted: false }}>
            {children}
        </MenuContext.Provider>
    );
    // Shut, nobody at its trigger, and the trigger would be drawn as it was: the last element again, so nothing below
    // is visited. What the menu holds is not drawn while shut; opening it draws from what the host said last.
    const shut = !open && warm !== true;
    const last = React.useRef<{ children: React.ReactNode; element: React.ReactElement; modal: boolean; dir: RootProps["dir"]; warm: boolean | null } | null>(null);
    const kept = last.current;
    if (shut && kept && kept.modal === modal && kept.dir === dir && kept.warm === warm && sameShut(kept.children, children)) return kept.element;
    last.current = shut ? { children, element, modal, dir, warm } : null;
    return element;
}

/**
 * Whether a shut menu would draw its trigger the same from `b` as from `a`. Only what can be read here counts as the
 * same: plain values, the library's own buttons and DOM elements. A handler must be the very same function, and an
 * object, or a component of the host's that might read what changed elsewhere, is always drawn again.
 */
function sameShut(a: React.ReactNode, b: React.ReactNode): boolean {
    if (Object.is(a, b)) return typeof a !== "object" || a === null || React.isValidElement(a);
    if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameShut(item, b[i]));
    if (!React.isValidElement<Record<string, unknown>>(a) || !React.isValidElement<Record<string, unknown>>(b) || a.type !== b.type || a.key !== b.key) return false;
    // the panel: nothing of it is there while shut, unless it was told to stay
    if (typeof a.type === "object" && panels.has(a.type)) return !a.props.forceMount && !b.props.forceMount;
    if (typeof a.type !== "string" && !fromProps.has(a.type as object)) return false;
    const names = Object.keys(a.props);
    if (names.length !== Object.keys(b.props).length) return false;
    return names.every((name) => {
        const was = a.props[name];
        const is = b.props[name];
        if (name === "children") return sameShut(was as React.ReactNode, is as React.ReactNode);
        return Object.is(was, is) && (typeof was !== "object" || was === null || name === "ref");
    });
}

/** The Radix root, beside the trigger. It starts shut and opens a moment later, so that it is listening when it does. */
function MenuHost({ menu, children }: { menu: Menu; children: React.ReactNode }) {
    const [ready, setReady] = React.useState(false);
    React.useEffect(() => {
        // Opened by a key that came before the root did (the focus was there before the page woke): Radix reads the
        // keyboard from the document to choose the first item, so it is told now, while it is listening and still shut.
        if (menu.open && menu.keyed.current) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Unidentified" }));
        setReady(true);
    }, []);
    return (
        <DropdownMenuPrimitive.Root open={ready && menu.open} onOpenChange={menu.setOpen} modal={menu.modal} dir={menu.dir}>
            <DropdownMenuPrimitive.Trigger asChild>
                <ElementProxy element={menu.trigger} />
            </DropdownMenuPrimitive.Trigger>
            <MenuContext.Provider value={{ ...menu, hosted: true }}>{children}</MenuContext.Provider>
        </DropdownMenuPrimitive.Root>
    );
}

/**
 * Whether this part has to build the Radix root itself, and the menu to build it from. `menu` is null when there is
 * one already, or none of ours at all (Radix then says what is wrong). Nothing is built until the menu is open, the
 * trigger has had the focus, or `force`.
 */
function useHost(force: boolean | undefined) {
    const context = React.useContext(MenuContext);
    const menu = context && !context.hosted ? context : null;
    const wanted = useLatch(!!menu && (menu.open || !!menu.warm || !!force), menu?.warm === false);
    return { context, menu, wanted };
}

/** Element that opens the dropdown menu. */
export const DropdownMenuTrigger = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Trigger>
>(({ asChild, disabled = false, ...props }, ref) => {
    fromProps.add(DropdownMenuTrigger);
    const menu = useMenuContext("DropdownMenuTrigger");
    const child = asChild ? plainChild(props.children) : null;
    const kept = useKeptRef(menu.trigger, ref);
    const own = {
        type: "button" as const,
        id: menu.triggerId,
        "aria-haspopup": "menu" as const,
        "aria-expanded": menu.open,
        "aria-controls": menu.open ? menu.contentId : undefined,
        "data-state": menu.open ? "open" : "closed",
        "data-disabled": disabled ? "" : undefined,
        disabled,
        ...props,
        onPointerDown: chain(props.onPointerDown, (event: React.PointerEvent) => {
            menu.keyed.current = false;
            if (!disabled && event.button === 0 && event.ctrlKey === false) {
                // opening: the trigger does not take the focus, the content does
                if (!menu.open) event.preventDefault();
                menu.toggle();
            }
        }),
        onKeyDown: chain(props.onKeyDown, (event: React.KeyboardEvent) => {
            if (disabled) return;
            menu.keyed.current = true;
            if (["Enter", " "].includes(event.key)) menu.toggle();
            if (event.key === "ArrowDown") menu.setOpen(true);
            if (["Enter", " ", "ArrowDown"].includes(event.key)) event.preventDefault();
        }),
        onFocus: (event: React.FocusEvent<HTMLButtonElement>) => {
            props.onFocus?.(event);
            menu.setWarm(true);
        },
        onBlur: (event: React.FocusEvent<HTMLButtonElement>) => {
            props.onBlur?.(event);
            if (!menu.open) menu.setWarm(false);
        },
    };
    const element = useSlotted(child, own, kept);
    if (element) return element;
    const Comp = asChild ? Slot : "button";
    return <Comp {...own} ref={kept} />;
});
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";

// =====================================================
// TEXT FIELDS IN A MENU
// A menu takes every letter for its type-ahead and every pointer move for its highlight, and both move the focus to
// an item: whoever was typing in a field inside the menu lost it. With a field focused, those keys stay the field's
// and the items of that menu leave the focus alone (CSS still draws the one under the pointer).
// =====================================================

const MENU = "[data-radix-menu-content]";
const ITEMS = '[role^="menuitem"]:not([data-disabled])';

const isField = (el: EventTarget | null): el is HTMLElement =>
    el instanceof HTMLElement && (el.isContentEditable || el.tagName === "TEXTAREA" || el.tagName === "SELECT"
        || (el.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset|range|color|file)$/.test((el as HTMLInputElement).type)));

/**
 * A menu that has closed gives the focus back to its trigger once it is gone. By then another menu may be open with the
 * focus in it (two pressed quickly after each other), and taking it from there would close that one.
 */
function leaveOtherMenu(event: Event) {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    const other = active?.closest(MENU);
    if (other && other !== event.target) event.preventDefault();
}

/** The menu whose text field has the focus. A shadow root has a focus of its own. */
function typingIn(near: Element) {
    const active = (near.getRootNode() as Document | ShadowRoot).activeElement;
    return isField(active) ? active.closest(MENU) : null;
}

/** The menu's own items, without the way back of a submenu that stands in its menu's place. */
const itemsOf = (menu: Element) => Array.from(menu.querySelectorAll<HTMLElement>(ITEMS)).filter((item) => item.closest(MENU) === menu && !item.hasAttribute("data-yunui-menu-back"));

function menuKeys(event: React.KeyboardEvent<HTMLElement>) {
    const target = event.target;
    const menu = event.currentTarget;
    if (!isField(target) || target.closest(MENU) !== menu || event.key === "Escape" || event.key === "Tab") return;
    if (event.key === "ArrowDown" || (event.key === "ArrowUp" && target.tagName !== "TEXTAREA")) {
        if (event.defaultPrevented || target.tagName === "TEXTAREA") return;
        const items = itemsOf(menu);
        event.preventDefault();
        items[event.key === "ArrowDown" ? 0 : items.length - 1]?.focus();
        return;
    }
    // in an empty field the side arrows still open and shut a submenu
    if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && !(target as HTMLInputElement).value) return;
    // Radix skips its own handler for an event marked as handled; the browser's default, the typing, goes on.
    event.defaultPrevented = true;
}

/** ArrowUp on the first item goes back to the search row, before the menu's own arrows see the key. */
function backToSearch(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key !== "ArrowUp") return;
    const menu = event.currentTarget;
    const field = menu.querySelector<HTMLInputElement>("[data-yunui-menu-search] input");
    if (!field || field.closest(MENU) !== menu || itemsOf(menu)[0] !== event.target) return;
    event.preventDefault();
    event.stopPropagation();
    field.focus();
}

// Radix moves through a menu by watching `document.activeElement`, which in a shadow root is the host whatever item
// has the focus: every move ran on to the last item. There the arrows and the first focus are done here.
const inShadow = (el: Node) => typeof ShadowRoot !== "undefined" && el.getRootNode() instanceof ShadowRoot;

function shadowArrows(event: React.KeyboardEvent<HTMLElement>) {
    const menu = event.currentTarget;
    if (!inShadow(menu) || isField(event.target)) return;
    const target = event.target as HTMLElement;
    if (target.closest(MENU) !== menu) return;
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    const end = event.key === "Home" || event.key === "PageUp" ? 0 : event.key === "End" || event.key === "PageDown" ? -1 : null;
    if (!step && end === null) return;
    // the way back of a submenu in its menu's place is walked to like any row
    const items = Array.from(menu.querySelectorAll<HTMLElement>(ITEMS)).filter((item) => item.closest(MENU) === menu);
    const at = items.indexOf(target);
    const next = end !== null ? items.at(end) : at < 0 ? items.at(step > 0 ? 0 : -1) : items[Math.max(0, Math.min(items.length - 1, at + step))];
    event.preventDefault();
    event.stopPropagation();
    next?.focus();
}

/** Radix's own first focus, done here inside a shadow root. `keyed`: the menu was opened by a key. */
const shadowEntry = (keyed: boolean | undefined) => (event: Event) => {
    const menu = event.currentTarget as HTMLElement;
    if (!inShadow(menu)) return;
    event.preventDefault();
    if (keyed) itemsOf(menu)[0]?.focus({ preventScroll: true });
};

/** For a row: a mouse over it does not take the focus from a field in the same menu. */
function keepField(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const menu = typingIn(event.currentTarget);
    if (menu && menu === event.currentTarget.closest(MENU)) event.preventDefault();
}

/** Groups related menu items. */
export const DropdownMenuGroup = DropdownMenuPrimitive.Group;
/** Portals menu content into the document body. */
export function DropdownMenuPortal(props: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
    const { menu, wanted } = useHost(props.forceMount);
    if (menu && !wanted) return null;
    const portal = <DropdownMenuPrimitive.Portal {...props} />;
    return menu ? <MenuHost menu={menu}>{portal}</MenuHost> : portal;
}
const SubContext = React.createContext<((open: boolean) => void) | null>(null);
/** Wraps a nested submenu (use with DropdownMenuSubTrigger/SubContent). */
export function DropdownMenuSub({ open: openProp, defaultOpen, onOpenChange, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
    const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
    return (
        <SubContext.Provider value={setOpen}>
            <DropdownMenuPrimitive.Sub {...props} open={open} onOpenChange={setOpen} />
        </SubContext.Provider>
    );
}

// =====================================================
// A SUBMENU WITH NO ROOM BESIDE ITS MENU
// On a phone there is room at neither side and the submenu was cut off at the screen's edge. It then lies over its
// menu instead, at least as large, with a row at the top that goes back.
// =====================================================

const EDGE = 8;

interface InPlace {
    title: string;
    sideOffset: number;
    alignOffset: number;
    width: number;
    height: number;
}

/** Where the submenu `panel` goes when it cannot stand beside its menu; null when it can. */
function placeOver(panel: HTMLElement): InPlace | null {
    const root = panel.getRootNode() as Document | ShadowRoot;
    const trigger = root.getElementById(panel.getAttribute("aria-labelledby") ?? "");
    const menu = trigger?.closest<HTMLElement>(MENU);
    if (!trigger || !menu) return null;
    const screen = document.documentElement.clientWidth;
    const at = menu.getBoundingClientRect();
    const row = trigger.getBoundingClientRect();
    if (at.right + panel.offsetWidth + EDGE <= screen || at.left - panel.offsetWidth - EDGE >= 0) return null;
    // the menu may still be growing into place: distances are read back to its full size
    const grown = at.width / menu.offsetWidth || 1;
    const settled = at.left - (menu.offsetWidth - at.width) / 2;
    const width = Math.min(Math.max(menu.offsetWidth, panel.offsetWidth), screen - 2 * EDGE);
    const move = Math.max(EDGE, Math.min(settled, screen - EDGE - width)) - settled;
    const rtl = getComputedStyle(panel).direction === "rtl";
    const before = (row.left - at.left) / grown;
    return {
        title: trigger.textContent ?? "",
        // the side the panel is given is kept: these move it from beside the row to over the menu
        sideOffset: rtl ? before - width - move : move - before - trigger.offsetWidth,
        alignOffset: (at.top - row.top) / grown,
        width,
        height: menu.offsetHeight,
    };
}
/** Groups DropdownMenuRadioItems into a single-choice set. */
export const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;

/** Item that opens a nested submenu. `inset` adds left padding to line up with rows that have an icon. */
export const DropdownMenuSubTrigger = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.SubTrigger>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
        inset?: boolean;
    }
>(({ className, inset, children, onPointerMove, onPointerDown, onKeyDown, ...props }, ref) => {
    const keyed = React.useContext(MenuContext)?.keyed;
    return (
    <DropdownMenuPrimitive.SubTrigger
        ref={ref}
        className={cn(
            "dropdown-item min-h-8 cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50 data-[state=open]:bg-hover data-[state=open]:text-foreground [&_svg]:shrink-0",
            inset && "pl-9",
            className
        )}
        {...props}
        onKeyDown={chain(onKeyDown, () => { if (keyed) keyed.current = true; })}
        onPointerDown={chain(onPointerDown, () => { if (keyed) keyed.current = false; })}
        // its own submenu is being typed in: the pointer resting here must not take the focus back
        onPointerMove={chain(onPointerMove, (event: React.PointerEvent<HTMLDivElement>) => {
            const menu = typingIn(event.currentTarget);
            if (menu && menu.id === event.currentTarget.getAttribute("aria-controls")) event.preventDefault();
        })}
    >
        {children}
        <ChevronRight aria-hidden className="ml-auto size-3.5 text-muted-foreground rtl:-scale-x-100" />
    </DropdownMenuPrimitive.SubTrigger>
    );
});
DropdownMenuSubTrigger.displayName = DropdownMenuPrimitive.SubTrigger.displayName;

/** The panel for a nested submenu. Where there is no room beside its menu it takes the menu's place. */
export const DropdownMenuSubContent = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.SubContent>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent> & {
        /** Name of the row that goes back, when the submenu stands in its menu's place. @defaultValue "Back" */
        backLabel?: string;
    }
>(({ className, children, style, backLabel = "Back", sideOffset, alignOffset, onKeyDown, onKeyDownCapture, onEscapeKeyDown, ...props }, ref) => {
    const setOpen = React.useContext(SubContext);
    const keyed = React.useContext(MenuContext)?.keyed;
    const [panel, setPanel] = React.useState<HTMLDivElement | null>(null);
    const [over, setOver] = React.useState<InPlace | null>(null);
    const take = React.useCallback((node: HTMLDivElement | null) => {
        setPanel(node);
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
    }, [ref]);
    React.useLayoutEffect(() => {
        setOver(panel ? placeOver(panel) : null);
    }, [panel]);
    // in the menu's place the focus starts on the first item, so that it is read out; a search row takes it itself
    React.useEffect(() => {
        if (!over || !panel || panel.querySelector("[data-yunui-menu-search]")) return;
        const timer = setTimeout(() => itemsOf(panel)[0]?.focus({ preventScroll: true }), 0);
        return () => clearTimeout(timer);
    }, [over, panel]);
    const back = () => {
        const id = panel?.getAttribute("aria-labelledby");
        const trigger = id ? (panel!.getRootNode() as Document | ShadowRoot).getElementById(id) : null;
        trigger?.focus({ preventScroll: true });
        setOpen?.(false);
    };
    return (
        <DropdownMenuPrimitive.SubContent
            ref={take}
            className={cn(
                panelClass,
                "min-w-40 p-1 motion-pop",
                className,
                over && "overflow-y-auto"
            )}
            data-yunui-menu-over={over ? "" : undefined}
            sideOffset={over ? over.sideOffset : sideOffset}
            alignOffset={over ? over.alignOffset : alignOffset}
            style={over ? { ...style, width: over.width, minWidth: over.width, maxWidth: over.width, minHeight: over.height, maxHeight: "var(--radix-dropdown-menu-content-available-height)" } : style}
            {...{ onEntryFocus: (event: Event) => shadowEntry(keyed?.current)(event) }}
            {...props}
            onKeyDown={chain(onKeyDown, menuKeys)}
            onKeyDownCapture={chain(onKeyDownCapture, chain(backToSearch, shadowArrows))}
            // Escape goes back one menu here; beside its menu it shuts them all, as ever
            onEscapeKeyDown={chain(onEscapeKeyDown, (event: KeyboardEvent) => {
                if (!over || !setOpen) return;
                event.preventDefault();
                back();
            })}
        >
            {over && (
                <DropdownMenuPrimitive.Item
                    data-yunui-menu-back=""
                    aria-label={backLabel}
                    textValue={backLabel}
                    className="dropdown-item mb-1 min-h-8 cursor-default select-none text-muted-foreground outline-none"
                    onSelect={(event) => {
                        event.preventDefault();
                        back();
                    }}
                >
                    <ChevronLeft aria-hidden className="size-3.5 shrink-0 rtl:-scale-x-100" />
                    <span className="min-w-0 truncate">{over.title}</span>
                </DropdownMenuPrimitive.Item>
            )}
            {children}
        </DropdownMenuPrimitive.SubContent>
    );
});
DropdownMenuSubContent.displayName = DropdownMenuPrimitive.SubContent.displayName;

/** Animated dropdown menu panel holding the items, portalled unless `portal` is false. */
export const DropdownMenuContent = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content> & {
        /**
         * `false` draws the panel where it is written instead of on `<body>`: for a menu inside a fullscreen element
         * or a shadow root. A modal menu then blocks the page the Radix way, without the shield on `<body>`.
         * @defaultValue true
         */
        portal?: boolean;
    }
>(({ className, sideOffset = 4, portal = true, onKeyDown, onKeyDownCapture, onCloseAutoFocus, ...props }, ref) => {
    const { context, menu, wanted } = useHost(props.forceMount);
    panels.add(DropdownMenuContent);
    if (menu && !wanted) return null;
    const panel = (
        <DropdownMenuPrimitive.Content
            ref={ref}
            // the trigger is ours, so these two have to say our names
            id={context?.contentId}
            aria-labelledby={context?.triggerId}
            sideOffset={sideOffset}
            className={cn(
                panelClass,
                "min-w-40 p-1",
                "motion-pop",
                className
            )}
            {...{ onEntryFocus: (event: Event) => shadowEntry(context?.keyed.current)(event) }}
            {...props}
            onCloseAutoFocus={chain(onCloseAutoFocus, leaveOtherMenu)}
            onKeyDown={chain(onKeyDown, menuKeys)}
            onKeyDownCapture={chain(onKeyDownCapture, chain(backToSearch, shadowArrows))}
        />
    );
    const content = portal ? (
        <>
            {context?.open && context.modal && <PageShield />}
            <DropdownMenuPrimitive.Portal>{panel}</DropdownMenuPrimitive.Portal>
        </>
    ) : panel;
    return menu ? <MenuHost menu={menu}>{content}</MenuHost> : content;
});
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

/** A clickable menu action. `inset` adds left padding to line up with rows that have an icon. */
export const DropdownMenuItem = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.Item>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
        /** Indent to align with checkbox/radio items. */
        inset?: boolean;
    }
>(({ className, inset, onPointerMove, onPointerLeave, ...props }, ref) => (
    <DropdownMenuPrimitive.Item
        ref={ref}
        className={cn(
            "dropdown-item min-h-8 cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:shrink-0",
            inset && "pl-9",
            className
        )}
        {...props}
        onPointerMove={chain(onPointerMove, keepField)}
        onPointerLeave={chain(onPointerLeave, keepField)}
    />
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

/** A toggleable menu item marked by the line at its left when `checked`. */
export const DropdownMenuCheckboxItem = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.CheckboxItem>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, onPointerMove, onPointerLeave, ...props }, ref) => (
    <DropdownMenuPrimitive.CheckboxItem
        ref={ref}
        className={cn(
            "dropdown-item min-h-8 cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
            className
        )}
        checked={checked}
        {...props}
        onPointerMove={chain(onPointerMove, keepField)}
        onPointerLeave={chain(onPointerLeave, keepField)}
    >
        {children}
    </DropdownMenuPrimitive.CheckboxItem>
));
DropdownMenuCheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName;

/** A single-choice menu item; use inside a DropdownMenuRadioGroup. */
export const DropdownMenuRadioItem = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.RadioItem>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, onPointerMove, onPointerLeave, ...props }, ref) => (
    <DropdownMenuPrimitive.RadioItem
        ref={ref}
        className={cn(
            "dropdown-item min-h-8 cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
            className
        )}
        {...props}
        onPointerMove={chain(onPointerMove, keepField)}
        onPointerLeave={chain(onPointerLeave, keepField)}
    >
        {children}
    </DropdownMenuPrimitive.RadioItem>
));
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;

/** Non-interactive section heading inside the menu. `inset` indents it to line up with rows that have an icon. */
export const DropdownMenuLabel = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.Label>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
        /** Indent to align with checkbox/radio items. */
        inset?: boolean;
    }
>(({ className, inset, ...props }, ref) => (
    <DropdownMenuPrimitive.Label
        ref={ref}
        className={cn(
            rowHeadingClass,
            inset && "pl-9",
            className
        )}
        {...props}
    />
));
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

/** A line between groups of menu items; before a `DropdownMenuLabel`, which brings its own, only the space. */
export const DropdownMenuSeparator = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.Separator>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
    <DropdownMenuPrimitive.Separator
        ref={ref}
        className={cn("row-rule", className)}
        {...props}
    />
));
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

/** Right-aligned keyboard-shortcut hint shown inside a menu item. */
export const DropdownMenuShortcut = ({
    className,
    ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
    return (
        <span
            className={cn("ml-auto pl-6 text-2xs tabular-nums text-muted-foreground", className)}
            {...props}
        />
    );
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";

export interface DropdownMenuSearchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange"> {
    /** The text (controlled). The host filters its items by it. */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** @defaultValue "Search…" and "Clear search" */
    labels?: { search?: string; clear?: string };
}

/**
 * The search row of a searchable menu, first in a `DropdownMenuContent` or `DropdownMenuSubContent`. It takes the
 * focus when the menu opens (`autoFocus={false}` to leave it), ArrowDown and ArrowUp go to the items and Enter takes
 * the first one. The items are the host's: filter them by the text.
 */
export function DropdownMenuSearch({ value, defaultValue = "", onValueChange, labels, className, autoFocus = true, onKeyDown, ...props }: DropdownMenuSearchProps) {
    const [own, setOwn] = React.useState(defaultValue);
    const text = value ?? own;
    const input = React.useRef<HTMLInputElement>(null);
    const set = (next: string) => {
        setOwn(next);
        onValueChange?.(next);
    };
    React.useEffect(() => {
        if (!autoFocus) return;
        // after the menu has taken its own focus
        const timer = setTimeout(() => input.current?.focus({ preventScroll: true }), 0);
        return () => clearTimeout(timer);
    }, [autoFocus]);
    const name = labels?.search ?? "Search…";
    return (
        <div data-yunui-menu-search="" className={cn(searchRowClass, "mx-0.5 mb-1 mt-0.5", className)}>
            <Search size={14} aria-hidden className="shrink-0 text-muted-foreground" />
            <input
                ref={input}
                value={text}
                onChange={(event) => set(event.target.value)}
                placeholder={name}
                aria-label={name}
                autoComplete="off"
                spellCheck={false}
                className={searchFieldClass}
                onKeyDown={chain(onKeyDown, (event: React.KeyboardEvent<HTMLInputElement>) => {
                    if (event.key !== "Enter" || isComposingKey(event)) return;
                    event.preventDefault();
                    const menu = event.currentTarget.closest(MENU);
                    if (menu) itemsOf(menu)[0]?.click();
                })}
                {...props}
            />
            {text && (
                <IconAction label={labels?.clear ?? "Clear search"} onClick={() => { set(""); input.current?.focus(); }}>
                    <X size={13} aria-hidden />
                </IconAction>
            )}
        </div>
    );
}
