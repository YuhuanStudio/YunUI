"use client";

import { LucideIcon } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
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
    /**
     * `"tray"` draws the options as ONE recessed track with a raised selected segment, instead of a
     * row of separately bordered buttons (the YunDesign segmented control). `wrap` and `fill` do not
     * apply: the tray is a single row, and `fill` only stretches it to its container. Reads the
     * `--tray-track`, `--tray-selected` and `--tray-selected-ring` tokens when the host defines them.
     * @defaultValue "pills"
     */
    variant?: "pills" | "tray";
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
    variant = "pills",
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

    if (variant === "tray") {
        return (
            <TrayRow
                options={options}
                value={value}
                onChange={onChange}
                className={className}
                disabled={disabled}
                fill={fill}
            />
        );
    }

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
                        ? "text-foreground border-(--border-strong) bg-accent-subtle hover:bg-accent-muted hover:shadow-xs"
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

/**
 * The tray: ONE recessed track with a raised indicator that slides to the selected option
 * (YunDesign's matched-geometry segment, 0.15 s ease-out). The indicator is measured from the
 * selected button, so it follows any label width; it does not animate on first paint or when the
 * options change, and reduced motion turns the slide into a jump.
 */
function TrayRow<T>({
    options,
    value,
    onChange,
    className,
    disabled,
    fill,
}: {
    options: SegmentedOption<T>[];
    value: T;
    onChange: (value: T) => void;
    className?: string;
    disabled: boolean;
    fill: boolean;
}) {
    const rowRef = useRef<HTMLDivElement>(null);
    const [box, setBox] = useState<{ x: number; w: number } | null>(null);
    const [armed, setArmed] = useState(false);
    const selectedIndex = options.findIndex((o) => o.value === value);
    const signature = options.map((o) => String(o.value) + "\u0000" + o.label).join("\u0001");

    useLayoutEffect(() => {
        const row = rowRef.current;
        if (!row) return;
        const measure = () => {
            const el = row.querySelector<HTMLElement>('[aria-pressed="true"]');
            setBox(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
        };
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const ro = new ResizeObserver(measure);
        ro.observe(row);
        return () => ro.disconnect();
    }, [selectedIndex, signature]);

    // Slide only after the first measured paint.
    useEffect(() => {
        if (box && !armed) {
            const id = requestAnimationFrame(() => setArmed(true));
            return () => cancelAnimationFrame(id);
        }
    }, [box, armed]);

    return (
        <div
            ref={rowRef}
            data-yunui="segmented-select"
            data-variant="tray"
            className={cn(
                "relative gap-0.5 rounded-lg bg-(--tray-track,var(--bg-elevated)) p-0.5",
                fill ? "flex w-full" : "inline-flex max-w-full",
                className
            )}
        >
            {box && (
                <span
                    aria-hidden
                    data-yunui="segmented-indicator"
                    className={cn(
                        "pointer-events-none absolute bottom-0.5 top-0.5 left-0 rounded-md bg-(--tray-selected,var(--bg-card)) ring-1 ring-(--tray-selected-ring,var(--border-subtle))",
                        armed && "transition-[transform,width] duration-(--dur-slow) ease-(--ease-standard) motion-reduce:transition-none"
                    )}
                    style={{ width: box.w, transform: `translateX(${box.x}px)` }}
                />
            )}
            {options.map((opt) => {
                const Icon = opt.icon;
                const selected = value === opt.value;
                return (
                    <button
                        key={String(opt.value)}
                        type="button"
                        onClick={() => !disabled && onChange(opt.value)}
                        disabled={disabled}
                        aria-pressed={selected}
                        title={opt.desc}
                        className={cn(
                            "relative z-10 inline-flex h-7 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors duration-(--dur-fast) ease-out cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                            fill && "min-w-0 flex-1",
                            disabled && "opacity-50 cursor-not-allowed pointer-events-none"
                        )}
                    >
                        {Icon && <Icon size={13} />}
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
}
