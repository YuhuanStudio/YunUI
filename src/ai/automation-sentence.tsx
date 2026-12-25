"use client";

import { Fragment, useId, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { mergeLabels } from "../lib/merge-labels";
import { fieldBoxClass } from "../primitives/parts";
import { Picker, type PickerOption } from "../primitives/picker";
import { Switch } from "../primitives/switch";

interface AutomationSlot {
    /** Reported to `onChange`. */
    id: string;
    /** What this part is ("Trigger", "Time"): names the control. */
    label: string;
    value: string;
    /** A glyph in the capsule. */
    icon?: ReactNode;
}

export type AutomationPart =
    | string
    | (AutomationSlot & { kind?: "choice"; options: PickerOption[] })
    | (AutomationSlot & { kind: "text"; placeholder?: string })
    | (AutomationSlot & { kind: "time" });

export interface AutomationSentenceLabels {
    on?: string;
    off?: string;
    /** Name of the switch. */
    toggle?: string;
}

const LABELS: Required<AutomationSentenceLabels> = { on: "On", off: "Off", toggle: "Run this automation" };

export interface AutomationSentenceProps {
    /** Words and variable parts, in reading order. Spaces belong to the words. */
    parts: readonly AutomationPart[];
    onChange?: (id: string, value: string) => void;
    title?: ReactNode;
    enabled?: boolean;
    /** Shows the on/off switch in the foot. */
    onEnabledChange?: (enabled: boolean) => void;
    /** Host-formatted: "Last run 2 hours ago". */
    lastRun?: ReactNode;
    disabled?: boolean;
    labels?: AutomationSentenceLabels;
    className?: string;
}

/** Punctuation that belongs to what stands before it: it may not start a line or float off its capsule. */
const CLOSING = /^[,.;:!?…，。、；：！？）)」』】]+/u;

const spoken = (part: AutomationPart) => {
    if (typeof part === "string") return part;
    if ("options" in part) return part.options.find((option) => option.value === part.value)?.label ?? part.value;
    return part.value || ("placeholder" in part ? part.placeholder : undefined) || part.label;
};

// A value is set in the size of the sentence around it and marked by a fill, so the line still reads as one.
const VALUE = "[&_button]:border-transparent [&_button]:bg-hover [&_button]:text-base [&_button]:font-medium md:[&_button]:text-sm";

/**
 * A rule written as a sentence: its variable parts are capsules to pick or type in, with on/off and the last run below.
 * Presentational: the host owns the values. Adapts Beautiful UI's `AutomationSentence.tsx` (commit d89776f, MIT).
 */
export function AutomationSentence({ parts, onChange, title, enabled, onEnabledChange, lastRun, disabled, labels, className }: AutomationSentenceProps) {
    const L = mergeLabels(LABELS, labels);
    const sentenceId = useId();
    const off = disabled || !onChange;
    // Switched off, the rule reads as not in force.
    const muted = enabled === false;
    const slot = (part: Exclude<AutomationPart, string>) => {
        if ("options" in part) {
            // The part's glyph says what the slot is, so it stands on the slot; on every row of the list it would say nothing.
            const own = part.options.find((option) => option.value === part.value)?.icon;
            const glyph = part.icon != null && own == null;
            return (
                <span className="relative min-w-0 max-w-full">
                    {glyph ? <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 z-10 flex -translate-y-1/2 text-muted-foreground [&_svg]:size-3.5">{part.icon}</span> : null}
                    <Picker
                        size="sm"
                        panelWidth="auto"
                        aria-label={part.label}
                        disabled={off}
                        options={part.options}
                        value={part.value}
                        onChange={(value: string) => onChange?.(part.id, value)}
                        labels={{ placeholder: part.label }}
                        className={cn("inline-block w-fit max-w-full align-middle", VALUE, glyph && "[&_button]:pl-8", muted && "[&_button]:text-muted-foreground")}
                    />
                </span>
            );
        }
        const time = part.kind === "time";
        const placeholder = time ? undefined : (part as { placeholder?: string }).placeholder || part.label;
        // 16px below `md`, or iOS zooms on focus.
        const type = "text-base font-medium md:text-sm";
        return (
            <span className={cn(fieldBoxClass({ size: "sm", disabled: off }), "inline-flex w-fit min-w-0 max-w-full gap-1.5 border-transparent bg-hover px-3")}>
                {part.icon != null ? <span aria-hidden className="flex shrink-0 text-muted-foreground [&_svg]:size-3.5">{part.icon}</span> : null}
                {/* The words themselves, unseen, give a typed slot exactly its width in any script. */}
                <span className="inline-grid min-w-0 max-w-full">
                    {time ? null : <span aria-hidden className={cn(type, "invisible min-w-[3ch] overflow-hidden whitespace-pre [grid-area:1/1]")}>{part.value || placeholder}</span>}
                    <input
                        type={time ? "time" : "text"}
                        size={time ? undefined : 1}
                        aria-label={part.label}
                        value={part.value}
                        disabled={off}
                        placeholder={placeholder}
                        onChange={(event) => onChange?.(part.id, event.target.value)}
                        className={cn(type, "w-full min-w-0 bg-transparent outline-none [grid-area:1/1] [&::-webkit-calendar-picker-indicator]:hidden", muted && "text-muted-foreground")}
                    />
                </span>
            </span>
        );
    };
    return (
        <div data-yunui="automation-sentence" className={cn("w-full min-w-0 max-w-lg rounded-2xl border border-border bg-card", className)}>
            {title != null ? <div className="px-4 pt-3 text-xs font-medium text-muted-foreground">{title}</div> : null}
            {/* The group is named by the whole sentence, so it is heard in one piece before its controls. */}
            <span id={sentenceId} hidden>{parts.map(spoken).join("")}</span>
            <div role="group" aria-labelledby={sentenceId} className={cn("min-w-0 break-words px-4 py-2 text-base leading-10 md:text-sm", muted ? "text-muted-foreground" : "text-foreground")}>
                {parts.map((part, index) => {
                    // What closes a clause goes with the slot before it.
                    if (typeof part === "string") {
                        const taken = index > 0 && typeof parts[index - 1] !== "string" ? CLOSING.exec(part)?.[0].length ?? 0 : 0;
                        return <Fragment key={index}>{part.slice(taken)}</Fragment>;
                    }
                    const next = parts[index + 1];
                    const punctuation = typeof next === "string" ? CLOSING.exec(next)?.[0] : undefined;
                    return (
                        <span key={part.id} className={cn("ml-0.5 inline-flex max-w-full items-center whitespace-nowrap align-middle leading-5", punctuation ? undefined : "mr-0.5")}>
                            {slot(part)}
                            {punctuation ? <span className="shrink-0 pl-px">{punctuation}</span> : null}
                        </span>
                    );
                })}
            </div>
            {onEnabledChange || lastRun != null ? (
                <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-t border-hairline px-4 py-2">
                    {onEnabledChange ? (
                        <span className="flex items-center gap-2 text-xs font-medium text-soft">
                            <Switch checked={enabled ?? false} onCheckedChange={onEnabledChange} disabled={disabled} label={L.toggle} />
                            {enabled ? L.on : L.off}
                        </span>
                    ) : <span />}
                    {lastRun != null ? <span className="min-w-0 text-xs tabular-nums text-muted-foreground">{lastRun}</span> : null}
                </div>
            ) : null}
        </div>
    );
}
