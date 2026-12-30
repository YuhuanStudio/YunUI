import { useState, type ReactElement, type ReactNode } from "react";

export interface OverDialogProps {
    children: ReactElement;
    /** Puts the focus where the window wants it, once the layer is up. */
    focus: () => void;
    /** The window's name, where it has no heading of its own to give. */
    title?: ReactNode;
}

/**
 * How a Modal, Sheet or palette gets a place on a `Dialog`'s stack (see over-dialog.tsx). An open `Dialog` leaves the
 * component here: the windows do not import it, or a page with a sheet and no Dialog would load Radix for nothing.
 */
export const overSlot: { current?: (props: OverDialogProps) => ReactNode } = {};

const dialogOpen = () => typeof document !== "undefined" && document.querySelector("[data-radix-focus-guard]") !== null;

type Over = typeof overSlot.current;

/** The layer to stand in when a `Dialog` was open as this window opened. Kept until it closes, or it would be built anew. */
export function useOverDialog(open: boolean): Over {
    const [was, setWas] = useState<{ open: boolean; Over: Over }>({ open: false, Over: undefined });
    if (was.open === open) return was.Over;
    const next = { open, Over: open ? (dialogOpen() ? overSlot.current : undefined) : was.Over };
    setWas(next);
    return next.Over;
}
