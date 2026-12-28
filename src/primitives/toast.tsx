"use client";

import {
    Toaster as SonnerToaster,
    toast as sonnerToast,
    type ExternalToast,
    type ToasterProps,
} from "sonner";
import type { CSSProperties, ReactNode } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from "lucide-react";
import { SpinnerGlyph } from "./spinner";

// =====================================================
// TOAST PROVIDER
// =====================================================

// Sonner's own sheet is outside every layer and beats a utility class; `!` is what wins over it.
// The mark stands level with the first line; the action is a quiet capsule, never a second solid button on the page.
const defaultClassNames = {
    toast: "bg-popover border border-border rounded-2xl shadow-raised py-3 pl-4 pr-3",
    icon: "self-start mt-0.5",
    title: "text-ui font-medium",
    description: "text-xs !text-muted-foreground",
    // above the stretched press area of `onPress`; taller than a line of text, so it takes 20px of the row: a toast of
    // one line stays one line high and the mark stands at its middle
    actionButton: "relative z-1 -my-1! h-7! shrink-0! rounded-full! bg-muted! px-3! text-xs! font-medium! text-foreground! hover:bg-selected!",
    cancelButton: "relative z-1 -my-1! h-7! shrink-0! rounded-full! bg-transparent! px-2.5! text-xs! font-medium! text-muted-foreground! hover:bg-hover!",
};

export function Toaster({
    position = "bottom-right",
    visibleToasts = 1,
    expand = true,
    toastOptions,
    style,
    icons,
    ...props
}: ToasterProps) {
    return (
        <SonnerToaster
            {...props}
            // Sonner draws no mark at all for a loading toast that carries its own `icon`, so it is named here.
            icons={{ loading: <SpinnerGlyph className="size-4" />, ...icons }}
            // Sonner's own stylesheet outranks a utility class, so its surface is set through its variables:
            // without them a toast stays white on a dark page.
            style={{
                "--normal-bg": "var(--color-popover)",
                "--normal-border": "var(--color-border)",
                "--normal-text": "var(--color-foreground)",
                "--border-radius": "18px",
                ...style,
            } as CSSProperties}
            position={position}
            // Sonner intentionally hides the content of collapsed back cards.
            // In application shells that looks like a broken, empty toast.
            // Keep one notification visible and render the stack expanded so
            // an exiting or queued notification never becomes a blank card.
            visibleToasts={visibleToasts}
            expand={expand}
            toastOptions={{
                ...toastOptions,
                classNames: {
                    ...defaultClassNames,
                    ...toastOptions?.classNames,
                },
            }}
        />
    );
}

// =====================================================
// TOAST HELPERS
// =====================================================

/** A button inside the toast, e.g. "Undo". The toast closes after `onClick` runs. */
export interface ToastAction {
    label: string;
    onClick: () => void;
}

export interface ToastOptions {
    /** One action button on the right of the toast. */
    action?: ToastAction;
    /** Milliseconds before it closes; `Infinity` keeps it until dismissed. */
    duration?: number;
    /** Reuse an id to replace a toast instead of stacking a new one. */
    id?: string | number;
    /**
     * Pressing anywhere on the toast does this and closes it; its buttons still work by themselves. The message is
     * then a button, so the keyboard reaches it too.
     */
    onPress?: () => void;
}

/**
 * Shows a toast; with `onPress` its message is a button whose press area is the whole toast. Sonner has no press of
 * its own for a toast, and it keeps the action and close buttons beside the message, so they stay buttons of their own.
 */
function show(
    send: (title: ReactNode, data: ExternalToast) => string | number,
    message: string,
    data: ExternalToast,
    onPress?: () => void,
) {
    if (!onPress) return send(message, data);
    let id: string | number | undefined = data.id;
    const title = (
        // design-ok: the focus ring is drawn on the stretched press area, round the whole toast
        <button
            type="button"
            data-yunui="toast-press"
            className="cursor-pointer text-left font-medium after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-(--border-strong)"
            onClick={() => {
                onPress();
                sonnerToast.dismiss(id);
            }}
        >
            {message}
        </button>
    );
    id = send(title, data);
    return id;
}

const extras = (options?: ToastOptions) => ({
    ...(options?.action
        ? { action: { label: options.action.label, onClick: () => options.action!.onClick() } }
        : {}),
    ...(options?.duration !== undefined ? { duration: options.duration } : {}),
    ...(options?.id !== undefined ? { id: options.id } : {}),
});

export const toast = {
    success: (message: string, description?: string, options?: ToastOptions) => {
        show(sonnerToast.success, message, {
            description,
            ...extras(options),
            icon: <CheckCircle2 className="size-4 text-success" />,
        }, options?.onPress);
    },

    error: (message: string, description?: string, options?: ToastOptions) => {
        show(sonnerToast.error, message, {
            description,
            ...extras(options),
            icon: <AlertCircle className="size-4 text-error" />,
        }, options?.onPress);
    },

    info: (message: string, description?: string, options?: ToastOptions) => {
        show(sonnerToast.info, message, {
            description,
            ...extras(options),
            icon: <Info className="size-4 text-info" />,
        }, options?.onPress);
    },

    warning: (message: string, description?: string, options?: ToastOptions) => {
        show(sonnerToast.warning, message, {
            description,
            ...extras(options),
            icon: <AlertTriangle className="size-4 text-warning" />,
        }, options?.onPress);
    },

    /**
     * A message with an Undo button, for something done at once that can still be taken back
     * (the caller does the real work only when `onUndo` was not called by the time it closes).
     */
    undo: (message: string, onUndo: () => void, options?: { label?: string; duration?: number; description?: string; onPress?: () => void }) => {
        return show(sonnerToast.message, message, {
            description: options?.description,
            duration: options?.duration ?? 6000,
            action: { label: options?.label ?? "Undo", onClick: onUndo },
        }, options?.onPress);
    },

    loading: (message: string) => {
        return sonnerToast.loading(message);
    },

    dismiss: (id?: string | number) => {
        sonnerToast.dismiss(id);
    },

    promise: <T,>(
        promise: Promise<T>,
        messages: {
            loading: string;
            success: string | ((data: T) => string);
            error: string | ((error: Error) => string);
        }
    ) => {
        return sonnerToast.promise(promise, {
            loading: messages.loading,
            success: messages.success,
            error: messages.error,
        });
    },
};
