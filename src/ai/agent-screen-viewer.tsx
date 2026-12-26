"use client";

import type { ReactNode, Ref, RefObject } from "react";
import { Dialog, DialogContent, DialogTitle } from "../primitives/dialog";

export interface AgentScreenViewerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Takes the focus back when the viewer closes. */
    opener: RefObject<HTMLButtonElement | null>;
    /** The element that holds the screen, drawn from outside this tree. */
    screen: HTMLElement | null;
    ratio: number;
    title: string;
    closeLabel: string;
    heading: (title: ReactNode) => ReactNode;
    status: ReactNode;
    /** Where the screen goes. */
    slot: Ref<HTMLDivElement>;
    children?: ReactNode;
}

/** The large view of an `AgentScreen`. Not exported from the package: it is fetched when first opened. */
export function AgentScreenViewer({ open, onOpenChange, opener, screen, ratio, title, closeLabel, heading, status, slot, children }: AgentScreenViewerProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                closeLabel={closeLabel}
                aria-describedby={undefined}
                className="flex max-h-[calc(100dvh-1rem)] max-w-none flex-col gap-3 overflow-y-auto p-3 [&>button:last-child]:right-3 [&>button:last-child]:top-3 rtl:[&>button:last-child]:left-3 rtl:[&>button:last-child]:right-auto"
                // as wide as the window allows while the whole height of the screen still fits
                style={{ width: `min(calc(100vw - 1rem), 75rem, max(20rem, calc((100dvh - 11rem) * ${ratio} + 1.625rem)))` }}
                onOpenAutoFocus={(event) => { event.preventDefault(); (event.currentTarget as HTMLElement).focus(); }}
                onCloseAutoFocus={(event) => { event.preventDefault(); opener.current?.focus(); }}
                // The screen is drawn from outside the dialog's tree, so a press on it looks like a press outside.
                onInteractOutside={(event) => { if (screen?.contains(event.target as Node)) event.preventDefault(); }}
            >
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 ps-1 pe-10">
                    {heading(<DialogTitle className="m-0 truncate p-0 text-sm font-semibold leading-5" title={title}>{title}</DialogTitle>)}
                    <div className="flex shrink-0 items-center gap-3">{status}</div>
                </div>
                <div ref={slot} className="relative w-full shrink-0 overflow-hidden rounded-xl" style={{ aspectRatio: String(ratio) }} />
                {children ? <div className="flex flex-wrap items-center justify-end gap-2">{children}</div> : null}
            </DialogContent>
        </Dialog>
    );
}
