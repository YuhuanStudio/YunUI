"use client";

// The one handle between two areas that can be resized (SplitPanes, WorkspaceLayout, ArtifactPanel). It is our short
// line standing in the gap. It waits faint, comes to the height where it is pointed at, turns to ink while held, and
// grows short when the edge can go no further.

import * as React from "react";
import { useDirection } from "@radix-ui/react-direction";
import { cn } from "./cn";
import { mirrorKey } from "./roving";

/** How near the resting size a dragged edge settles into it, in px. */
const SNAP = 8;
const STEP = 16;

export interface SplitHandleProps {
    /** `x`: an upright handle between two columns. `y`: a lying one between two rows. */
    axis?: "x" | "y";
    /** Size in px of the area this handle sets; 0 is shut. */
    value: number;
    min: number;
    max: number;
    /** 1 when the area lies before the handle (moving towards the end makes it larger), -1 when after. */
    grow?: 1 | -1;
    /** Where a double press takes it, and where a dragged edge settles. */
    rest?: number;
    /** It can be shut: drag past half the smallest size, or Enter. */
    collapsible?: boolean;
    /** While held: write the size to the page. Nothing of React's should run. */
    onLive: (size: number) => void;
    /** The size to keep. */
    onCommit: (size: number) => void;
    /** A double press, when the host's resting size is not a number of px. */
    onReset?: () => void;
    label: string;
    disabled?: boolean;
    controls?: string;
    className?: string;
    style?: React.CSSProperties;
}

/**
 * The handle alone, for a host that lays out its two areas itself: stand it between them, write the size in `onLive`
 * (straight to the element, so nothing is drawn anew while it is held) and keep it in `onCommit`. For whole panes use
 * `SplitPanes`.
 */
export function SplitHandle({ axis = "x", value, min, max, grow = 1, rest, collapsible = false, onLive, onCommit, onReset, label, disabled, controls, className, style }: SplitHandleProps) {
    const direction = useDirection();
    const sign = grow * (axis === "x" && direction === "rtl" ? -1 : 1);
    const drag = React.useRef<{ start: number; from: number; to: number; stop: () => void } | null>(null);
    /** The size it had before it was shut. */
    const open = React.useRef(value || rest || min);
    if (value > 0) open.current = value;

    const clamp = (size: number) => Math.round(Math.min(max, Math.max(min, size)));
    const show = (node: HTMLElement, size: number) => {
        node.setAttribute("aria-valuenow", String(size));
        node.toggleAttribute("data-end", size === max || size === min);
    };
    const finish = (node: HTMLElement, keep: boolean) => {
        const now = drag.current;
        if (!now) return;
        drag.current = null;
        now.stop();
        node.removeAttribute("data-held");
        node.removeAttribute("data-end");
        if (!keep) {
            node.setAttribute("aria-valuenow", String(now.from));
            onLive(now.from);
        } else if (now.to !== now.from) onCommit(now.to);
    };
    React.useEffect(() => () => drag.current?.stop(), []);

    return (
        <div
            role="separator"
            aria-orientation={axis === "x" ? "vertical" : "horizontal"}
            aria-label={label}
            aria-valuenow={value}
            aria-valuemin={collapsible ? 0 : min}
            aria-valuemax={max}
            aria-controls={controls}
            aria-disabled={disabled || undefined}
            tabIndex={disabled ? -1 : 0}
            data-axis={axis}
            data-shut={value === 0 ? "" : undefined}
            data-yunui="split-handle"
            title={value === 0 ? label : undefined}
            style={style}
            className={cn("yunui-split-handle", className)}
            onPointerMove={(event) => {
                const node = event.currentTarget;
                const box = node.getBoundingClientRect();
                const at = axis === "x" ? event.clientY - box.top : event.clientX - box.left;
                const length = axis === "x" ? box.height : box.width;
                node.style.setProperty("--split-at", `${Math.round(Math.min(length - 24, Math.max(24, at)))}px`);
                const now = drag.current;
                if (!now) return;
                const raw = now.from + ((axis === "x" ? event.clientX : event.clientY) - now.start) * sign;
                const next = collapsible && raw < min / 2 ? 0 : rest !== undefined && Math.abs(raw - rest) <= SNAP ? clamp(rest) : clamp(raw);
                if (next === now.to) return;
                now.to = next;
                show(node, next);
                onLive(next);
            }}
            onPointerLeave={(event) => { if (!drag.current) event.currentTarget.style.removeProperty("--split-at"); }}
            onPointerDown={(event) => {
                if (event.button !== 0 || disabled) return;
                event.preventDefault();
                const node = event.currentTarget;
                node.setPointerCapture?.(event.pointerId);
                const escape = (e: KeyboardEvent) => {
                    if (e.key !== "Escape") return;
                    e.preventDefault();
                    e.stopPropagation();
                    finish(node, false);
                };
                window.addEventListener("keydown", escape, true);
                drag.current = { start: axis === "x" ? event.clientX : event.clientY, from: value, to: value, stop: () => window.removeEventListener("keydown", escape, true) };
                node.setAttribute("data-held", "");
            }}
            onPointerUp={(event) => {
                const now = drag.current;
                const still = now && Math.abs((axis === "x" ? event.clientX : event.clientY) - now.start) < 4;
                finish(event.currentTarget, true);
                // a shut area comes back with one press
                if (still && value === 0) onCommit(clamp(open.current));
            }}
            onPointerCancel={(event) => finish(event.currentTarget, false)}
            onDoubleClick={() => {
                if (disabled) return;
                if (onReset) onReset();
                else if (rest !== undefined) onCommit(clamp(rest));
            }}
            onKeyDown={(event) => {
                if (disabled) return;
                const key = axis === "x" ? mirrorKey(event.key, direction) : event.key;
                const [less, more] = axis === "x" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
                const step = (event.shiftKey ? STEP * 4 : STEP) * grow;
                let next: number | null = null;
                if (key === less) next = clamp(value - step);
                else if (key === more) next = clamp(value + step);
                else if (key === "Home") next = min;
                else if (key === "End") next = max;
                else if (key === "Enter" && collapsible) next = value === 0 ? clamp(open.current) : 0;
                if (next === null) return;
                event.preventDefault();
                onCommit(next);
            }}
        >
            <span aria-hidden className="yunui-split-line" />
        </div>
    );
}
