"use client";

// Own parts with the markup, keys, focus and form behaviour of Radix's RadioGroup, which drew thirteen components and
// put two listeners on the document for every item. The types are still Radix's, so what hosts pass does not change.
import type * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { useDirection } from "@radix-ui/react-direction";
import { Slot } from "@radix-ui/react-slot";
import * as React from "react";
import { cn } from "../lib/cn";
import { mirrorKey } from "../lib/roving";
import { useKeptRef } from "../lib/lazy-overlay";
import { useFieldControl } from "../lib/field-context";

type Group = {
    value: string | null;
    check: (value: string) => void;
    disabled: boolean;
    required: boolean;
    name: string | undefined;
    form: string | undefined;
    orientation: "horizontal" | "vertical" | undefined;
    direction: "ltr" | "rtl";
    loop: boolean;
    inForm: boolean;
    /** The item Tab goes back to: the last one that had the focus, else the checked one. */
    stop: string | null;
    setStop: (value: string) => void;
    leave: () => void;
};
const GroupContext = React.createContext<Group | null>(null);

const ARROWS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
const enabled = (group: Element) => Array.from(group.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)')).filter((item) => item.closest('[role="radiogroup"]') === group);

/**
 * A single-choice set of {@link RadioGroupItem}s.
 *
 * Controlled via `value`/`onValueChange` (or uncontrolled via `defaultValue`).
 * Arrow keys move and select within the group; the whole group is one tab stop.
 */
export const RadioGroup = React.forwardRef<
    React.ComponentRef<typeof RadioGroupPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>
>(function RadioGroup(
    { className, name, form, defaultValue, value: valueProp, required = false, disabled = false, orientation, dir, loop = true, onValueChange, asChild, style, onFocus, onBlur, onMouseDown, ...props },
    forwarded,
) {
    const direction = useDirection(dir);
    const control = useFieldControl({ id: props.id, "aria-describedby": props["aria-describedby"] });
    const field = control.field;
    const [own, setOwn] = React.useState<string | null>(defaultValue ?? null);
    const value = valueProp ?? own;
    const latest = React.useRef(value);
    latest.current = value;
    const check = (next: string) => {
        if (next === latest.current) return;
        if (valueProp === undefined) {
            latest.current = next;
            setOwn(next);
        }
        onValueChange?.(next);
    };

    const [stop, setStop] = React.useState<string | null>(null);
    const [leaving, setLeaving] = React.useState(false);
    const byMouse = React.useRef(false);
    const root = React.useRef<HTMLDivElement>(null);

    const [inForm, setInForm] = React.useState(false);
    const initial = React.useRef(value);
    const reset = React.useRef(() => {});
    reset.current = () => {
        if (initial.current !== null) check(initial.current);
        else if (valueProp === undefined) setOwn(null);
    };
    React.useEffect(() => {
        const node = root.current;
        const owner = form ? node?.ownerDocument.getElementById(form) : node?.closest("form");
        if (!(owner instanceof HTMLFormElement)) return;
        setInForm(true);
        const listener = () => reset.current();
        owner.addEventListener("reset", listener);
        return () => owner.removeEventListener("reset", listener);
    }, [form]);

    // Radix writes mouse-down on the document; a press that ends outside must not count as one for the next Tab.
    const Comp = asChild ? Slot : "div";
    return (
        <GroupContext.Provider value={{ value, check, disabled, required, name, form, orientation, direction, loop, inForm, stop, setStop, leave: () => setLeaving(true) }}>
            <Comp
                role="radiogroup"
                aria-required={required}
                aria-orientation={orientation}
                data-disabled={disabled ? "" : undefined}
                dir={direction}
                {...(field ? { "aria-labelledby": field.labelId, "aria-invalid": field.invalid || undefined, "aria-required": field.required || required } : {})}
                {...props}
                {...(field ? { id: control.id, "aria-describedby": control.describedBy } : {})}
                className={cn("grid gap-2", className)}
                tabIndex={leaving ? -1 : 0}
                style={{ outline: "none", ...style }}
                ref={useKeptRef(root, forwarded)}
                onMouseDown={(event) => {
                    onMouseDown?.(event);
                    byMouse.current = true;
                    const done = () => { byMouse.current = false; };
                    event.currentTarget.ownerDocument.addEventListener("mouseup", done, { once: true });
                }}
                onFocus={(event) => {
                    onFocus?.(event);
                    // Tab onto the group goes on to its one stop: the checked item, else the last focused, else the first
                    if (event.target !== event.currentTarget || byMouse.current || leaving || event.defaultPrevented) return;
                    const items = enabled(event.currentTarget);
                    const to = items.find((item) => item.getAttribute("aria-checked") === "true") ?? items.find((item) => item.value === stop) ?? items[0];
                    to?.focus();
                }}
                onBlur={(event) => {
                    onBlur?.(event);
                    setLeaving(false);
                }}
            />
        </GroupContext.Provider>
    );
});
RadioGroup.displayName = "RadioGroup";

/**
 * A single radio option. Pair with a `<label htmlFor>` via `id`.
 * Renders a ring outline that fills with the primary accent and a center dot
 * when selected — matching YunUI's Checkbox/Switch visual language.
 */
export const RadioGroupItem = React.forwardRef<
    React.ComponentRef<typeof RadioGroupPrimitive.Item>,
    React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>
>(function RadioGroupItem({ className, value, disabled: off, asChild, children, onClick, onKeyDown, onFocus, onMouseDown, ...props }, ref) {
    const group = React.useContext(GroupContext);
    if (!group) throw new Error("`RadioGroupItem` must be used within `RadioGroup`");
    const checked = group.value === value;
    const disabled = group.disabled || off;
    const state = checked ? "checked" : "unchecked";
    const stop = group.stop ?? group.value;
    const form = React.useRef<{ input: HTMLInputElement | null; stopped: boolean }>({ input: null, stopped: false });
    const Comp = asChild ? Slot : "button";
    return (
        <>
            <Comp
                type="button"
                role="radio"
                aria-checked={checked}
                data-state={state}
                data-disabled={disabled ? "" : undefined}
                disabled={disabled}
                value={value}
                data-orientation={group.orientation}
                {...props}
                tabIndex={stop === value ? 0 : -1}
                ref={ref}
                className={cn(
                    // 18px to the eye, 24px to the pointer, more to a finger.
                    "relative size-[18px] shrink-0 rounded-full border-2 flex items-center justify-center",
                    "after:absolute after:-inset-[5px] after:content-[''] [@media(pointer:coarse)]:after:-inset-3",
                    "border-edge bg-transparent",
                    "transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
                    "enabled:hover:not-aria-invalid:border-primary",
                    "enabled:hover:not-focus-visible:not-aria-invalid:shadow-[0_0_0_4px_var(--color-hover)]",
                    "data-[state=checked]:border-primary",
                    "focus-ring",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
                onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                    onClick?.(event);
                    if (event.defaultPrevented) return;
                    const input = form.current.input;
                    if (!checked) group.check(value);
                    // in a form the hidden radio speaks for the button, so the form hears one click and a change
                    if (input) {
                        form.current.stopped = event.isPropagationStopped();
                        if (!form.current.stopped) event.stopPropagation();
                    }
                }}
                onMouseDown={(event: React.MouseEvent<HTMLButtonElement>) => {
                    onMouseDown?.(event);
                    if (disabled) event.preventDefault();
                    else group.setStop(value);
                }}
                onFocus={(event: React.FocusEvent<HTMLButtonElement>) => {
                    onFocus?.(event);
                    group.setStop(value);
                }}
                onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
                    onKeyDown?.(event);
                    if (event.defaultPrevented) return;
                    // a radio is not pressed with Enter
                    if (event.key === "Enter") return event.preventDefault();
                    if (event.key === "Tab" && event.shiftKey) return group.leave();
                    if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                    let { key } = event;
                    key = mirrorKey(key, group.direction);
                    if (group.orientation === "vertical" && (key === "ArrowLeft" || key === "ArrowRight")) return;
                    if (group.orientation === "horizontal" && (key === "ArrowUp" || key === "ArrowDown")) return;
                    const back = key === "ArrowLeft" || key === "ArrowUp";
                    const on = key === "ArrowRight" || key === "ArrowDown";
                    const first = key === "Home" || key === "PageUp";
                    const last = key === "End" || key === "PageDown";
                    if (!back && !on && !first && !last) return;
                    event.preventDefault();
                    const owner = event.currentTarget.closest('[role="radiogroup"]');
                    if (!owner) return;
                    const items = enabled(owner);
                    const at = items.indexOf(event.currentTarget);
                    let to = first ? 0 : last ? items.length - 1 : at + (on ? 1 : -1);
                    if (group.loop) to = (to + items.length) % items.length;
                    const next = items[to];
                    next?.focus();
                    // the arrows check where they land; Home and End only go there
                    if (next && ARROWS.includes(event.key)) next.click();
                }}
            >
                {asChild ? children : checked && (
                    <span data-state={state} data-disabled={disabled ? "" : undefined} className="flex items-center justify-center">
                        <span className="size-2.5 rounded-full bg-primary" />
                    </span>
                )}
            </Comp>
            {group.inForm && <FormRadio radio={form} checked={checked} value={value} name={group.name} form={group.form} required={group.required} disabled={disabled} />}
        </>
    );
});
RadioGroupItem.displayName = "RadioGroupItem";

/** What a form reads. It tells the form of a change with a click of its own, as Radix's hidden input does. */
function FormRadio({ radio, checked, ...props }: { radio: React.RefObject<{ input: HTMLInputElement | null; stopped: boolean }>; checked: boolean; value: string; name?: string; form?: string; required: boolean; disabled: boolean | undefined }) {
    const input = React.useRef<HTMLInputElement>(null);
    const was = React.useRef(checked);
    const initial = React.useRef(checked);
    const quiet = React.useRef(false);
    React.useEffect(() => {
        radio.current.input = input.current;
        return () => { radio.current.input = null; };
    }, [radio]);
    React.useEffect(() => {
        const node = input.current;
        if (!node || was.current === checked) return;
        was.current = checked;
        Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "checked")!.set!.call(node, checked);
        // only the newly checked one tells the form
        quiet.current = !checked;
        node.dispatchEvent(new Event("click", { bubbles: checked && !radio.current.stopped }));
        quiet.current = false;
    }, [checked, radio]);
    return (
        <input
            ref={input}
            type="radio"
            aria-hidden
            tabIndex={-1}
            defaultChecked={initial.current}
            {...props}
            onClick={(event) => { if (quiet.current) event.stopPropagation(); }}
            style={{ position: "absolute", pointerEvents: "none", opacity: 0, margin: 0, width: 18, height: 18, transform: "translateX(-100%)" }}
        />
    );
}
