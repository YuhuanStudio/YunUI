"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "../lib/cn";
import { useCalmPage } from "../lib/page-shield";
import { dialogClass, IconAction } from "./parts";
import { footerClass, scrimClass, titleClass } from "./modal/anatomy";
import { OverDialog } from "./modal/over-dialog";
import { overSlot } from "./modal/over-slot";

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

/** Inside the overlay: there only while the overlay is, whatever `forceMount` and `open` say. */
function CalmPage() {
    // for a Modal, Sheet or palette that opens over this one
    overSlot.current = OverDialog;
    useCalmPage();
    return null;
}

/** Dimmed backdrop behind the dialog content. */
export const DialogOverlay = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Overlay>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, children, ...props }, ref) => (
    <DialogPrimitive.Overlay
        ref={ref}
        className={cn(
            "fixed inset-0 z-50",
            scrimClass,
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            className
        )}
        {...props}
    >
        <CalmPage />
        {children}
    </DialogPrimitive.Overlay>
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
                "max-h-[85dvh] px-5 pb-5 pt-4",
                // not where the host lays the window out itself: the room is kept under `overflow-hidden` too
                !/(^|\s)!?(p-|px-|pr-|overflow-)/.test(className ?? "") ? "[overflow-y:var(--yunui-scroll,auto)] pr-[calc(1.25rem-var(--yunui-scrollbar,0px))] [scrollbar-gutter:stable]" : "overflow-y-auto",
                // Dialogs may be nested above another modal. Keep the content
                // surface opaque so labels and controls below never bleed through.
                dialogClass,
                "yunui-dialog-motion",
                className
            )}
            {...props}
        >
            {children}
            <DialogPrimitive.Close asChild>
                <IconAction size="md" label={closeLabel ?? "Close"} className="absolute right-3.5 top-4">
                    <X aria-hidden />
                </IconAction>
            </DialogPrimitive.Close>
        </DialogPrimitive.Content>
    </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

/** Header layout block for the dialog title/description. */
export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn("mb-3 flex flex-col", className)} {...props} />;
}

/** Accessible dialog title (labels the dialog for screen readers). */
export const DialogTitle = React.forwardRef<
    React.ComponentRef<typeof DialogPrimitive.Title>,
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
    <DialogPrimitive.Title
        ref={ref}
        className={cn(titleClass, "pr-9", className)}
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
        className={cn("m-0 text-ui text-muted-foreground", className)}
        {...props}
    />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

/** Footer layout block (right-aligned action buttons) for the dialog. */
export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn(footerClass, "mt-5 px-0 pb-0", className)} {...props} />;
}
