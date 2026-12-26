"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Slot } from "@radix-ui/react-slot";
import { ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";
import { chain, ElementProxy, useKeptRef, useLatch, useOpenState } from "../lib/lazy-overlay";
import { PageShield } from "../lib/page-shield";
import { panelClass, rowHeadingClass } from "./parts";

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
    return (
        <MenuContext.Provider value={{ open, setOpen, toggle, trigger, triggerId, contentId, modal, dir, warm, setWarm, keyed, hosted: false }}>
            {children}
        </MenuContext.Provider>
    );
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
    const menu = useMenuContext("DropdownMenuTrigger");
    const Comp = asChild ? Slot : "button";
    return (
        <Comp
            type="button"
            id={menu.triggerId}
            aria-haspopup="menu"
            aria-expanded={menu.open}
            aria-controls={menu.open ? menu.contentId : undefined}
            data-state={menu.open ? "open" : "closed"}
            data-disabled={disabled ? "" : undefined}
            disabled={disabled}
            {...props}
            ref={useKeptRef(menu.trigger, ref)}
            onPointerDown={chain(props.onPointerDown, (event: React.PointerEvent) => {
                menu.keyed.current = false;
                if (!disabled && event.button === 0 && event.ctrlKey === false) {
                    // opening: the trigger does not take the focus, the content does
                    if (!menu.open) event.preventDefault();
                    menu.toggle();
                }
            })}
            onKeyDown={chain(props.onKeyDown, (event: React.KeyboardEvent) => {
                if (disabled) return;
                menu.keyed.current = true;
                if (["Enter", " "].includes(event.key)) menu.toggle();
                if (event.key === "ArrowDown") menu.setOpen(true);
                if (["Enter", " ", "ArrowDown"].includes(event.key)) event.preventDefault();
            })}
            onFocus={(event: React.FocusEvent<HTMLButtonElement>) => {
                props.onFocus?.(event);
                menu.setWarm(true);
            }}
            onBlur={(event: React.FocusEvent<HTMLButtonElement>) => {
                props.onBlur?.(event);
                if (!menu.open) menu.setWarm(false);
            }}
        />
    );
});
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";

/** Groups related menu items. */
export const DropdownMenuGroup = DropdownMenuPrimitive.Group;
/** Portals menu content into the document body. */
export function DropdownMenuPortal(props: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
    const { menu, wanted } = useHost(props.forceMount);
    if (menu && !wanted) return null;
    const portal = <DropdownMenuPrimitive.Portal {...props} />;
    return menu ? <MenuHost menu={menu}>{portal}</MenuHost> : portal;
}
/** Wraps a nested submenu (use with DropdownMenuSubTrigger/SubContent). */
export const DropdownMenuSub = DropdownMenuPrimitive.Sub;
/** Groups DropdownMenuRadioItems into a single-choice set. */
export const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;

/** Item that opens a nested submenu. `inset` adds left padding to line up with rows that have an icon. */
export const DropdownMenuSubTrigger = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.SubTrigger>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
        inset?: boolean;
    }
>(({ className, inset, children, ...props }, ref) => (
    <DropdownMenuPrimitive.SubTrigger
        ref={ref}
        className={cn(
            "flex cursor-default select-none items-center rounded-xl px-2 py-1.5 text-sm outline-none focus:bg-hover focus:text-foreground data-[state=open]:bg-muted",
            inset && "pl-9",
            className
        )}
        {...props}
    >
        {children}
        <ChevronRight className="ml-auto h-4 w-4" />
    </DropdownMenuPrimitive.SubTrigger>
));
DropdownMenuSubTrigger.displayName = DropdownMenuPrimitive.SubTrigger.displayName;

/** The panel for a nested submenu. */
export const DropdownMenuSubContent = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.SubContent>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => (
    <DropdownMenuPrimitive.SubContent
        ref={ref}
        className={cn(
            panelClass,
            "min-w-40 p-1 motion-pop",
            className
        )}
        {...props}
    />
));
DropdownMenuSubContent.displayName = DropdownMenuPrimitive.SubContent.displayName;

/** Portalled, animated dropdown menu panel holding the items. */
export const DropdownMenuContent = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => {
    const { context, menu, wanted } = useHost(props.forceMount);
    if (menu && !wanted) return null;
    const content = (
        <>
        {context?.open && context.modal && <PageShield />}
        <DropdownMenuPrimitive.Portal>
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
                {...props}
            />
        </DropdownMenuPrimitive.Portal>
        </>
    );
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
>(({ className, inset, ...props }, ref) => (
    <DropdownMenuItemInternal
        ref={ref}
        className={cn(
            "dropdown-item cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:shrink-0",
            inset && "pl-9",
            className
        )}
        {...props}
    />
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

const DropdownMenuItemInternal = DropdownMenuPrimitive.Item;

/** A toggleable menu item marked by the line at its left when `checked`. */
export const DropdownMenuCheckboxItem = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.CheckboxItem>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => (
    <DropdownMenuPrimitive.CheckboxItem
        ref={ref}
        className={cn(
            "dropdown-item cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
            className
        )}
        checked={checked}
        {...props}
    >
        {children}
    </DropdownMenuPrimitive.CheckboxItem>
));
DropdownMenuCheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName;

/** A single-choice menu item; use inside a DropdownMenuRadioGroup. */
export const DropdownMenuRadioItem = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.RadioItem>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
    <DropdownMenuPrimitive.RadioItem
        ref={ref}
        className={cn(
            "dropdown-item cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
            className
        )}
        {...props}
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

/** Thin divider between groups of menu items. */
export const DropdownMenuSeparator = React.forwardRef<
    React.ComponentRef<typeof DropdownMenuPrimitive.Separator>,
    React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
    <DropdownMenuPrimitive.Separator
        ref={ref}
        className={cn("-mx-1 my-1 h-px bg-hairline", className)}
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
            className={cn("ml-auto pl-6 text-2xs tracking-wide text-muted-foreground", className)}
            {...props}
        />
    );
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";
