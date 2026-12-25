"use client";

import {
    Toaster as SonnerToaster,
    toast as sonnerToast,
    type ToasterProps,
} from "sonner";
import type { CSSProperties } from "react";
import { CheckCircle2, AlertCircle, Info, AlertTriangle } from "lucide-react";
import { SpinnerGlyph } from "./spinner";

// =====================================================
// TOAST PROVIDER
// =====================================================

// Sonner's own sheet is outside every layer and beats a utility class; `!` is what wins over it.
const defaultClassNames = {
    toast: "bg-popover border border-border rounded-2xl shadow-raised p-3",
    title: "text-ui font-medium",
    description: "text-xs !text-muted-foreground",
    actionButton: "h-7! shrink-0! rounded-full! bg-foreground! px-2.5! text-xs! font-medium! text-background!",
    cancelButton: "h-7! shrink-0! rounded-full! bg-transparent! px-2.5! text-xs! font-medium! text-muted-foreground! hover:bg-hover!",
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
                "--border-radius": "14px",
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
        sonnerToast.success(message, {
            description,
            ...extras(options),
            icon: <CheckCircle2 className="size-4 text-success" />,
        });
    },

    error: (message: string, description?: string, options?: ToastOptions) => {
        sonnerToast.error(message, {
            description,
            ...extras(options),
            icon: <AlertCircle className="size-4 text-error" />,
        });
    },

    info: (message: string, description?: string, options?: ToastOptions) => {
        sonnerToast.info(message, {
            description,
            ...extras(options),
            icon: <Info className="size-4 text-info" />,
        });
    },

    warning: (message: string, description?: string, options?: ToastOptions) => {
        sonnerToast.warning(message, {
            description,
            ...extras(options),
            icon: <AlertTriangle className="size-4 text-warning" />,
        });
    },

    /**
     * A message with an Undo button, for something done at once that can still be taken back
     * (the caller does the real work only when `onUndo` was not called by the time it closes).
     */
    undo: (message: string, onUndo: () => void, options?: { label?: string; duration?: number; description?: string }) => {
        return sonnerToast.message(message, {
            description: options?.description,
            duration: options?.duration ?? 6000,
            action: { label: options?.label ?? "Undo", onClick: onUndo },
        });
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
