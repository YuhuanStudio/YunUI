"use client";

import { useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../lib/cn";
import { balancedBreaks } from "../lib/balanced-breaks";
import { useDirection } from "@radix-ui/react-direction";
import { mirrorKey, rovingIndex } from "../lib/roving";
import { useSlidingPill } from "../lib/use-sliding-pill";
import { TabsPill, tabsListClass, tabsTriggerClass } from "./tabs";

export interface SegmentedItem<T = string> {
    /** Reported to `onChange`. */
    value: T;
    label: string;
    /** Native tooltip. */
    desc?: string;
    icon?: LucideIcon;
}

interface SegmentedBaseProps<T> {
    options: SegmentedItem<T>[];
    disabled?: boolean;
    /** Accessible name of the group. */
    "aria-label"?: string;
    className?: string;
}

export interface SegmentedSingleProps<T = string> extends SegmentedBaseProps<T> {
    multiple?: false;
    value: T;
    /** `T` comes from the options and the value, so a state setter can be passed as it is. */
    onChange: (value: NoInfer<T>) => void;
    /** Break a long row into balanced lines (three and three, never five and one). */
    wrap?: boolean;
    /** Give the segments of a line equal widths, flush on both edges. Implies `wrap`. */
    fill?: boolean;
    /** On a phone the tray spans its row and the segments share it. */
    fillOnPhone?: boolean;
}

export interface SegmentedMultipleProps<T = string> extends SegmentedBaseProps<T> {
    /** Any number can be on: separate chips instead of one tray. */
    multiple: true;
    value: T[];
    onChange: (value: NoInfer<T>[]) => void;
}

export type SegmentedProps<T = string> = SegmentedSingleProps<T> | SegmentedMultipleProps<T>;

const GAP = 2;
const track = "rounded-2xl bg-(--tray-track,var(--bg-elevated)) p-0.5";
const segment = "inline-flex h-6 items-center justify-center gap-1.5 rounded-full px-2.5 py-0 text-xs font-medium whitespace-nowrap";
const motion = "transition-[color,background-color] duration-(--dur-fast) ease-(--ease-standard)";

/**
 * A few choices that stay in sight. One of them on is a tray with a sliding highlight; `multiple` makes them
 * separate chips. For more than about five choices use `Picker`; for page sections use `NavTabs`.
 */
// Overloads and not the union: against the union, `T` was inferred from `value` as the whole array.
export function Segmented<T = string>(props: SegmentedMultipleProps<T>): ReactElement;
export function Segmented<T = string>(props: SegmentedSingleProps<T>): ReactElement;
export function Segmented<T = string>(props: SegmentedProps<T>) {
    const { options, disabled = false, className } = props;
    if (props.multiple) {
        return (
            <div role="group" aria-label={props["aria-label"]} className={cn("flex flex-wrap gap-1", className)}>
                {options.map((opt) => {
                    const on = props.value.includes(opt.value);
                    return (
                        <button
                            key={String(opt.value)}
                            type="button"
                            disabled={disabled}
                            aria-pressed={on}
                            title={opt.desc}
                            onClick={() => props.onChange(on ? props.value.filter((v) => v !== opt.value) : [...props.value, opt.value])}
                            className={cn(segment, motion, "focus-ring h-7 min-w-9 disabled:pointer-events-none disabled:opacity-50", on ? "bg-primary text-primary-foreground [--color-muted-foreground:var(--color-primary-foreground)] [--text-tertiary:var(--color-primary-foreground)]" : "bg-hover text-soft hover:bg-selected hover:text-foreground")}
                        >
                            {opt.icon && <opt.icon size={13} aria-hidden />}
                            {opt.label}
                        </button>
                    );
                })}
            </div>
        );
    }
    if (props.wrap || props.fill) return <BalancedSegments {...props} />;
    return <Tray {...props} />;
}

/**
 * One value in one tray: a tab list of its own, with the markup, keys and focus of Radix Tabs (arrows choose as they
 * go, Tab enters on the chosen one) and none of its thirty components per tray. There are no panels, so no
 * `aria-controls`.
 */
function Tray<T>({ options, value, onChange, disabled = false, fillOnPhone, className, "aria-label": label }: SegmentedSingleProps<T>) {
    const at = options.findIndex((o) => o.value === value);
    // "ltr" unless a host's DirectionProvider says otherwise
    const direction = useDirection();
    const { containerRef, pillRef } = useSlidingPill<HTMLDivElement, HTMLSpanElement>('[data-state="active"]', [at, options.map((o) => o.label).join("\u0001")]);
    const choose = (index: number) => {
        if (index !== at) onChange(options[index].value);
    };
    return (
        <div dir={direction} data-orientation="horizontal" className={cn("w-fit max-w-full", fillOnPhone && "max-sm:w-full", className)}>
            <div
                ref={containerRef}
                role="tablist"
                aria-orientation="horizontal"
                // Height follows the content, so a row that wraps grows its tray instead of spilling out of it.
                className={tabsListClass(true, cn(track, "h-auto max-w-full flex-wrap justify-start gap-0.5 overflow-visible", fillOnPhone && "max-sm:w-full"))}
                aria-label={label}
                data-yunui="segmented"
                data-orientation="horizontal"
            >
                <TabsPill ref={pillRef} />
                {options.map(({ value: key, label: text, icon: Icon, desc }, index) => {
                    const on = index === at;
                    return (
                        <button
                            key={String(key)}
                            type="button"
                            role="tab"
                            aria-selected={on}
                            data-state={on ? "active" : "inactive"}
                            data-disabled={disabled ? "" : undefined}
                            disabled={disabled}
                            className={tabsTriggerClass(
                                cn(
                                    segment,
                                    "max-sm:h-8",
                                    fillOnPhone && "max-sm:flex-1",
                                    "data-[state=active]:bg-transparent data-[state=active]:text-[color:var(--brand-ink,var(--text-primary))] data-[state=active]:shadow-none data-[state=inactive]:text-soft",
                                ),
                            )}
                            title={desc}
                            data-orientation="horizontal"
                            // one stop for Tab: the chosen segment, or the first when none is
                            tabIndex={index === Math.max(at, 0) ? 0 : -1}
                            onMouseDown={(event) => {
                                if (event.button === 0 && !event.ctrlKey) choose(index);
                                else event.preventDefault();
                            }}
                            onFocus={() => choose(index)}
                            onKeyDown={(event) => {
                                if (event.key === " " || event.key === "Enter") return choose(index);
                                if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                                let move = event.key === "PageUp" ? "Home" : event.key === "PageDown" ? "End" : event.key;
                                move = mirrorKey(move, direction);
                                const to = rovingIndex(move, index, options.length, "horizontal");
                                if (to === null) return;
                                event.preventDefault();
                                (event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="tab"]')[to])?.focus();
                            }}
                        >
                            {Icon && <Icon size={13} aria-hidden />}
                            {text}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

/** Lines are chosen from the measured widths, so this one lays its segments out itself. */
function BalancedSegments<T>({ options, value, onChange, disabled, fill, className, "aria-label": label }: SegmentedSingleProps<T>) {
    const containerRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);
    const [lines, setLines] = useState<number[][] | null>(null);
    const signature = options.map((opt) => `${String(opt.value)}\u0000${opt.label}`).join("\u0001");
    useLayoutEffect(() => {
        const container = containerRef.current;
        const measure = measureRef.current;
        if (!container || !measure) return;
        const compute = () => {
            const available = container.getBoundingClientRect().width - 4;
            const widths = Array.from(measure.children, (child) => (child as HTMLElement).getBoundingClientRect().width);
            // Unmeasurable (no layout yet): keep the default wrapping.
            if (!(available > 0) || widths.some((w) => !(w > 0))) return setLines(null);
            // Filled lines share their width equally, so every segment needs room for the longest label.
            const widest = Math.max(...widths);
            const next = balancedBreaks(fill ? widths.map(() => widest) : widths, available, GAP, true);
            setLines((prev) => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
        };
        compute();
        if (typeof ResizeObserver === "undefined") {
            window.addEventListener("resize", compute);
            return () => window.removeEventListener("resize", compute);
        }
        const observer = new ResizeObserver(compute);
        observer.observe(container);
        return () => observer.disconnect();
    }, [signature, fill]);

    const body = (opt: SegmentedItem<T>): ReactNode => <>{opt.icon && <opt.icon size={13} aria-hidden />}{opt.label}</>;
    return (
        <div ref={containerRef} role="group" aria-label={label} data-yunui="segmented-select" data-layout={fill ? "fill" : "wrap"} className={cn("relative w-full", className)}>
            {/* Natural widths come from an unseen copy, so stretching never feeds back into the measurement. */}
            <div ref={measureRef} aria-hidden="true" data-yunui="segmented-measure" className="pointer-events-none invisible absolute left-0 top-0 flex h-0 overflow-hidden">
                {options.map((opt) => <span key={String(opt.value)} className={cn(segment, "shrink-0")}>{body(opt)}</span>)}
            </div>
            <div className={cn(track, "flex flex-col gap-0.5", !fill && "w-fit max-w-full")}>
                {(lines ?? [options.map((_, i) => i)]).map((line) => (
                    <div
                        key={line.join("-")}
                        data-line=""
                        className={cn(lines === null ? "flex flex-wrap gap-0.5" : fill ? "grid gap-0.5" : "flex gap-0.5")}
                        style={lines !== null && fill ? { gridTemplateColumns: `repeat(${line.length}, minmax(0, 1fr))` } : undefined}
                    >
                        {line.map((i) => {
                            const opt = options[i];
                            const on = value === opt.value;
                            return (
                                <button
                                    key={String(opt.value)}
                                    type="button"
                                    disabled={disabled}
                                    aria-pressed={on}
                                    title={opt.desc}
                                    onClick={() => onChange(opt.value)}
                                    // a label longer than the whole line breaks inside its capsule, never touching its ends
                                    className={cn(segment, motion, "focus-ring-inset", fill && "h-auto min-h-6 whitespace-normal py-0.5 text-center leading-tight", "min-w-0 disabled:pointer-events-none disabled:opacity-50", on ? "bg-(--tray-selected,var(--bg-card)) text-[color:var(--brand-ink,var(--text-primary))] ring-1 ring-(--tray-selected-ring,var(--border-subtle))" : "text-soft hover:text-foreground")}
                                >
                                    {body(opt)}
                                </button>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}
