"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useFieldControl } from "../lib/field-context";
import { cn } from "../lib/cn";
import { useKeptRef, useOpenState } from "../lib/lazy-overlay";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { PageShield } from "../lib/page-shield";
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
 *
 * A shut select nobody is at draws only its chosen option (the label in the trigger). The rest are drawn once the
 * trigger has the focus (for typing on it), in a form (for the native select) and while open.
 */
export function Select({ value, defaultValue, onValueChange, open: openProp, defaultOpen, onOpenChange, ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
    const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
    const [own, setOwn] = React.useState(defaultValue);
    const [reached, setReached] = React.useState(false);
    const chosen = value ?? own;
    const all = open || reached || props.name !== undefined || props.form !== undefined;
    return (
        <ReachContext.Provider value={setReached}>
        <OpenContext.Provider value={open}>
            <ShutContext.Provider value={all ? null : { value: chosen }}>
                <SelectPrimitive.Root
                    {...props}
                    value={value}
                    defaultValue={defaultValue}
                    open={open}
                    onOpenChange={setOpen}
                    onValueChange={(next) => {
                        setOwn(next);
                        onValueChange?.(next);
                    }}
                />
            </ShutContext.Provider>
        </OpenContext.Provider>
        </ReachContext.Provider>
    );
}
/** Says that every option may be needed now: the trigger has the focus, or stands in a form. */
const ReachContext = React.createContext<((reached: boolean) => void) | null>(null);
const OpenContext = React.createContext(false);
/** Set while only the chosen option is worth drawing. */
const ShutContext = React.createContext<{ value: string | undefined } | null>(null);

const UNKNOWN = Symbol("unknown");
/**
 * The same tree with the other options left out, each in its place so the chosen one is never remounted. `UNKNOWN` when
 * it holds anything but these parts: a host's own component may draw any option.
 */
function onlyChosen(node: React.ReactNode, value: string | undefined): React.ReactNode | typeof UNKNOWN {
    if (Array.isArray(node)) {
        const kept: React.ReactNode[] = [];
        for (const child of node) {
            const next = onlyChosen(child, value);
            if (next === UNKNOWN) return UNKNOWN;
            kept.push(next);
        }
        return kept;
    }
    if (!React.isValidElement<{ value?: string; children?: React.ReactNode }>(node)) return node;
    if (node.type === SelectItem) return node.props.value === value ? node : null;
    if (node.type === SelectLabel || node.type === SelectSeparator) return node;
    if (node.type !== SelectGroup && node.type !== React.Fragment) return UNKNOWN;
    const inside = onlyChosen(node.props.children, value);
    return inside === UNKNOWN ? UNKNOWN : React.cloneElement(node, undefined, inside as React.ReactNode);
}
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
>(({ className, children, size = "md", onFocus, onBlur, id, "aria-describedby": describedBy, ...props }, ref) => {
    const control = useFieldControl({ id, "aria-describedby": describedBy });
    const inField = control.field;
    const reach = React.useContext(ReachContext);
    const node = React.useRef<HTMLButtonElement>(null);
    // before paint: in a form the native select needs every option from the start
    useIsomorphicLayoutEffect(() => {
        if (node.current?.closest("form")) reach?.(true);
    }, [reach]);
    return (
    <SelectPrimitive.Trigger
        ref={useKeptRef(node, ref)}
        id={inField ? control.id : id}
        aria-describedby={control.describedBy}
        {...(inField ? { "aria-labelledby": `${inField.labelId} ${control.id}`, "aria-invalid": inField.invalid || undefined, "aria-required": inField.required || undefined } : {})}
        onFocus={(event) => {
            onFocus?.(event);
            reach?.(true);
        }}
        onBlur={(event) => {
            onBlur?.(event);
            if (!event.currentTarget.closest("form")) reach?.(false);
        }}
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
    );
});
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

/** Portalled, animated dropdown panel holding the SelectItems. */
export const SelectContent = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", ...props }, ref) => {
    const open = React.useContext(OpenContext);
    const shut = React.useContext(ShutContext);
    const chosen = shut ? onlyChosen(children, shut.value) : UNKNOWN;
    const shown = chosen === UNKNOWN ? children : (chosen as React.ReactNode);
    return (
    <>
    {open && <PageShield />}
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
                {shown}
            </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
    </>
    );
});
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
        className={cn("h-2", className)}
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
