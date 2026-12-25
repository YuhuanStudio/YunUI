"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "../lib/cn";
import { Tabs, TabsList, TabsTrigger } from "./index";

export interface SegmentedTrayOption<T extends string = string> {
    /** The value reported to `onChange` when selected. */
    value: T;
    /** Display text for the segment. */
    label: string;
    /** Optional Lucide icon shown before the label. */
    icon?: LucideIcon;
}

export interface SegmentedTrayProps<T extends string = string> {
    options: SegmentedTrayOption<T>[];
    /** Currently selected value (controlled). */
    value: T;
    onChange: (value: T) => void;
    /** Accessible name of the group. */
    "aria-label"?: string;
    /**
     * On a phone the tray spans its row and the segments share it equally, so stacked trays line up.
     * @defaultValue false
     */
    fillOnPhone?: boolean;
    className?: string;
}

/**
 * A segmented control drawn as one recessed tray with a raised, sliding highlight on the selected
 * segment (instead of a row of separately bordered buttons). Built from `Tabs` with the sliding
 * indicator, so it is keyboard- and screen-reader-correct; no tab panels are rendered. The track and
 * highlight read `--tray-track`, `--tray-selected` and `--tray-selected-ring`, which the stylesheet
 * defines for light and dark. For two to five always-visible choices; `SegmentedSelect` is the
 * bordered-button variant that can also balance wrapped lines.
 */
export function SegmentedTray<T extends string = string>({
    options,
    value,
    onChange,
    className,
    "aria-label": ariaLabel,
    fillOnPhone = false,
}: SegmentedTrayProps<T>) {
    return (
        <Tabs value={value} onValueChange={(v) => onChange(v as T)} className={cn(fillOnPhone && "max-sm:w-full", className)}>
            <TabsList
                indicator
                aria-label={ariaLabel}
                data-yunui="segmented-tray"
                className={cn("h-8 flex-wrap gap-0.5 rounded-lg bg-(--tray-track,var(--bg-elevated)) p-0.5 max-sm:h-10", fillOnPhone && "max-sm:w-full")}
            >
                {options.map(({ value: v, label, icon: Icon }) => (
                    <TabsTrigger
                        key={v}
                        value={v}
                        // No tab panels are rendered: Radix would point aria-controls at a panel that does not exist.
                        aria-controls={undefined}
                        className={cn(
                            "h-7 gap-1.5 rounded-md px-2.5 py-0 text-xs max-sm:h-9",
                            fillOnPhone && "max-sm:flex-1",
                            "data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none",
                            "data-[state=inactive]:text-muted-foreground",
                        )}
                    >
                        {Icon && <Icon size={13} />}
                        {label}
                    </TabsTrigger>
                ))}
            </TabsList>
        </Tabs>
    );
}
