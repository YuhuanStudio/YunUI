"use client";

import {
    forwardRef,
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type CSSProperties,
    type HTMLAttributes,
    type ReactNode,
    type RefObject,
} from "react";
import { createPortal } from "react-dom";

// SSR-safe layout effect (see use-anchored-position.ts).
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface FloatingPosition {
    /** Viewport x of the panel's left edge (px). */
    left: number;
    /** Viewport y of the panel's top edge (px) when it opens below the anchor. */
    top?: number;
    /** Distance from the viewport bottom (px) when it opens above the anchor. */
    bottom?: number;
    /** Height cap (px): the room left on the chosen side. Undefined when the content fits. */
    maxHeight?: number;
    /** Width cap (px): the viewport minus the gutters. */
    maxWidth: number;
    /** Exact width (px) when the panel is asked to follow the anchor's width. */
    width?: number;
    placement: "top" | "bottom";
}

export interface FloatingOptions {
    /** Which anchor edge the panel lines up with. `"end"` hangs the panel's right edge
     *  on the anchor's right edge. @defaultValue "start" */
    align?: "start" | "end";
    /** Minimum distance (px) kept to every viewport edge. @defaultValue 8 */
    gutter?: number;
    /** Gap (px) between the anchor and the panel. @defaultValue 8 */
    offset?: number;
    /** Follow the anchor's width instead of the panel's own width. */
    matchWidth?: boolean;
}

const INITIAL: FloatingPosition = { left: 0, top: 0, maxWidth: 0, placement: "bottom" };

function viewportSize() {
    const root = document.documentElement;
    return {
        width: root.clientWidth || window.innerWidth,
        height: root.clientHeight || window.innerHeight,
    };
}

/**
 * Viewport placement for a panel that is portaled to `document.body` and positioned
 * with `position: fixed`, so no ancestor's `overflow` or `transform` can clip it.
 * Opens below the anchor and lines up with its `align` edge, flips above when the
 * room below is smaller than the content and the room above is larger, shifts
 * sideways to stay `gutter` px inside the viewport, and caps its width and height to
 * what is left. Follows scroll, resize and size changes of the anchor and the panel.
 */
export function useFloatingPosition(
    open: boolean,
    anchorRef: RefObject<HTMLElement | null>,
    panelRef: RefObject<HTMLElement | null>,
    opts?: FloatingOptions,
): FloatingPosition {
    const align = opts?.align ?? "start";
    const gutter = opts?.gutter ?? 8;
    const offset = opts?.offset ?? 8;
    const matchWidth = opts?.matchWidth ?? false;
    const [pos, setPos] = useState<FloatingPosition>(INITIAL);
    const placementRef = useRef<"top" | "bottom">("bottom");

    useIsoLayoutEffect(() => {
        if (!open) {
            placementRef.current = "bottom";
            setPos(INITIAL);
            return;
        }
        const anchor = anchorRef.current;
        const el = panelRef.current;
        if (!anchor || !el) return;

        const compute = () => {
            const a = anchor.getBoundingClientRect();
            const view = viewportSize();
            const maxWidth = Math.max(0, view.width - gutter * 2);
            const width = matchWidth ? Math.min(a.width, maxWidth) : Math.min(el.offsetWidth, maxWidth);

            let left = align === "end" ? a.right - width : a.left;
            left = Math.max(gutter, Math.min(left, view.width - gutter - width));
            left = Math.round(left);

            const below = Math.max(0, Math.floor(view.height - a.bottom - offset - gutter));
            const above = Math.max(0, Math.floor(a.top - offset - gutter));
            const natural = el.scrollHeight;
            // Keep the side the panel already took while it still suits, so filtering a
            // list (which shrinks the content) does not make the panel jump across the anchor.
            const fits = (room: number) => room >= natural;
            const placement: "top" | "bottom" = placementRef.current === "top"
                ? (fits(above) || above >= below ? "top" : "bottom")
                : (fits(below) || below >= above ? "bottom" : "top");
            placementRef.current = placement;
            const room = placement === "bottom" ? below : above;
            const maxHeight = natural > room ? room : undefined;

            const next: FloatingPosition = {
                left,
                maxWidth,
                maxHeight,
                placement,
                width: matchWidth ? width : undefined,
                ...(placement === "bottom"
                    ? { top: Math.round(a.bottom + offset) }
                    : { bottom: Math.round(view.height - a.top + offset) }),
            };
            setPos((cur) => (
                cur.left === next.left && cur.top === next.top && cur.bottom === next.bottom
                && cur.maxHeight === next.maxHeight && cur.maxWidth === next.maxWidth
                && cur.width === next.width && cur.placement === next.placement
                    ? cur
                    : next
            ));
        };

        let frame = 0;
        const scheduleMeasure = () => {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                compute();
            });
        };

        compute();
        const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
        resizeObserver?.observe(el);
        resizeObserver?.observe(anchor);
        window.addEventListener("resize", compute);
        window.addEventListener("scroll", scheduleMeasure, { capture: true, passive: true });
        window.visualViewport?.addEventListener("resize", scheduleMeasure);
        return () => {
            if (frame) cancelAnimationFrame(frame);
            resizeObserver?.disconnect();
            window.removeEventListener("resize", compute);
            window.removeEventListener("scroll", scheduleMeasure, true);
            window.visualViewport?.removeEventListener("resize", scheduleMeasure);
        };
    }, [open, align, gutter, offset, matchWidth, anchorRef, panelRef]);

    return pos;
}

export interface FloatingPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** The element the panel hangs from (usually the trigger's wrapper). */
    anchorRef: RefObject<HTMLElement | null>;
    align?: "start" | "end";
    gutter?: number;
    offset?: number;
    matchWidth?: boolean;
    /** A CSS length the height never exceeds, combined with the room left on the chosen side. */
    maxHeightLimit?: string;
    children?: ReactNode;
}

/**
 * A dropdown panel that floats: rendered into `document.body` with `position: fixed`
 * (never clipped by an ancestor's overflow), placed by {@link useFloatingPosition}.
 * Mount it only while the dropdown is open. The panel is outside the trigger's DOM,
 * so pass its ref to `useDismissOnOutside(..., { extraRefs })`; React events still
 * bubble to the trigger's component tree, so key handlers on the wrapper keep working.
 */
export const FloatingPanel = forwardRef<HTMLDivElement, FloatingPanelProps>(function FloatingPanel(
    { anchorRef, align, gutter, offset, matchWidth, maxHeightLimit, style, children, ...rest },
    forwardedRef,
) {
    const panelRef = useRef<HTMLDivElement | null>(null);
    const setRef = useCallback((node: HTMLDivElement | null) => {
        panelRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
    }, [forwardedRef]);
    const pos = useFloatingPosition(true, anchorRef, panelRef, { align, gutter, offset, matchWidth });
    if (typeof document === "undefined") return null;

    const maxHeight = pos.maxHeight == null
        ? maxHeightLimit
        : maxHeightLimit ? `min(${pos.maxHeight}px, ${maxHeightLimit})` : pos.maxHeight;
    const floating: CSSProperties = {
        position: "fixed",
        left: pos.left,
        top: pos.top,
        bottom: pos.bottom,
        maxWidth: pos.maxWidth || undefined,
        width: pos.width,
        maxHeight,
        transformOrigin: pos.placement === "top" ? "bottom" : "top",
        // A modal dialog sets `pointer-events: none` on body; the panel is its own layer.
        pointerEvents: "auto",
        ...style,
    };
    return createPortal(
        <div ref={setRef} data-placement={pos.placement} style={floating} {...rest}>
            {children}
        </div>,
        document.body,
    );
});
