"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useHoverTip } from "./hover-tip";

/** The words of a `disabledReason`, for a screen reader, and their bubble. Stands right after the button. */
export default function ReasonWords({ id, reason, tip = reason }: { id: string; reason: ReactNode; tip?: ReactNode }) {
    const words = useRef<HTMLSpanElement>(null);
    return (
        <>
            <span ref={words} id={id} hidden>{reason}</span>
            <ReasonTip after={words} content={tip} />
        </>
    );
}

/** It listens to the element before `after` from beside it, so the button is never wrapped or remounted. */
function ReasonTip({ after, content }: { after: RefObject<HTMLElement | null>; content: ReactNode }) {
    const [tapped, setTapped] = useState(false);
    const { on, tip } = useHoverTip({ content, open: tapped || undefined, onOpenChange: (next) => !next && setTapped(false) });
    const latest = useRef(on);
    latest.current = on;
    useEffect(() => {
        const button = after.current?.previousElementSibling as HTMLElement | null;
        if (!button) return;
        const listen = (type: string, handle: (event: never) => void) => {
            button.addEventListener(type, handle as EventListener);
            return () => button.removeEventListener(type, handle as EventListener);
        };
        const off = [
            listen("pointerenter", (event) => latest.current.onPointerEnter(event)),
            listen("pointermove", (event) => latest.current.onPointerMove(event)),
            listen("pointerdown", () => latest.current.onPointerDown()),
            listen("focus", (event) => latest.current.onFocus(event)),
            // a finger cannot hover: its tap asks why
            listen("click", (event: PointerEvent) => {
                if (event.pointerType !== "touch" && !window.matchMedia?.("(pointer: coarse)").matches) return;
                latest.current.onPointerEnter({ currentTarget: button } as never);
                setTapped(true);
            }),
        ];
        // focused before this arrived
        if (button === document.activeElement) latest.current.onFocus({ currentTarget: button } as never);
        return () => off.forEach((stop) => stop());
    }, [after]);
    return tip;
}
