"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { ChevronRight } from "lucide-react";
import { cn } from "../lib/cn";
import { panelClass, rowHeadingClass } from "./parts";

/** Radix DropdownMenu root — a contextual actions menu. Compose with DropdownMenu* parts. */
export const DropdownMenu = DropdownMenuPrimitive.Root;
/** Element that opens the dropdown menu. */
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
/** Groups related menu items. */
export const DropdownMenuGroup = DropdownMenuPrimitive.Group;
/** Portals menu content into the document body. */
export const DropdownMenuPortal = DropdownMenuPrimitive.Portal;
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
>(({ className, sideOffset = 4, ...props }, ref) => (
    <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
            ref={ref}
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
));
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
