"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { AlertCircle, ChevronDown } from "lucide-react";
import { cn } from "../lib/cn";

// =====================================================
// PARTS
// What every component is made of. Height, corner, hover, focus and disabled are decided here once; a component
// composes these and adds only what is its own. Not exported from the package.
//
//   Field      fieldClass, fieldBoxClass, FieldError
//   Control    Button (button.tsx), IconAction, TextAction
//   Row        `.dropdown-item` / `.nav-item`: 32px, 44px with a second line, the line at the left when chosen
//   Overlay    panelClass (menus, popovers), dialogClass (dialogs, sheets)
//   Disclosure disclosureClass, Chevron
//   State      StateMessage (state-message.tsx)
// =====================================================

const FIELD = {
    md: "h-9 rounded-full px-3.5 text-base md:text-sm",
    sm: "h-7 rounded-full px-3 text-xs",
} as const;
const fieldSurface = "border border-border bg-card transition-[border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard)";

/** The one field: an input, a textarea, the trigger of a select. */
export function fieldClass({ size = "md", invalid = false }: { size?: keyof typeof FIELD; invalid?: boolean } = {}) {
    return cn(
        "w-full placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 field-focus",
        fieldSurface,
        FIELD[size],
        // `hover:` answers only to a pointer that can hover
        !invalid && "hover:not-disabled:not-focus:not-aria-invalid:border-edge",
        invalid && "border-(--error) focus:border-(--error)",
    );
}

/** The same field drawn by a box, for an input with buttons or marks beside it. The input inside takes no surface. */
export function fieldBoxClass({ size = "md", invalid = false, disabled = false }: { size?: keyof typeof FIELD; invalid?: boolean; disabled?: boolean } = {}) {
    return cn("flex w-full items-center field-focus-within", fieldSurface, FIELD[size], "px-0", !invalid && !disabled && "hover:not-focus-within:border-edge", invalid && "border-(--error) focus-within:border-(--error)", disabled && "opacity-50");
}

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
    return (
        <p id={id} className="m-0 mt-1.5 flex items-start gap-1 text-xs text-error">
            <AlertCircle aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
            {children}
        </p>
    );
}

/** A floating list or popover. Add its width and padding. */
export const panelClass = "z-50 overflow-hidden rounded-2xl border border-border bg-popover text-foreground shadow-raised";
/** A dialog, sheet or palette. */
export const dialogClass = "rounded-2xl border border-border bg-popover text-foreground shadow-overlay";
/** Heading over a group of rows, level with their text. */
export const rowHeadingClass = "row-heading pb-1 pl-(--row-x) pr-(--row-x) pt-2 text-2xs font-semibold text-muted-foreground";

const ICON_ACTION = {
    sm: "size-6 rounded-full [&_svg]:size-3.5",
    md: "size-7 rounded-full [&_svg]:size-3.5",
    lg: "size-9 rounded-full [&_svg]:size-4",
} as const;
/** A glyph button on a photograph or a dark scrim. */
export const onDarkClass = "bg-white/10 text-white hover:bg-white/20 hover:text-white";
const TONE = {
    default: "text-muted-foreground hover:bg-hover hover:text-foreground",
    danger: "text-muted-foreground hover:bg-error-soft hover:text-error",
    onDark: onDarkClass,
} as const;

export interface ActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    size?: keyof typeof ICON_ACTION;
    tone?: keyof typeof TONE;
}

/** The look of `IconAction`, for a link that has to stand beside one. */
export const iconActionClass = (size: keyof typeof ICON_ACTION = "sm", tone: keyof typeof TONE = "default", className?: string) =>
    cn("inline-flex shrink-0 items-center justify-center transition-colors duration-(--dur-fast) disabled:pointer-events-none disabled:opacity-40 focus-ring-inset", ICON_ACTION[size], TONE[tone], className);

/** A button that is only a glyph: 24, 28 or 36px. `label` is its name and its tooltip. */
export const IconAction = forwardRef<HTMLButtonElement, ActionProps & { label: string }>(
    ({ label, size = "sm", tone = "default", className, children, ...props }, ref) => (
        // design-ok: the shared class carries the focus ring
        <button
            ref={ref}
            type="button"
            aria-label={label}
            title={label}
            className={iconActionClass(size, tone, className)}
            {...props}
        >
            {children}
        </button>
    ),
);
IconAction.displayName = "IconAction";

/** A quiet button of one or two words beside other text: 24 or 28px. */
export const TextAction = forwardRef<HTMLButtonElement, Omit<ActionProps, "size"> & { size?: "sm" | "md" }>(
    ({ size = "sm", tone = "default", className, children, ...props }, ref) => (
        <button
            ref={ref}
            type="button"
            className={cn("inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap font-medium transition-colors duration-(--dur-fast) disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3 focus-ring-inset", size === "sm" ? "h-6 rounded-full px-2 text-2xs" : "h-7 rounded-full px-2.5 text-xs", TONE[tone], className)}
            {...props}
        >
            {children}
        </button>
    ),
);
TextAction.displayName = "TextAction";

/** The button that opens a section under itself. Its text and mark go in front of a `Chevron`. */
export const disclosureClass = "group/disclosure flex min-h-7 w-full min-w-0 items-center gap-2 rounded-xl px-2 text-left text-ui transition-colors duration-(--dur-fast) hover:bg-hover disabled:pointer-events-none focus-ring-inset";

/** Down when closed, up when open. */
export function Chevron({ open, className }: { open?: boolean; className?: string }) {
    return <ChevronDown aria-hidden className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard) motion-reduce:transition-none", open && "rotate-180", className)} />;
}

/** The search row at the top of a list panel (Picker, searchable menu). 16px on a phone: iOS zooms into anything smaller. */
export const searchRowClass = "flex h-8 shrink-0 items-center gap-2 rounded-full bg-muted pl-3 pr-1";
export const searchFieldClass = "h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-ui";

/** The closed field of a list: Picker's, and any control that has to stand beside one and look the same. */
export const fieldTriggerClass = (size: "sm" | "md", variant: "field" | "ghost", open: boolean) =>
    cn(
        "flex w-full items-center gap-2 text-left transition-[background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease-standard)",
        size === "sm" ? "h-7 rounded-full px-3 text-xs" : "h-9 rounded-full px-3.5 text-sm",
        variant === "field" ? "border border-border bg-card hover:border-edge" : "hover:bg-hover",
        open && (variant === "field" ? "border-edge" : "bg-hover"),
    );
