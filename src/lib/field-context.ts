"use client";

import * as React from "react";
import { useIsomorphicLayoutEffect } from "./motion-env";

/** What a `Field` gives the one control inside it. */
export interface FieldContextValue {
    id: string;
    labelId: string | undefined;
    describedBy: string | undefined;
    invalid: boolean;
    /** The field draws the message, so the control draws none of its own. */
    messaged: boolean;
    required: boolean;
    /** Set while the field counts characters. */
    report: ((length: number, max: number | undefined) => void) | undefined;
    /** The control came with an `id` of its own: the label follows it. */
    adopt: (id: string) => void;
}

export const FieldContext = React.createContext<FieldContextValue | null>(null);

export interface FieldControlOptions {
    id?: string;
    "aria-describedby"?: string;
    /** For a text control, so the field can count it. */
    value?: unknown;
    defaultValue?: unknown;
    maxLength?: number;
}

/**
 * For a control: the id and the descriptions it takes from the `Field` around it. `field` is null outside one, and then
 * `id` and `describedBy` are the control's own. A host's own control can use it too.
 */
export function useFieldControl({ id, "aria-describedby": describedBy, value, defaultValue, maxLength }: FieldControlOptions = {}) {
    const field = React.useContext(FieldContext);
    const own = React.useId();
    const controlId = id ?? field?.id ?? own;
    useIsomorphicLayoutEffect(() => {
        if (field && id && id !== field.id) field.adopt(id);
    }, [field, id]);
    const text = value ?? defaultValue;
    const length = typeof text === "string" ? text.length : typeof value === "string" || typeof defaultValue === "string" ? 0 : undefined;
    const report = field?.report;
    useIsomorphicLayoutEffect(() => {
        // an uncontrolled field is counted as it is typed in; only its starting text is told here
        if (length !== undefined || maxLength !== undefined) report?.(length ?? 0, maxLength);
    }, [report, value === undefined ? undefined : length, maxLength]);
    return {
        field,
        id: controlId,
        describedBy: [describedBy, field?.describedBy].filter(Boolean).join(" ") || undefined,
    };
}
