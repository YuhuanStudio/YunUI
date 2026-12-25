"use client";

import { Segmented, type SegmentedItem } from "./segmented";

export type SegmentedOption<T = string> = SegmentedItem<T>;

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
    /** Break the row into balanced lines instead of letting the last one run short. */
    wrap?: boolean;
    /** Equal widths on a line, flush on both edges. Implies `wrap`. */
    fill?: boolean;
    /** Accessible name of the group. */
    "aria-label"?: string;
}

/** `Segmented` for one value of any type. */
export function SegmentedSelect<T = string>(props: SegmentedSelectProps<T>) {
    return <Segmented<T> {...props} />;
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

/** `Segmented` with `multiple`. */
export function SegmentedMultiSelect<T = string>({ label, ...props }: SegmentedMultiSelectProps<T>) {
    return <Segmented<T> {...props} multiple aria-label={label} />;
}
