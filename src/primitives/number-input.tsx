"use client";

import * as React from "react";
import { Minus, MoveHorizontal, Plus } from "lucide-react";
import { cn } from "../lib/cn";
import { useFieldControl } from "../lib/field-context";
import { FieldError, fieldBoxClass, IconAction } from "./parts";

/** What `onChange` hands over: a number, or with `allowEmpty` also `undefined`. */
type Reported<E extends boolean> = [E] extends [true] ? number | undefined : number;

export interface NumberInputProps<E extends boolean = false> extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "defaultValue" | "type" | "size"> {
    /** Current value (controlled). */
    value?: number;
    /** Starting value of a field the host does not control; the field then keeps its own. */
    defaultValue?: number;
    /** Called with the next clamped value; with `allowEmpty`, with `undefined` when the text is deleted. */
    onChange?: (value: Reported<E>) => void;
    /**
     * The field can be empty, as for a setting where empty means automatic. Stepping from empty starts at `min`, or 0.
     * @defaultValue false
     */
    allowEmpty?: E;
    min?: number;
    max?: number;
    /** Increment/decrement step. Shift with an arrow or a drag takes ten of them. @defaultValue 1 */
    step?: number;
    /** Error message shown below the field; also switches the border to a red error style. */
    error?: string;
    /** After the number: "px", "%", "ms". Read with the field. */
    unit?: string;
    /** `sm` is 28 px tall (inspectors, toolbars); `md` 36 px like Input. @defaultValue "md" */
    size?: "sm" | "md";
    /** Drag sideways to change the value: a grip at the start of the field, or `scrubLabel` itself. */
    scrub?: boolean;
    /** A short name inside the field ("W", "Radius") that is dragged sideways; implies `scrub`. */
    scrubLabel?: React.ReactNode;
    /** The − and + buttons. @defaultValue true, and false with `scrub` */
    steppers?: boolean;
    /** Accessible labels for the steppers (English defaults). */
    labels?: { increment?: string; decrement?: string };
}

/** Pixels of drag for one step. */
const PER_STEP = 3;
const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

const NumberField = React.forwardRef<HTMLInputElement, NumberInputProps<boolean>>(
    (all, ref) => {
        const { className, value: valueProp, defaultValue, onChange: onChangeProp, allowEmpty, min, max, step = 1, error, unit, size = "md", scrub: scrubProp, scrubLabel, steppers: steppersProp, disabled, readOnly, labels, id, "aria-describedby": describedBy, "aria-label": ariaLabel, onKeyDown, onBlur, ...props } = all;
        const [own, setOwn] = React.useState(defaultValue);
        // an empty controlled field passes `value={undefined}`, so it is told by the prop being there
        const uncontrolled = valueProp === undefined && (defaultValue !== undefined ? !(allowEmpty && "value" in all) : !!allowEmpty && !("value" in all));
        const value = uncontrolled ? own : valueProp;
        const onChange = (next: number | undefined) => {
            if (uncontrolled) setOwn(next);
            // `undefined` comes only with `allowEmpty`, whose `onChange` takes it
            (onChangeProp as ((value: number | undefined) => void) | undefined)?.(next);
        };
        const { field, id: fieldId, describedBy: described } = useFieldControl({ id, "aria-describedby": describedBy });
        const shownError = field?.messaged ? undefined : error;
        const invalid = !!error || !!field?.invalid;
        const errorId = shownError ? `${fieldId}-error` : undefined;
        const unitId = unit ? `${fieldId}-unit` : undefined;
        const describedByIds = [described, unitId, errorId].filter(Boolean).join(" ") || undefined;
        const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
        const filled = typeof value === "number" && !Number.isNaN(value);
        const empty = !!allowEmpty && !filled;
        const base = filled ? value : empty ? clamp(0) : 0;
        /** Where an empty field starts. */
        const start = () => clamp(min ?? 0);
        /** Stepped from a value, without the tail that adding fractions leaves (0.1 + 0.2). */
        const stepped = (from: number, steps: number) => clamp(Number((from + steps * step).toFixed(Math.max(decimals(step), decimals(from)))));
        const bump = (steps: number) => onChange(empty ? start() : stepped(base, steps));
        const scrub = scrubProp || scrubLabel != null;
        const steppers = steppersProp ?? !scrub;
        const sm = size === "sm";
        const atMin = !empty && min != null && base <= min;
        const atMax = !empty && max != null && base >= max;
        const off = disabled || readOnly;
        // below `min` while it is still being typed ("1" on the way to "15"): kept as text until it fits or is left
        const [draft, setDraft] = React.useState<string>();
        const drag = React.useRef<(() => void) | null>(null);
        React.useEffect(() => () => drag.current?.(), []);

        const startScrub = (event: React.PointerEvent<HTMLElement>) => {
            if (off || event.button !== 0) return;
            event.preventDefault();
            drag.current?.();
            setDraft(undefined);
            const handle = event.currentTarget;
            const from = empty ? start() : base;
            const sign = getComputedStyle(handle).direction === "rtl" ? -1 : 1;
            let x = event.clientX;
            let steps = 0;
            let last = from;
            let rest = 0;
            const move = (e: PointerEvent) => {
                // counted as it goes, so pressing Shift mid-drag does not jump
                rest += (e.clientX - x) * sign;
                x = e.clientX;
                const whole = Math.trunc(rest / PER_STEP);
                if (!whole) return;
                rest -= whole * PER_STEP;
                steps += whole * (e.shiftKey ? 10 : 1);
                const next = stepped(from, steps);
                // past an end, turning back answers at once
                if ((max != null && next >= max) || (min != null && next <= min)) steps = Math.round((next - from) / step);
                if (next !== last) onChange((last = next));
            };
            const cursor = document.documentElement.style.cursor;
            const stop = () => {
                drag.current = null;
                document.documentElement.style.cursor = cursor;
                window.removeEventListener("pointermove", move);
                window.removeEventListener("pointerup", stop);
                window.removeEventListener("pointercancel", stop);
                window.removeEventListener("keydown", keys, true);
            };
            // Escape puts the value back
            const keys = (e: KeyboardEvent) => {
                if (e.key !== "Escape") return;
                e.preventDefault();
                e.stopPropagation();
                stop();
                if (last !== from || empty) onChange(empty ? undefined : from);
            };
            document.documentElement.style.cursor = "ew-resize";
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", stop);
            window.addEventListener("pointercancel", stop);
            window.addEventListener("keydown", keys, true);
            drag.current = stop;
        };

        const handle = scrub ? (
            <span
                aria-hidden="true"
                data-scrub=""
                onPointerDown={startScrub}
                className={cn(
                    "flex h-full shrink-0 touch-none select-none items-center rounded-full text-muted-foreground",
                    !off && "cursor-ew-resize hover:text-foreground",
                    scrubLabel != null ? cn("whitespace-nowrap font-medium", sm ? "pl-2.5 pr-1 text-xs" : "pl-3.5 pr-1.5 text-ui") : sm ? "pl-2 pr-1" : "pl-3 pr-1",
                )}
            >
                {scrubLabel ?? <MoveHorizontal className={sm ? "size-3" : "size-3.5"} />}
            </span>
        ) : null;

        return (
            <div className="min-w-0">
                <div className={cn(fieldBoxClass({ size, invalid, disabled }), className)}>
                    {steppers ? (
                        <IconAction label={labels?.decrement ?? "Decrease"} onClick={() => bump(-1)} disabled={off || atMin} className={sm ? "mx-0.5" : "mx-1"}>
                            <Minus aria-hidden />
                        </IconAction>
                    ) : null}
                    {handle}
                    <input
                        ref={ref}
                        id={fieldId}
                        type="number"
                        inputMode={decimals(step) ? "decimal" : "numeric"}
                        value={draft ?? (typeof value === "number" ? value : "")}
                        onChange={(e) => {
                            const text = e.target.value;
                            const n = Number(text);
                            if (allowEmpty && text === "") {
                                // "-" or "1e" on the way to a number reads as "" too: leave it on screen
                                if (e.target.validity.badInput) return setDraft("");
                                setDraft(undefined);
                                return onChange(undefined);
                            }
                            if (text !== "" && min != null && min > 0 && n >= 0 && n < min) return setDraft(text);
                            setDraft(undefined);
                            onChange(text === "" ? base : clamp(n));
                        }}
                        onBlur={(e) => {
                            if (draft !== undefined) {
                                setDraft(undefined);
                                onChange(draft === "" ? undefined : clamp(Number(draft)));
                            }
                            onBlur?.(e);
                        }}
                        onKeyDown={(e) => {
                            onKeyDown?.(e);
                            // the arrows alone are the browser's own step, except out of an empty field
                            if (e.defaultPrevented || off || (!e.shiftKey && !empty) || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
                            e.preventDefault();
                            setDraft(undefined);
                            bump(e.key === "ArrowUp" ? 10 : -10);
                        }}
                        min={min}
                        max={max}
                        step={step}
                        disabled={disabled}
                        readOnly={readOnly}
                        aria-label={ariaLabel ?? (typeof scrubLabel === "string" && !field ? scrubLabel : undefined)}
                        aria-invalid={invalid || undefined}
                        aria-required={field?.required || undefined}
                        aria-describedby={describedByIds}
                        className={cn(
                            "yunui-number h-full w-full min-w-0 bg-transparent px-1 outline-none",
                            sm ? "text-base md:text-xs tabular-nums" : "text-base md:text-sm",
                            scrub ? "text-right" : "text-center",
                            !steppers && !unit && (sm ? "pr-2.5" : "pr-3.5"),
                        )}
                        {...props}
                    />
                    {unit ? (
                        <span id={unitId} className={cn("shrink-0 text-muted-foreground", sm ? "text-2xs" : "text-xs", !steppers && (sm ? "pr-2.5" : "pr-3.5"))}>
                            {unit}
                        </span>
                    ) : null}
                    {steppers ? (
                        <IconAction label={labels?.increment ?? "Increase"} onClick={() => bump(1)} disabled={off || atMax} className={sm ? "mx-0.5" : "mx-1"}>
                            <Plus aria-hidden />
                        </IconAction>
                    ) : null}
                </div>
                {shownError && (
                    <FieldError id={errorId}>{shownError}</FieldError>
                )}
            </div>
        );
    }
);
NumberField.displayName = "NumberInput";

/**
 * Numeric field with −/+ steppers, min/max clamping, and the Input error API. With `scrub` it is dragged sideways like
 * a field of a design tool (after Beautiful UI's `FineTuneCard`, commit d89776f, MIT).
 */
export const NumberInput = NumberField as unknown as {
    <E extends boolean = false>(props: NumberInputProps<E> & React.RefAttributes<HTMLInputElement>): React.ReactNode;
    displayName?: string;
};
