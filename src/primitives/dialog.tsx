"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "../lib/cn";

/**
 * Radix Dialog root — controls open state for a modal dialog. Compose with Dialog* parts.
 *
 * The accessible default for dialogs (focus trap, escape, scroll lock, full ARIA).
 * For the prop-driven styled modal use `Modal`; for confirmations use
 * `ConfirmModal`/`DeleteConfirmModal`/`RegenerateConfirmModal` — see Modal's doc
 * for the full "which dialog do I use" guidance.
 */
export const Dialog = DialogPrimitive.Root;
/** Element that opens the dialog when activated. */
export const DialogTrigger = DialogPrimitive.Trigger;
/** Portals dialog content into the document body. */
export const DialogPortal = DialogPrimitive.Portal;
/** Element that closes the dialog when activated. */
export const DialogClose = DialogPrimitive.Close;

/** Dimmed, blurred backdrop behind the dialog content. */
export const DialogOverlay = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Overlay>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
    <DialogPrimitive.Overlay
        ref={ref}
        className={cn(
            "fixed inset-0 z-50 bg-black/40",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            className
        )}
        {...props}
    />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

/** Centered, animated dialog panel (includes the overlay and a built-in close button). */
export const DialogContent = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
        /** Accessible name for the built-in close button. The library ships no
         *  copy of its own; the English default only keeps it usable untranslated. */
        closeLabel?: string;
    }
>(({ className, children, closeLabel, ...props }, ref) => (
    <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
            ref={ref}
            className={cn(
                "fixed left-[50%] top-[50%] z-50 w-[calc(100%-2rem)] max-w-lg translate-x-[-50%] translate-y-[-50%]",
                // Dialogs may be nested above another modal. Keep the content
                // surface opaque so labels and controls below never bleed through.
                "bg-background border border-border rounded-2xl shadow-2xl p-6",
                "yunui-dialog-motion",
                className
            )}
            {...props}
        >
            {children}
            <DialogPrimitive.Close aria-label={closeLabel ?? "Close"} className="absolute right-4 top-4 rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <X className="h-4 w-4" />
            </DialogPrimitive.Close>
        </DialogPrimitive.Content>
    </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

/** Header layout block for the dialog title/description. */
export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn("mb-4", className)} {...props} />;
}

/** Accessible dialog title (labels the dialog for screen readers). */
export const DialogTitle = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Title>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
    <DialogPrimitive.Title
        ref={ref}
        className={cn("text-lg font-semibold", className)}
        {...props}
    />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

/** Accessible dialog description (supplementary text under the title). */
export const DialogDescription = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Description>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
    <DialogPrimitive.Description
        ref={ref}
        className={cn("text-sm text-muted-foreground mt-1", className)}
        {...props}
    />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

/** Footer layout block (right-aligned action buttons) for the dialog. */
export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn("flex items-center justify-end gap-3 mt-6", className)} {...props} />;
}
