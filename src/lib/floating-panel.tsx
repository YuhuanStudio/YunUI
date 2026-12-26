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
    /** The side taken while it has the room: `"top"` for a control at the foot of what it belongs to. */
    side?: "top";
}

const INITIAL: FloatingPosition = { left: 0, top: 0, maxWidth: 0, placement: "bottom" };

const CLIPS = /(auto|scroll|hidden|clip|overlay)/;

/** True when the anchor is entirely outside the viewport or outside a scroll / clipping ancestor. */
function anchorOutOfView(clips: readonly Element[], a: DOMRect, view: { width: number; height: number }) {
    if (a.width === 0 && a.height === 0) return false; // not laid out
    let left = 0, top = 0, right = view.width, bottom = view.height;
    for (const p of clips) {
        const r = p.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue; // not laid out (display: none, or no layout engine)
        left = Math.max(left, r.left);
        top = Math.max(top, r.top);
        right = Math.min(right, r.right);
        bottom = Math.min(bottom, r.bottom);
    }
    return a.bottom <= top || a.top >= bottom || a.right <= left || a.left >= right;
}

/** The ancestors that clip the anchor: found by their styles, once, and only their places read while scrolling. */
function clippersOf(anchor: HTMLElement) {
    const found: Element[] = [];
    for (let p = anchor.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        const style = getComputedStyle(p);
        if (CLIPS.test(style.overflowX + style.overflowY)) found.push(p);
    }
    return found;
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
    const side = opts?.side;
    const [pos, setPos] = useState<FloatingPosition>(INITIAL);
    const placementRef = useRef<"top" | "bottom">("bottom");

    useIsomorphicLayoutEffect(() => {
        if (!open) {
            placementRef.current = "bottom";
            setPos(INITIAL);
            return;
        }
        if (side) placementRef.current = side;
        const anchor = anchorRef.current;
        const el = panelRef.current;
        if (!anchor || !el) return;

        // The content's natural height and the clipping ancestors change with sizes, not with a scroll: measuring
        // them there lifted the panel's cap and laid the page out on every scrolled frame.
        let natural = 0;
        let clips: Element[] = [];
        const compute = (measure: boolean) => {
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
            if (measure) {
                clips = clippersOf(anchor);
                // The natural height, measured without the cap this hook applied last time: a
                // capped flex column reports its capped height, which would read as "fits" and
                // drop the cap on the next frame (a flicker between capped and uncapped).
                // Lifting the cap makes the panel tall enough to hold everything, so the browser clamps every
                // scroll offset in it to 0; put them back, or the list jumps to its top on every measure.
                const appliedCap = el.style.maxHeight;
                const scrolled = [el, ...Array.from(el.querySelectorAll("*"))].flatMap((box) => (box.scrollTop ? [[box, box.scrollTop] as const] : []));
                el.style.maxHeight = "";
                natural = el.scrollHeight;
                el.style.maxHeight = appliedCap;
                for (const [box, top] of scrolled) box.scrollTop = top;
            }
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
                hidden: anchorOutOfView(clips, a, view) || undefined,
                ...(placement === "bottom"
                    ? { top: Math.round(a.bottom + offset) }
                    : { bottom: Math.round(view.height - a.top + offset) }),
            };
            setPos((cur) => (
                cur.left === next.left && cur.top === next.top && cur.bottom === next.bottom
                && cur.maxHeight === next.maxHeight && cur.maxWidth === next.maxWidth
                && cur.width === next.width && cur.placement === next.placement && cur.hidden === next.hidden
                    ? cur
                    : next
            ));
        };

        let frame = 0;
        let stale = false;
        const schedule = (measure: boolean) => {
            stale ||= measure;
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                const again = stale;
                stale = false;
                compute(again);
            });
        };
        const scheduleMeasure = () => schedule(true);
        // The panel scrolling its own list moves nothing it hangs from: only a scroll outside it does.
        const onScroll = (event: Event) => {
            if (event.composedPath().includes(el)) return;
            schedule(false);
        };
        // An animation of size inside the panel changed what it holds. One elsewhere only moves the anchor, and a
        // colour fading on the row under the pointer changes nothing.
        const onSettled = (event: Event) => {
            const inside = event.composedPath().includes(el);
            const property = (event as TransitionEvent).propertyName ?? "";
            if (inside && property && !/height|width|size|padding|margin|grid|gap|flex|inset|top|bottom/.test(property)) return;
            schedule(inside);
        };
        const onResize = () => compute(true);

        compute(true);
        const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
        resizeObserver?.observe(el);
        resizeObserver?.observe(anchor);
        window.addEventListener("resize", onResize);
        window.addEventListener("scroll", onScroll, { capture: true, passive: true });
        // a dialog that opens or slides under the panel moves the anchor without scrolling or resizing it
        document.addEventListener("animationend", onSettled, true);
        document.addEventListener("transitionend", onSettled, true);
        window.visualViewport?.addEventListener("resize", scheduleMeasure);
        return () => {
            if (frame) cancelAnimationFrame(frame);
            resizeObserver?.disconnect();
            window.removeEventListener("resize", onResize);
            window.removeEventListener("scroll", onScroll, true);
            document.removeEventListener("animationend", onSettled, true);
            document.removeEventListener("transitionend", onSettled, true);
            window.visualViewport?.removeEventListener("resize", scheduleMeasure);
        };
    }, [open, align, gutter, offset, matchWidth, anchorRef, panelRef, boundaryRef, side]);

    return pos;
}

export interface FloatingPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** The element the panel hangs from (usually the trigger's wrapper). */
    anchorRef: RefObject<HTMLElement | null>;
    /** See `FloatingOptions.side`. */
    side?: "top";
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

/** What counts as a modal surface: a panel opened from inside one is kept inside it. */
const SURFACE = '[role="dialog"], [role="alertdialog"], [aria-modal="true"]';

/** The surface around the anchor, looking out through shadow roots; `null` where the top layer is not there to use. */
function surfaceOf(anchor: HTMLElement | null) {
    if (typeof HTMLElement === "undefined" || typeof HTMLElement.prototype.showPopover !== "function") return null;
    for (let el = anchor; el; el = el.parentElement ?? ((el.getRootNode() as Partial<ShadowRoot>).host as HTMLElement | undefined) ?? null) {
        if (el.matches(SURFACE)) return el;
    }
    return null;
}

// What the browser gives every popover, taken back: in the lowest layer, so any class on the panel wins.
const POPOVER_RESET = "@layer base{:where([data-yunui-floating][popover]){margin:0;border:0 solid;padding:0;inset:auto;width:auto;height:auto;overflow:visible;background:transparent;color:inherit}}";

/**
 * Inside a surface the panel would inherit the surface's type; this gives it the page's size and weight, as on `<body>`.
 * The typeface and the ink are the surface's: an app may set them on its own root and leave `<body>` with the browser's.
 */
function inheritFromPage(layer: HTMLElement | null) {
    if (!layer) return;
    const page = getComputedStyle(document.body);
    const size = parseFloat(page.fontSize);
    const line = parseFloat(page.lineHeight);
    const { color, fontFamily } = getComputedStyle(layer.parentElement ?? document.body);
    const { fontSize, fontWeight, fontStyle, letterSpacing, wordSpacing, textAlign, textTransform, textIndent, whiteSpace } = page;
    Object.assign(layer.style, { color, fontFamily, fontSize, fontWeight, fontStyle, letterSpacing, wordSpacing, textAlign, textTransform, textIndent, whiteSpace });
    // a number, as the page's own is: a length would stop following each element's size
    layer.style.lineHeight = line && size ? String(line / size) : "normal";
}

/**
 * A dropdown panel that floats: rendered into `document.body` with `position: fixed`
 * (never clipped by an ancestor's overflow), placed by {@link useFloatingPosition}.
 * Opened from inside a modal surface (`role="dialog"`, `alertdialog`, `aria-modal`), it is rendered inside that
 * element instead and shown in the browser's top layer: still unclipped, and "inside" to the surface's focus trap,
 * scroll lock, outside press and `aria-hidden`, whichever library they come from.
 * Mount it only while the dropdown is open. The panel is outside the trigger's DOM,
 * so pass its ref to `useDismissOnOutside(..., { extraRefs })`; React events still
 * bubble to the trigger's component tree, so key handlers on the wrapper keep working.
 * A host surface that closes on an outside press finds the panel by `[data-yunui-floating]`.
 */
export const FloatingPanel = forwardRef<HTMLDivElement, FloatingPanelProps>(function FloatingPanel(
    { anchorRef, align, gutter, offset, matchWidth, boundaryRef, side, maxHeightLimit, tabExits, style, children, onKeyDown, ...rest },
    forwardedRef,
) {
    const panelRef = useRef<HTMLDivElement | null>(null);
    const setRef = useCallback((node: HTMLDivElement | null) => {
        panelRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
    }, [forwardedRef]);
    const [surface] = useState(() => surfaceOf(anchorRef.current));
    // Before the position is measured: an unshown popover has no size.
    useIsomorphicLayoutEffect(() => {
        const panel = panelRef.current;
        if (!surface || !panel?.isConnected) return;
        panel.showPopover();
        return () => panel.hidePopover?.();
    }, [surface]);
    const pos = useFloatingPosition(true, anchorRef, panelRef, { align, gutter, offset, matchWidth, boundaryRef, side });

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
        // A modal dialog sets `pointer-events: none` on body; the panel is its own layer.
        pointerEvents: pos.hidden ? "none" : "auto",
        visibility: pos.hidden ? "hidden" : undefined,
        // a popover is centred by the browser unless every side is said
        ...(surface ? { margin: 0, right: "auto", top: pos.top ?? "auto", bottom: pos.bottom ?? "auto" } : null),
        ...style,
    };
    const panel = (
        <div ref={setRef} popover={surface ? "manual" : undefined} data-yunui-floating="" data-placement={pos.placement} style={floating} onKeyDown={handleKeyDown} {...rest}>
            <span tabIndex={0} data-yunui-focus-sentinel="" style={SENTINEL_STYLE} onFocus={focusBefore} />
            {children}
            <span tabIndex={0} data-yunui-focus-sentinel="" style={SENTINEL_STYLE} onFocus={focusAfter} />
        </div>
    );
    if (!surface) return createPortal(panel, document.body);
    return createPortal(
        // no box of its own, so it takes no room in the surface's layout; the popover in it is out of flow
        <div data-yunui-layer="" style={{ display: "contents" }} ref={inheritFromPage}>
            <style>{POPOVER_RESET}</style>
            {panel}
        </div>,
        surface,
    );
});
