"use client";

import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import type { ModalLayer } from "./Modal";
import type { OverDialogProps } from "./over-slot";

// A window of ours that opens over a `Dialog` needs a place on that dialog's stack. Without one its focus trap takes
// the focus back (nothing can be typed), its scroll lock stops the wheel, and a press in the window closes the dialog
// under it. Keys, presses and focus stay the window's own business.
const stay = (event: Event) => event.preventDefault();

export function OverDialog({ children, focus, title }: OverDialogProps): ReactNode {
    return (
        <Dialog.Root open>
            {/* the window carries its own name; Radix looks for one here as well */}
            {title != null && <Dialog.Title className="sr-only" aria-hidden>{title}</Dialog.Title>}
            {/* nothing to see: it takes the scroll lock over, which lets the wheel through to the newest dialog alone */}
            <Dialog.Overlay hidden />
            <Dialog.Content asChild aria-describedby={undefined} onOpenAutoFocus={(event) => { stay(event); focus(); }} onCloseAutoFocus={stay} onEscapeKeyDown={stay} onInteractOutside={stay}>
                {children}
            </Dialog.Content>
        </Dialog.Root>
    );
}

export const overDialogLayer: ModalLayer = {
    window: (content, focus) => <OverDialog focus={focus}>{content}</OverDialog>,
    title: (heading) => <Dialog.Title asChild>{heading}</Dialog.Title>,
    description: (body) => <Dialog.Description asChild>{body}</Dialog.Description>,
};
