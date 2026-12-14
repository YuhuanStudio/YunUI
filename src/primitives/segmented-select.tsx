"use client";

import { LucideIcon } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { balancedBreaks } from "../lib/balanced-breaks";

export interface SegmentedOption<T = string> {
    /** The value reported to `onChange` when selected. */
    value: T;
    /** Display text for the segment. */
    label: string;
    /** Optional native tooltip (`title`) for the segment. */
    desc?: string;
    /** Optional Lucide icon shown before the label. */
    icon?: LucideIcon;
}

interface SegmentedSelectProps<T = string> {
    /** The selectable segments. */
    options: SegmentedOption<T>[];
    /** Currently selected value (controlled). */
    value: T;
    /** Called with the chosen segment's value. */
    onChange: (value: T) => void;
    className?: string;
    /** Disable interaction and dim the control. */
    disabled?: boolean;
    /**
     * Break the row into balanced lines instead of letting the last one run short (six options that
     * fit five per line go three and three, never five and one). Never uses more lines than the
     * default wrap. After YunDesign's `YunWrap(balanced:)`.
     */
    wrap?: boolean;
    /**
     * Give every option on a line an equal share of the width so both edges are flush and a wrapped
     * control reads as a grid drawn on purpose. Implies `wrap`. After YunDesign's `YunWrap(fills:)`.
     */
    fill?: boolean;
}

const GAP = 4;

/** Inline segmented control — a row of buttons where one option is active at a time.
 *  For 2-5 always-visible choices (not a dropdown); see `Select`'s doc for "which select do I use".
 *  `wrap` balances line breaks and `fill` makes each line flush on both edges; both are opt-in. */
export function SegmentedSelect<T = string>({
    options,
    value,
    onChange,
    className,
    disabled = false,
    wrap = false,
    fill = false,
}: SegmentedSelectProps<T>) {
    const balance = wrap || fill;
    const containerRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);
    const [lines, setLines] = useState<number[][] | null>(null);
    const signature = options.map((opt) => `${String(opt.value)}\u0000${opt.label}`).join("\u0001");

    useLayoutEffect(() => {
        if (!balance) return;
        const container = containerRef.current;
        const measure = measureRef.current;
        if (!container || !measure) return;
        const compute = () => {
            const available = container.getBoundingClientRect().width;
            const widths = Array.from(measure.children, (child) => (child as HTMLElement).getBoundingClientRect().width);
            // Unmeasurable (no layout yet): keep the default wrapping.
            if (!(available > 0) || widths.some((w) => !(w > 0))) {
                setLines(null);
                return;
            }
            const next = balancedBreaks(widths, available, GAP, true);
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
        // `signature` re-measures when options change; widths come from the DOM.
    }, [balance, signature]);


    const renderOption = (opt: SegmentedOption<T>, shared?: boolean): ReactNode => {
        const Icon = opt.icon;
        return (
            <button
                key={String(opt.value)}
                type="button"
                onClick={() => !disabled && onChange(opt.value)}
                disabled={disabled}
                aria-pressed={value === opt.value}
                title={opt.desc}
                className={cn(
                    "inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium border border-border rounded-lg whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) ease cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                    value === opt.value
                        ? // Same language as .btn-primary: a full-strength foreground outline. The
                          // previous accent-subtle fill matched the unselected muted fill in every
                          // theme (identical in light), so the current choice was invisible.
                          "text-foreground border-foreground bg-foreground/[0.06] shadow-xs hover:bg-foreground/10"
                        : "text-muted-foreground border-(--border-default) bg-muted/50 hover:text-foreground hover:border-(--border-strong) hover:bg-muted",
                    disabled && "opacity-50 cursor-not-allowed pointer-events-none",
                    shared && "min-w-0"
                )}
            >
                {Icon && <Icon size={14} />}
                {opt.label}
            </button>
        );
    };

    if (!balance) {
        return <div className={cn("flex gap-1 flex-wrap", className)}>{options.map((opt) => renderOption(opt))}</div>;
    }

    // Natural widths come from an inert, invisible copy so `fill` stretching never feeds back into the measurement.
    const ghost = (
        <div
            ref={measureRef}
            aria-hidden="true"
            data-yunui="segmented-measure"
            className="pointer-events-none invisible absolute left-0 top-0 flex h-0 overflow-hidden"
        >
            {options.map((opt) => {
                const Icon = opt.icon;
                return (
                    <span
                        key={String(opt.value)}
                        className="inline-flex shrink-0 items-center justify-center gap-2 border px-3 py-1.5 text-xs font-medium whitespace-nowrap"
                    >
                        {Icon && <Icon size={14} />}
                        {opt.label}
                    </span>
                );
            })}
        </div>
    );

    return (
        <div
            ref={containerRef}
            data-yunui="segmented-select"
            data-layout={fill ? "fill" : "wrap"}
            className={cn("relative flex flex-col gap-1.5", className)}
        >
            {ghost}
            {(lines ?? [options.map((_, i) => i)]).map((line) => (
                <div
                    key={line.join("-")}
                    data-line=""
                    className={cn(lines === null ? "flex flex-wrap gap-1" : fill ? "grid gap-1" : "flex gap-1")}
                    style={lines !== null && fill ? { gridTemplateColumns: `repeat(${line.length}, minmax(0, 1fr))` } : undefined}
                >
                    {line.map((i) => renderOption(options[i]!, fill))}
                </div>
            ))}
        </div>
    );
}

interface SegmentedMultiSelectProps<T = string> {
    options: SegmentedOption<T>[];
    /** The values currently on (controlled). */
    value: T[];
    onChange: (value: T[]) => void;
    /** Accessible name for the group, e.g. "Repeat on". */
    label?: string;
    className?: string;
    disabled?: boolean;
}

/** Like `SegmentedSelect`, but any number of segments can be on (days of the week, filters). Same look as the
 *  single choice: the ones that are on take the full-strength foreground outline. */
export function SegmentedMultiSelect<T = string>({
    options,
    value,
    onChange,
    label,
    className,
    disabled = false,
}: SegmentedMultiSelectProps<T>) {
    return (
        <div role="group" aria-label={label} className={cn("flex gap-1 flex-wrap", className)}>
            {options.map((opt) => {
                const on = value.includes(opt.value);
                return (
                    <button
                        key={String(opt.value)}
                        type="button"
                        onClick={() =>
                            !disabled && onChange(on ? value.filter((v) => v !== opt.value) : [...value, opt.value])
                        }
                        disabled={disabled}
                        aria-pressed={on}
                        title={opt.desc}
                        className={cn(
                            "inline-flex min-w-9 items-center justify-center gap-2 px-2.5 py-1.5 text-xs font-medium border rounded-lg whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard) cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                            on
                                ? "text-foreground border-foreground bg-foreground/[0.06] shadow-xs hover:bg-foreground/10"
                                : "text-muted-foreground border-(--border-default) bg-muted/50 hover:text-foreground hover:border-(--border-strong) hover:bg-muted",
                            disabled && "opacity-50 cursor-not-allowed pointer-events-none",
                        )}
                    >
                        {opt.icon && <opt.icon size={14} />}
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
}
