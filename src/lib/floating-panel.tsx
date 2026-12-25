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
    type KeyboardEvent,
    type ReactNode,
    type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { useIsomorphicLayoutEffect } from "./motion-env";

// SSR-safe layout effect (see use-anchored-position.ts).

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
    /** The anchor has scrolled out of every box that shows it: hide the panel (it comes back with the anchor). */
    hidden?: boolean;
    /** Set when the anchor sits in a layer above the panel's own (a confirm dialog at 60): the panel joins it. */
    zIndex?: number;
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
    /** Keep the panel within this element's left and right edges too (a menu that must not leave the card or
     *  sheet it belongs to): it may line up with them, and still keeps `gutter` from the viewport's. Up and down
     *  it goes by the viewport. */
    boundaryRef?: RefObject<HTMLElement | null>;
}

const INITIAL: FloatingPosition = { left: 0, top: 0, maxWidth: 0, placement: "bottom" };

const CLIPS = /(auto|scroll|hidden|clip|overlay)/;

/** The highest stacking order the anchor sits in, when it is above the 50 of a panel; the panel is later in the page, so equal wins. */
function layerOf(anchor: HTMLElement) {
    let top = 50;
    for (let p: HTMLElement | null = anchor; p && p !== document.body; p = p.parentElement) {
        const z = Number(getComputedStyle(p).zIndex);
        if (z > top) top = z;
    }
    return top > 50 ? top : undefined;
}

/** True when the anchor is entirely outside the viewport or outside a scroll / clipping ancestor. */
function anchorOutOfView(anchor: HTMLElement, a: DOMRect, view: { width: number; height: number }) {
    if (a.width === 0 && a.height === 0) return false; // not laid out
    let left = 0, top = 0, right = view.width, bottom = view.height;
    for (let p = anchor.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        const style = getComputedStyle(p);
        if (!CLIPS.test(style.overflowX + style.overflowY)) continue;
        const r = p.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue; // not laid out (display: none, or no layout engine)
        left = Math.max(left, r.left);
        top = Math.max(top, r.top);
        right = Math.min(right, r.right);
        bottom = Math.min(bottom, r.bottom);
    }
    return a.bottom <= top || a.top >= bottom || a.right <= left || a.left >= right;
}

const FOCUSABLE = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

function tabbables(root: ParentNode): HTMLElement[] {
    return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => !el.hasAttribute("data-yunui-focus-sentinel")
            && (el.offsetParent !== null || getComputedStyle(el).position === "fixed"),
    );
}

const SENTINEL_STYLE: CSSProperties = { position: "absolute", width: 0, height: 0, overflow: "hidden", outline: "none" };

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
    const boundaryRef = opts?.boundaryRef;
    const [pos, setPos] = useState<FloatingPosition>(INITIAL);
    const placementRef = useRef<"top" | "bottom">("bottom");

    useIsomorphicLayoutEffect(() => {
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
            // the room sideways: the viewport, narrowed to the boundary element when there is one
            const b = boundaryRef?.current?.getBoundingClientRect();
            const lo = Math.max(gutter, b ? b.left : 0);
            const hi = Math.min(view.width - gutter, b ? b.right : view.width);
            const maxWidth = Math.max(0, hi - lo);
            const width = matchWidth ? Math.min(a.width, maxWidth) : Math.min(el.offsetWidth, maxWidth);

            let left = align === "end" ? a.right - width : a.left;
            left = Math.max(lo, Math.min(left, hi - width));
            left = Math.round(left);

            const below = Math.max(0, Math.floor(view.height - a.bottom - offset - gutter));
            const above = Math.max(0, Math.floor(a.top - offset - gutter));
            // The natural height, measured without the cap this hook applied last time: a
            // capped flex column reports its capped height, which would read as "fits" and
            // drop the cap on the next frame (a flicker between capped and uncapped).
            // Lifting the cap makes the panel tall enough to hold everything, so the browser clamps its
            // scroll offset to 0; put it back, or the list jumps to its top on every measure.
            const appliedCap = el.style.maxHeight;
            const scrolled = el.scrollTop;
            el.style.maxHeight = "";
            const natural = el.scrollHeight;
            el.style.maxHeight = appliedCap;
            if (el.scrollTop !== scrolled) el.scrollTop = scrolled;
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
                hidden: anchorOutOfView(anchor, a, view) || undefined,
                zIndex: layerOf(anchor),
                ...(placement === "bottom"
                    ? { top: Math.round(a.bottom + offset) }
                    : { bottom: Math.round(view.height - a.top + offset) }),
            };
            setPos((cur) => (
                cur.left === next.left && cur.top === next.top && cur.bottom === next.bottom
                && cur.maxHeight === next.maxHeight && cur.maxWidth === next.maxWidth
                && cur.width === next.width && cur.placement === next.placement && cur.hidden === next.hidden && cur.zIndex === next.zIndex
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
        // The panel scrolling its own list moves nothing it hangs from: only a scroll outside it does.
        const onScroll = (event: Event) => {
            if (event.composedPath().includes(el)) return;
            scheduleMeasure();
        };

        compute();
        const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
        resizeObserver?.observe(el);
        resizeObserver?.observe(anchor);
        window.addEventListener("resize", compute);
        window.addEventListener("scroll", onScroll, { capture: true, passive: true });
        window.visualViewport?.addEventListener("resize", scheduleMeasure);
        return () => {
            if (frame) cancelAnimationFrame(frame);
            resizeObserver?.disconnect();
            window.removeEventListener("resize", compute);
            window.removeEventListener("scroll", onScroll, true);
            window.visualViewport?.removeEventListener("resize", scheduleMeasure);
        };
    }, [open, align, gutter, offset, matchWidth, anchorRef, panelRef, boundaryRef]);

    return pos;
}

export interface FloatingPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** The element the panel hangs from (usually the trigger's wrapper). */
    anchorRef: RefObject<HTMLElement | null>;
    align?: "start" | "end";
    gutter?: number;
    offset?: number;
    matchWidth?: boolean;
    /** Keep the panel inside this element sideways (see `FloatingOptions.boundaryRef`). */
    boundaryRef?: RefObject<HTMLElement | null>;
    /** A CSS length the height never exceeds, combined with the room left on the chosen side. */
    maxHeightLimit?: string;
    /** Tab / Shift+Tab from anywhere in the panel leaves it for the control after / the trigger (a select
     *  that closes on Tab). By default only the first and last control of the panel hand focus across. */
    tabExits?: boolean;
    children?: ReactNode;
}

/**
 * A modal surface takes anything outside its own element for "outside", and this panel is on `<body>`: a focus trap
 * pulls the focus back from it, and a scroll lock eats the wheel over its list. Both listen on `document`, so the
 * events that concern the panel stop at `<body>`, after React has had them. (The panel stays on `<body>`: inside a
 * dialog its transform would displace a fixed panel and its overflow would clip it.)
 */
function useOwnEvents(panelRef: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const panel = panelRef.current;
        if (!panel) return;
        const ours = (node: EventTarget | null | undefined) => node instanceof Node && panel.contains(node);
        const stop = (event: Event) => {
            if (ours(event.composedPath()[0]) || ours((event as FocusEvent).relatedTarget)) event.stopPropagation();
        };
        const types = ["focusin", "focusout", "wheel", "touchmove"];
        for (const type of types) document.body.addEventListener(type, stop, { passive: true });
        return () => {
            for (const type of types) document.body.removeEventListener(type, stop);
        };
    }, [panelRef]);
}

/**
 * A dropdown panel that floats: rendered into `document.body` with `position: fixed`
 * (never clipped by an ancestor's overflow), placed by {@link useFloatingPosition}.
 * Mount it only while the dropdown is open. The panel is outside the trigger's DOM,
 * so pass its ref to `useDismissOnOutside(..., { extraRefs })`; React events still
 * bubble to the trigger's component tree, so key handlers on the wrapper keep working.
 * A host surface that closes on an outside press finds the panel by `[data-yunui-floating]`.
 */
export const FloatingPanel = forwardRef<HTMLDivElement, FloatingPanelProps>(function FloatingPanel(
    { anchorRef, align, gutter, offset, matchWidth, boundaryRef, maxHeightLimit, tabExits, style, children, onKeyDown, ...rest },
    forwardedRef,
) {
    const panelRef = useRef<HTMLDivElement | null>(null);
    const setRef = useCallback((node: HTMLDivElement | null) => {
        panelRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
    }, [forwardedRef]);
    const pos = useFloatingPosition(true, anchorRef, panelRef, { align, gutter, offset, matchWidth, boundaryRef });
    useOwnEvents(panelRef);

    // The panel is the last child of <body>, so the browser's Tab order no longer runs trigger ->
    // panel -> next control. Hand focus across the two ends by hand: backwards goes to the trigger,
    // forwards to the control after the trigger. Done on the key (the panel's first / last control, or
    // any control for `tabExits`) and by two focus sentinels at the ends of the panel, for engines
    // whose Tab order skips buttons (WebKit) and would otherwise run straight off the panel's end.
    const focusBefore = () => {
        const anchor = anchorRef.current;
        const target = anchor && tabbables(anchor).pop();
        if (target) target.focus();
        return !!target;
    };
    const focusAfter = () => {
        const panel = panelRef.current;
        const anchor = anchorRef.current;
        if (!panel || !anchor) return false;
        const target = tabbables(document.body).find(
            (el) => !panel.contains(el) && !anchor.contains(el)
                && (anchor.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
        );
        if (target) target.focus();
        return !!target;
    };
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.key !== "Tab") return;
        const panel = panelRef.current;
        if (!panel) return;
        const inside = tabbables(panel);
        if (inside.length === 0) return;
        const active = document.activeElement;
        const handed = event.shiftKey
            ? (tabExits || active === inside[0]) && focusBefore()
            : (tabExits || active === inside[inside.length - 1]) && focusAfter();
        if (handed) event.preventDefault();
    };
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
        zIndex: pos.zIndex,
        // A modal dialog sets `pointer-events: none` on body; the panel is its own layer.
        pointerEvents: pos.hidden ? "none" : "auto",
        visibility: pos.hidden ? "hidden" : undefined,
        ...style,
    };
    return createPortal(
        <div ref={setRef} data-yunui-floating="" data-placement={pos.placement} style={floating} onKeyDown={handleKeyDown} {...rest}>
            <span tabIndex={0} data-yunui-focus-sentinel="" style={SENTINEL_STYLE} onFocus={focusBefore} />
            {children}
            <span tabIndex={0} data-yunui-focus-sentinel="" style={SENTINEL_STYLE} onFocus={focusAfter} />
        </div>,
        document.body,
    );
});
