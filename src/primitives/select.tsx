"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "../lib/cn";
import { fieldClass, panelClass, rowHeadingClass } from "./parts";

/**
 * Radix Select root — a styled native-feeling single-select. Compose with Select* parts.
 *
 * Choosing a select (so you never have to guess):
 * - `Select` (this, Radix): the accessible default for a fixed, smallish list of
 *   options authored as JSX (`<SelectItem>`). Best a11y/keyboard support.
 * - `CustomSelect`: data-driven (`options` array) with optional search/icons —
 *   reach for it when options come from data or you need a searchable list.
 * - `Combobox`: data-driven select with a filterable text input (type-ahead),
 *   for longer lists where the user types to narrow.
 * - `SegmentedSelect`: a small inline segmented control (2-5 visible choices),
 *   not a dropdown.
 */
export const Select = SelectPrimitive.Root;
/** Renders the selected value (or placeholder) inside the trigger. */
export const SelectValue = SelectPrimitive.Value;
/** Groups related SelectItems together. */
export const SelectGroup = SelectPrimitive.Group;

/** Button that opens the select dropdown and shows the current value. */
export const SelectTrigger = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> & {
        /** `md` (default) is the 36 px trigger; `sm` is a 28 px compact trigger for dense toolbars. */
        size?: "md" | "sm";
    }
>(({ className, children, size = "md", ...props }, ref) => (
    <SelectPrimitive.Trigger
        ref={ref}
        className={cn(
            // one line: a long value is cut with an ellipsis, never wrapped into a taller box; the chevron keeps its size
            fieldClass({ size }),
            "group/select flex items-center justify-between gap-2 whitespace-nowrap text-left [&>span]:min-w-0 [&>span]:truncate",
            className
        )}
        {...props}
    >
        {children}
        <SelectPrimitive.Icon asChild>
            <ChevronDown aria-hidden className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard) group-data-[state=open]/select:rotate-180 motion-reduce:transition-none" />
        </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

/** Portalled, animated dropdown panel holding the SelectItems. */
export const SelectContent = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", ...props }, ref) => (
    <SelectPrimitive.Portal>
        <SelectPrimitive.Content
            ref={ref}
            position={position}
            className={cn(
                panelClass,
                "relative min-w-32 motion-pop",
                position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
                className
            )}
            {...props}
        >
            <SelectPrimitive.Viewport
                className={cn(
                    "p-1",
                    position === "popper" && "h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width)"
                )}
            >
                {children}
            </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
));
SelectContent.displayName = SelectPrimitive.Content.displayName;

/** A selectable option in the dropdown. The line at its left marks the chosen one. */
export const SelectItem = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Item>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
    <SelectPrimitive.Item
        ref={ref}
        className={cn(
            // Shares the LanguageSwitcher row look: the left accent bar (via
            // data-state=checked) marks the selection — no separate checkmark.
            "dropdown-item w-full cursor-pointer select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
            className
        )}
        {...props}
    >
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
));
SelectItem.displayName = SelectPrimitive.Item.displayName;

/** Non-selectable heading for a group of options. */
export const SelectLabel = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Label>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
    <SelectPrimitive.Label
        ref={ref}
        className={cn(rowHeadingClass, className)}
        {...props}
    />
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;

/** Divider between option groups. */
export const SelectSeparator = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Separator>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
    <SelectPrimitive.Separator
        ref={ref}
        className={cn("-mx-1 my-1 h-px bg-border", className)}
        {...props}
    />
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

/**
 * Auto-scroll affordance shown at the top of a long, scrollable list.
 * @deprecated `SelectContent` scrolls by itself. It puts its children inside the scrolling viewport,
 * where this button does not work: it has no place to go. Do not use it.
 */
export const SelectScrollUpButton = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.ScrollUpButton>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
    <SelectPrimitive.ScrollUpButton
        ref={ref}
        className={cn("flex cursor-default items-center justify-center py-1", className)}
        {...props}
    >
        <ChevronUp className="h-4 w-4" />
    </SelectPrimitive.ScrollUpButton>
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;

/**
 * Auto-scroll affordance shown at the bottom of a long, scrollable list.
 * @deprecated `SelectContent` scrolls by itself. It puts its children inside the scrolling viewport,
 * where this button does not work: it has no place to go. Do not use it.
 */
export const SelectScrollDownButton = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.ScrollDownButton>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
    <SelectPrimitive.ScrollDownButton
        ref={ref}
        className={cn("flex cursor-default items-center justify-center py-1", className)}
        {...props}
    >
        <ChevronDown className="h-4 w-4" />
    </SelectPrimitive.ScrollDownButton>
));
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;
