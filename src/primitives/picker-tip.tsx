"use client";

// The tooltip of a shut Picker, loaded only where one is asked for. Not exported.

import { useEffect, type ReactNode, type RefObject } from "react";
import { useHoverTip } from "./hover-tip";

export default function PickerTip({ anchor, content, open }: { anchor: RefObject<HTMLButtonElement | null>; content: ReactNode; open: boolean }) {
    const { on, tip } = useHoverTip({ content, open: open ? false : undefined });
    useEffect(() => {
        const node = anchor.current;
        if (!node) return;
        // beside the button rather than around it, so the button is never replaced when this arrives
        const heard = [["pointerenter", on.onPointerEnter], ["pointermove", on.onPointerMove], ["pointerdown", on.onPointerDown], ["focus", on.onFocus]] as const;
        const listeners = heard.map(([type, handle]) => [type, (event: Event) => (handle as (e: unknown) => void)(event)] as const);
        for (const [type, listener] of listeners) node.addEventListener(type, listener);
        return () => { for (const [type, listener] of listeners) node.removeEventListener(type, listener); };
    });
    return <>{tip}</>;
}
