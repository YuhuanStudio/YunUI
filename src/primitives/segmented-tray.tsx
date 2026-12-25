"use client";

import { Segmented, type SegmentedItem } from "./segmented";

export type SegmentedTrayOption<T extends string = string> = SegmentedItem<T>;

export interface SegmentedTrayProps<T extends string = string> {
    options: SegmentedTrayOption<T>[];
    /** Currently selected value (controlled). */
    value: T;
    onChange: (value: T) => void;
    /** Accessible name of the group. */
    "aria-label"?: string;
    /** On a phone the tray spans its row and the segments share it equally. @defaultValue false */
    fillOnPhone?: boolean;
    className?: string;
}

/** `Segmented` for one value. */
export function SegmentedTray<T extends string = string>(props: SegmentedTrayProps<T>) {
    return <Segmented<T> {...props} />;
}
