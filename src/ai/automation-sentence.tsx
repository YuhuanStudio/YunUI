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

/** Roughly how many `ch` a value needs; wide scripts take two. */
const width = (text: string) => Array.from(text).reduce((sum, c) => sum + (c.codePointAt(0)! > 0x2e7f ? 2 : 1), 0);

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
export function AutomationSentence({ parts, onChange, title, enabled = false, onEnabledChange, lastRun, disabled, labels, className }: AutomationSentenceProps) {
    const L = mergeLabels(LABELS, labels);
    const sentenceId = useId();
    const off = disabled || !onChange;
    return (
        <div data-yunui="automation-sentence" className={cn("w-full min-w-0 max-w-lg rounded-2xl border border-border bg-card", className)}>
            {title != null ? <div className="px-4 pt-3 text-xs font-medium text-muted-foreground">{title}</div> : null}
            {/* The group is named by the whole sentence, so it is heard in one piece before its controls. */}
            <span id={sentenceId} hidden>{parts.map(spoken).join("")}</span>
            <div role="group" aria-labelledby={sentenceId} className="min-w-0 break-words px-4 py-2 text-base leading-10 text-foreground md:text-sm">
                {parts.map((part, index) => {
                    if (typeof part === "string") return <Fragment key={index}>{part}</Fragment>;
                    if ("options" in part) {
                        return (
                            <Picker
                                key={part.id}
                                size="sm"
                                panelWidth="auto"
                                aria-label={part.label}
                                disabled={off}
                                options={part.icon ? part.options.map((option) => ({ ...option, icon: option.icon ?? part.icon })) : part.options}
                                value={part.value}
                                onChange={(value: string) => onChange?.(part.id, value)}
                                className={cn("mx-0.5 inline-block w-fit max-w-full align-middle leading-5", VALUE)}
                            />
                        );
                    }
                    const time = part.kind === "time";
                    return (
                        <span key={part.id} className={cn(fieldBoxClass({ size: "sm", disabled: off }), "mx-0.5 inline-flex w-fit max-w-full gap-1.5 border-transparent bg-hover px-3 align-middle leading-5")}>
                            {part.icon != null ? <span aria-hidden className="flex shrink-0 text-muted-foreground [&_svg]:size-3.5">{part.icon}</span> : null}
                            <input
                                type={time ? "time" : "text"}
                                aria-label={part.label}
                                value={part.value}
                                disabled={off}
                                placeholder={time ? undefined : (part as { placeholder?: string }).placeholder}
                                onChange={(event) => onChange?.(part.id, event.target.value)}
                                // 16px below `md`, or iOS zooms on focus.
                                className="min-w-0 max-w-full bg-transparent text-base font-medium outline-none md:text-sm [&::-webkit-calendar-picker-indicator]:hidden"
                                style={time ? undefined : { width: `${Math.max(6, width(part.value || (part as { placeholder?: string }).placeholder || "")) + 1}ch` }}
                            />
                        </span>
                    );
                })}
            </div>
            {onEnabledChange || lastRun != null ? (
                <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 border-t border-hairline px-4 py-2">
                    {onEnabledChange ? (
                        <span className="flex items-center gap-2 text-xs font-medium text-soft">
                            <Switch checked={enabled} onCheckedChange={onEnabledChange} disabled={disabled} label={L.toggle} />
                            {enabled ? L.on : L.off}
                        </span>
                    ) : <span />}
                    {lastRun != null ? <span className="min-w-0 text-xs tabular-nums text-muted-foreground">{lastRun}</span> : null}
                </div>
            ) : null}
        </div>
    );
}
