"use client";

// Own parts with the markup, keys, pointer and form behaviour of Radix's Slider, which drew over twenty components
// and measured its thumb after every mount. The types are still Radix's, so what hosts pass does not change.
import type * as SliderPrimitive from "@radix-ui/react-slider";
import { useDirection } from "@radix-ui/react-direction";
import * as React from "react";
import { cn } from "../lib/cn";
import { useKeptRef } from "../lib/lazy-overlay";
import { trackClass } from "./chart-parts";

const BACK_KEYS = {
    "from-left": ["Home", "PageDown", "ArrowDown", "ArrowLeft"],
    "from-right": ["Home", "PageDown", "ArrowDown", "ArrowRight"],
    "from-bottom": ["Home", "PageDown", "ArrowDown", "ArrowLeft"],
    "from-top": ["Home", "PageDown", "ArrowUp", "ArrowLeft"],
};
const ARROWS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
const PAGES = ["PageUp", "PageDown"];

function decimals(value: number) {
    if (!Number.isFinite(value)) return 0;
    const text = value.toString();
    const [coefficient, exponent] = text.split("e");
    const after = coefficient.split(".")[1]?.length ?? 0;
    return exponent ? Math.max(0, after - Number(exponent)) : after;
}
const round = (value: number, places: number) => Math.round(value * 10 ** places) / 10 ** places;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Range slider with a track, filled range, and draggable thumb. */
export const Slider = React.forwardRef<
    React.ComponentRef<typeof SliderPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & {
        /**
         * Accessible name for the thumb. It has `role="slider"`, and a
         * slider with no name is announced as an unlabelled one — the value
         * without any idea what it sets.
         */
        label?: string;
        /**
         * `sm` is a thin track with a 12px thumb, for tight surfaces (a media
         * scrubber in a card, a widget). The thumb keeps a 28px touch target.
         */
        size?: "default" | "sm";
    }
>(function Slider(
    {
        className, "aria-label": ariaLabel, label = ariaLabel, size = "default", name, form, min = 0, max = 100, step = 1, orientation = "horizontal", disabled = false,
        minStepsBetweenThumbs = 0, defaultValue = [min], value, onValueChange, onValueCommit, inverted = false, dir: dirProp,
        asChild: _asChild, children: _children, style, onPointerDown, onPointerMove, onPointerUp, onKeyDown, ...props
    },
    forwarded,
) {
    const sm = size === "sm";
    const direction = useDirection(dirProp);
    const horizontal = orientation === "horizontal";
    // where the value starts: the side the lowest one is on
    const forward = horizontal ? (direction === "ltr") !== inverted : !inverted;
    const start = horizontal ? (forward ? "left" : "right") : forward ? "bottom" : "top";
    const end = horizontal ? (forward ? "right" : "left") : forward ? "top" : "bottom";

    const [own, setOwn] = React.useState(defaultValue);
    const values = value ?? own;
    const latest = React.useRef(values);
    latest.current = values;
    const initial = React.useRef(values);
    const before = React.useRef(values);
    const active = React.useRef(0);
    const keyboard = React.useRef(false);
    const rect = React.useRef<DOMRect | undefined>(undefined);
    const root = React.useRef<HTMLSpanElement>(null);
    const thumbs = () => Array.from(root.current?.querySelectorAll<HTMLElement>('[role="slider"]') ?? []);

    const set = (next: number[]) => {
        if (value === undefined) {
            latest.current = next;
            setOwn(next);
        }
        thumbs()[active.current]?.focus({ preventScroll: true, focusVisible: keyboard.current } as FocusOptions);
        keyboard.current = false;
        onValueChange?.(next);
    };
    const update = (target: number, at: number, commit = false) => {
        const places = decimals(step);
        const snapped = clamp(round(Math.round((target - min) / step) * step + min, places), min, max);
        const previous = latest.current;
        const next = [...previous];
        next[at] = snapped;
        next.sort((a, b) => a - b);
        const gap = minStepsBetweenThumbs * step;
        if (gap > 0 && next.some((n, i) => i > 0 && n - next[i - 1] < gap)) return;
        active.current = next.indexOf(snapped);
        if (String(next) === String(previous)) return;
        if (commit) onValueCommit?.(next);
        set(next);
    };

    // a form reset puts back what the slider started with
    const [inForm, setInForm] = React.useState(false);
    const reset = React.useRef(() => {});
    reset.current = () => {
        if (String(initial.current) !== String(latest.current)) set(initial.current);
    };
    React.useEffect(() => {
        const node = root.current;
        const owner = form ? node?.ownerDocument.getElementById(form) : node?.closest("form");
        if (!(owner instanceof HTMLFormElement)) return;
        setInForm(true);
        const listener = () => reset.current();
        owner.addEventListener("reset", listener);
        return () => owner.removeEventListener("reset", listener);
    }, [form]);

    const fromPointer = (event: React.PointerEvent) => {
        const box = (rect.current ??= root.current!.getBoundingClientRect());
        const length = horizontal ? box.width : box.height;
        const along = horizontal ? event.clientX - box.left : event.clientY - box.top;
        // vertical counts from the top edge, so "forward" (from the bottom) runs the other way
        const fromMin = horizontal ? forward : !forward;
        const share = length ? along / length : 0;
        return fromMin ? min + share * (max - min) : max - share * (max - min);
    };

    const percent = (n: number) => clamp((100 / (max - min)) * (n - min), 0, 100);
    const percents = values.map(percent);
    const low = values.length > 1 ? Math.min(...percents) : 0;
    const high = 100 - Math.max(...percents);
    const off = disabled ? "" : undefined;

    return (
        <span
            aria-disabled={disabled}
            data-disabled={off}
            dir={horizontal ? direction : undefined}
            data-orientation={orientation}
            data-size={size}
            // the horizontal padding is half the thumb: it stays inside the Root box at
            // both extremes instead of clipping past the track ends — very visible in
            // narrow containers like the chat settings drawer.
            className={cn("relative flex w-full touch-none select-none items-center data-[disabled]:opacity-50", sm ? "px-1.5 py-1" : "px-2.5", className)}
            {...props}
            style={{ ...style, ["--radix-slider-thumb-transform" as string]: horizontal ? "translateX(-50%)" : "translateY(50%)" }}
            ref={useKeptRef(root, forwarded)}
            onKeyDown={(event) => {
                onKeyDown?.(event as never);
                if (event.defaultPrevented) return;
                const { key } = event;
                if (key !== "Home" && key !== "End" && !PAGES.includes(key) && !ARROWS.includes(key)) return;
                event.preventDefault();
                if (disabled) return;
                keyboard.current = true;
                if (key === "Home") return update(min, 0, true);
                if (key === "End") return update(max, latest.current.length - 1, true);
                const way = BACK_KEYS[`from-${start}` as keyof typeof BACK_KEYS].includes(key) ? -1 : 1;
                const jump = PAGES.includes(key) || (event.shiftKey && ARROWS.includes(key)) ? 10 : 1;
                const places = decimals(step);
                const current = latest.current[active.current];
                const steps = (current - min) / step;
                const nearest = Math.round(steps);
                const aligned = round(nearest * step + min, places) === round(current, places);
                const next = aligned ? nearest + jump * way : way > 0 ? Math.ceil(steps) : Math.floor(steps);
                update(round(next * step + min, places), active.current, true);
            }}
            onPointerDown={(event) => {
                onPointerDown?.(event as never);
                if (event.defaultPrevented) return;
                if (!disabled) {
                    before.current = latest.current;
                    keyboard.current = false;
                }
                const target = event.target as HTMLElement;
                target.setPointerCapture(event.pointerId);
                event.preventDefault();
                if (target.getAttribute("role") === "slider") return target.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
                if (disabled) return;
                const point = fromPointer(event);
                const distances = latest.current.map((n) => Math.abs(n - point));
                update(point, distances.indexOf(Math.min(...distances)));
            }}
            onPointerMove={(event) => {
                onPointerMove?.(event as never);
                if (event.defaultPrevented || disabled) return;
                if ((event.target as HTMLElement).hasPointerCapture(event.pointerId)) update(fromPointer(event), active.current);
            }}
            onPointerUp={(event) => {
                onPointerUp?.(event as never);
                const target = event.target as HTMLElement;
                if (event.defaultPrevented || !target.hasPointerCapture(event.pointerId)) return;
                target.releasePointerCapture(event.pointerId);
                rect.current = undefined;
                if (!disabled && String(latest.current) !== String(before.current)) onValueCommit?.(latest.current);
            }}
        >
            <span data-disabled={off} data-orientation={orientation} className={cn("relative w-full grow overflow-hidden rounded-full", trackClass, sm ? "h-1" : "h-1.5")}>
                <span data-orientation={orientation} data-disabled={off} className="absolute h-full bg-[var(--fill-ink,var(--text-primary))]" style={{ [start]: `${low}%`, [end]: `${high}%` }} />
            </span>
            {/* One thumb per value: a range drew its second value with no handle to move it. */}
            {values.map((n, index) => (
                <React.Fragment key={index}>
                    {/* The thumb stays inside the track: its own width is pulled back by the share travelled. */}
                    <span style={{ position: "absolute", [start]: `${percents[index]}%`, transform: horizontal ? `translateX(${forward ? "-" : ""}${percents[index]}%)` : `translateY(${forward ? "" : "-"}${percents[index]}%)` }}>
                        <span
                            role="slider"
                            aria-label={values.length > 1 && label ? `${label} (${index + 1}/${values.length})` : label}
                            aria-valuemin={min}
                            aria-valuenow={n}
                            aria-valuemax={max}
                            aria-orientation={orientation}
                            data-orientation={orientation}
                            data-disabled={off}
                            tabIndex={disabled ? undefined : 0}
                            className={cn(
                                "relative block rounded-full bg-background shadow transition-colors data-[disabled]:pointer-events-none focus-ring",
                                sm ? "size-3 border-[1.5px] border-[color:var(--fill-ink,var(--text-primary))] before:absolute before:-inset-2 before:content-['']" : "h-5 w-5 border-2 border-[color:var(--fill-ink,var(--text-primary))] before:absolute before:-inset-1 before:content-['']",
                            )}
                            onFocus={() => { active.current = index; }}
                        />
                    </span>
                    {/* what a form reads, and what tells it of a change */}
                    {(inForm || name !== undefined || form !== undefined) && (
                        <FormValue name={name ? name + (values.length > 1 ? "[]" : "") : undefined} form={form} value={n} />
                    )}
                </React.Fragment>
            ))}
        </span>
    );
});
Slider.displayName = "Slider";

function FormValue({ value, ...props }: { name?: string; form?: string; value: number }) {
    const input = React.useRef<HTMLInputElement>(null);
    const was = React.useRef(value);
    React.useEffect(() => {
        const node = input.current;
        if (!node || was.current === value) return;
        was.current = value;
        // through the native setter, so the form's own `input` listeners hear it
        Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!.call(node, value);
        node.dispatchEvent(new Event("input", { bubbles: true }));
    }, [value]);
    return <input ref={input} style={{ display: "none" }} {...props} defaultValue={value} />;
}
