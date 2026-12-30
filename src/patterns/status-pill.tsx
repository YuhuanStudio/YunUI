"use client";

import { cloneElement, createContext, isValidElement, useContext, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { HoverTip } from "../primitives/hover-tip";

// =====================================================
// STATUS PILL / STATUS PILL BAR
// Ported in spirit from YunDesign's `YunStatusPill` (YunAudio, Pocket3-Controller).
// A pill alone is a small capsule: optional dot, a label, an optional mono value. Several in a bar are a line of
// readings instead: words and figures with even space, a dot only where there is a state. Tone is
// carried by the dot alone, never by the text or a saturated fill, so a row of pills
// does not turn into a traffic light. The bar is a wrapping row — not a
// second panel — and a pill with nothing to say is simply not rendered by the host.
// Two words per pill; the full sentence goes in `help` (tooltip + screen readers).
// =====================================================

export type StatusPillTone = "neutral" | "success" | "warning" | "danger" | "info";

const toneColor: Record<StatusPillTone, string> = {
    neutral: "var(--text-secondary)",
    success: "var(--success)",
    warning: "var(--warning)",
    danger: "var(--error)",
    info: "var(--info)",
};

/** Set by `StatusPillBar` when it holds more than one: the pills are then a line of readings, not capsules. */
const InRow = createContext(false);

export interface StatusPillProps extends HTMLAttributes<HTMLElement> {
    /** The pill's word ("Engine", "TTFT"). Keep it to one or two words. */
    label: ReactNode;
    /** Optional measured value, set in the monospaced face with tabular digits. */
    value?: ReactNode;
    tone?: StatusPillTone;
    /** The value takes the tone's colour too, for a reading that must be seen (an overload). @defaultValue false */
    toneValue?: boolean;
    /** "floating": on its own ground with an edge, for a pill that lies over content. @defaultValue "plain" */
    surface?: "plain" | "floating";
    /** Reserve this many `ch` for the value, left-aligned, so a changing reading never resizes the pill. */
    valueMinCh?: number;
    /** Leading status dot in the tone colour. Default: shown, except on a `neutral` reading in a row. */
    dot?: boolean;
    /** Leading glyph that replaces the dot (a dot and an icon together read as a badge). */
    icon?: ReactNode;
    /** The sentence behind the two words: shown as a tooltip and read by assistive tech. */
    help?: ReactNode;
    /**
     * Flat reading: no capsule fill, the value in the body face with tabular digits
     * (mono stays for ids and code). A dot plus plain muted text, for a bottom status band.
     */
    flat?: boolean;
    /**
     * Render the single child element as the pill's root instead of an `<li>`, so the pill can be
     * a button. The child gets the pill classes, data attributes and props; the pill's content
     * (dot, label, value) replaces the child's children.
     */
    asChild?: boolean;
    className?: string;
}

export function StatusPill({
    label,
    value,
    valueMinCh,
    toneValue = false,
    surface = "plain",
    tone = "neutral",
    dot,
    icon,
    help,
    flat: flatProp,
    asChild = false,
    className,
    children,
    ...rest
}: StatusPillProps) {
    const color = toneColor[tone];
    const row = useContext(InRow) && flatProp === undefined && surface !== "floating";
    const floating = surface === "floating";
    const flat = !floating && (flatProp ?? row);
    // a dot stands for a state: a figure in a row has none
    const dotted = dot ?? !(row && tone === "neutral");
    const rootClass = cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap leading-none",
        flat ? "text-xs" : "rounded-full px-2.5 py-1 text-2xs yunui-fine-print",
        // the edge is drawn inside: the pill stays the size of its neighbours
        !flat && (floating ? "bg-card shadow-[inset_0_0_0_1px_var(--border-default)]" : "bg-muted"),
        row && "h-5",
        className
    );
    const content = (
        <>
            {icon != null ? (
                <span aria-hidden className="inline-flex shrink-0 items-center [&>svg]:size-[11px]" style={{ color }}>
                    {icon}
                </span>
            ) : dotted ? (
                <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
            ) : null}
            <span className={row && value != null ? "text-muted-foreground" : "text-soft"}>{label}</span>
            {value != null && (
                <span
                    className={cn(row ? "font-medium tabular-nums" : flat ? "tabular-nums" : "font-mono font-medium tabular-nums", valueMinCh != null && "inline-block text-left")}
                    style={{ color: toneValue && tone !== "neutral" ? color : flat && !row ? "var(--text-secondary)" : "var(--text-primary)", minWidth: valueMinCh != null ? `${valueMinCh}ch` : undefined }}
                >
                    {value}
                </span>
            )}
            {help != null && <span className="sr-only">{help}</span>}
        </>
    );
    // asChild: the single child element becomes the root, merged like Button's asChild.
    const child = asChild && isValidElement<{ className?: string; children?: ReactNode }>(children) ? children : null;
    const pill = child ? (
        cloneElement(child, {
            ...rest,
            "data-tone": tone,
            "data-flat": flat ? "" : undefined,
            // a pill drawn about 20px tall still needs a 24px target when it is a button
            className: cn(rootClass, "hit-area", row && "-mx-1.5 rounded-full px-1.5 hover:bg-hover", child.props.className),
            children: content,
        } as Record<string, unknown>)
    ) : (
        <li {...rest} data-tone={tone} data-flat={flat ? "" : undefined} className={rootClass}>
            {content}
        </li>
    );
    if (help == null) return pill;
    return (
        <HoverTip content={help} describes className="max-w-xs whitespace-normal">
            {pill}
        </HoverTip>
    );
}

export interface StatusPillBarProps {
    /** Accessible name of the band ("Last request"). */
    ariaLabel?: string;
    /** Announce changes politely (role="status"). Leave off for fast-changing readings. */
    live?: boolean;
    children?: ReactNode;
    className?: string;
}

/**
 * The wrapping bottom band. Renders nothing at all when it has no children, so a
 * band with nothing to say leaves no gap. Gaps are 8px, 4px above and 12px below
 * (YunAudio's statusBandTopPadding / BottomPadding) unless `className` overrides.
 */
export function StatusPillBar({ ariaLabel, live = false, children, className }: StatusPillBarProps) {
    const items = Array.isArray(children) ? children.flat(Infinity).filter(Boolean) : children;
    if (items == null || items === false || (Array.isArray(items) && items.length === 0)) return null;
    const row = Array.isArray(items) && items.length > 1;
    return (
        <InRow.Provider value={row}>
            <ul
                aria-label={ariaLabel}
                role={live ? "status" : undefined}
                className={cn("m-0 flex list-none flex-wrap items-center px-6 pb-3 pt-1", row ? "gap-x-4 gap-y-1" : "gap-2", className)}
            >
                {children}
            </ul>
        </InRow.Provider>
    );
}
