import type { PointerEvent } from "react";

/** `onPointerEnter` for a truncated name: its tooltip is there only while the words are cut, not when they can be read. */
export function nameWhenCut(event: PointerEvent<HTMLElement>) {
    const el = event.currentTarget;
    if (el.scrollWidth > el.clientWidth) el.title = el.textContent ?? "";
    else el.removeAttribute("title");
}
