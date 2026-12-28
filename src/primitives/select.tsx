"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { useDirection } from "@radix-ui/react-direction";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useFieldControl } from "../lib/field-context";
import { cn } from "../lib/cn";
import { useKeptRef, useOpenState } from "../lib/lazy-overlay";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { PageShield } from "../lib/page-shield";
import { fieldClass, panelClass, rowHeadingClass } from "./parts";
import { NativeSelect, RestContext, restingButton, StandIn, type Handlers, type Option, type Rest } from "./select-rest";

/**
 * Radix Select root — a styled native-feeling single-select. Compose with Select* parts.
 *
 * Choosing a select (so you never have to guess):
 * - `Select` (this, Radix): the accessible default for a fixed, smallish list of
 *   options authored as JSX (`<SelectItem>`). Best a11y/keyboard support.
 * - `CustomSelect`: data-driven (`options` array) with optional search/icons —
 *   reach for it when options come from data or you need a searchable list.
 * - `Combobox`: data-driven select with a filterable text input (type-ahead),
 *   for longer lists where the user types to narrow.
 * - `SegmentedSelect`: a small inline segmented control (2-5 visible choices),
 *   not a dropdown.
 *
 * A shut select nobody has touched is its button, the chosen words and, in a form, the browser's own select
 * (select-rest.tsx), where its parts are written out: a `SelectTrigger` and a `SelectContent` of `SelectItem`s,
 * groups, labels and separators. With anything else in there, or `position="item-aligned"`, Radix is there from the start.
 */
export function Select(props: React.ComponentProps<typeof SelectPrimitive.Root>) {
    // decided once: a trigger that changed hands later would be drawn anew
    const [resting] = React.useState(() => readable(props.children));
    return resting ? <RestingSelect {...props} /> : <EagerSelect {...props} />;
}

/**
 * How a part is known among a select's children. Written on each part where it is made, not compared against it: a
 * host that imports `Select` alone would take every part with it.
 */
const partOf = (node: React.ReactElement) => (node.type as { yunuiSelect?: string }).yunuiSelect;

/** The trigger and the content among a select's children, when they are all there is. */
function partsOf(children: React.ReactNode) {
    let trigger: React.ReactElement | undefined;
    let content: React.ReactElement<React.ComponentProps<typeof SelectContent>> | undefined;
    const only = (node: React.ReactNode): boolean => {
        if (node === null || node === undefined || typeof node === "boolean") return true;
        if (Array.isArray(node)) return node.every(only);
        if (!React.isValidElement<{ children?: React.ReactNode }>(node)) return false;
        if (node.type === React.Fragment) return only(node.props.children);
        if (partOf(node) === "trigger" && !trigger) trigger = node;
        else if (partOf(node) === "content" && !content) content = node as React.ReactElement<React.ComponentProps<typeof SelectContent>>;
        else return false;
        return true;
    };
    return only(children) && trigger && content ? { trigger, content } : null;
}

/** Every option of a list written out of these parts; false for a list that holds anything else. */
function collect(node: React.ReactNode, into: Option[]): boolean {
    if (node === null || node === undefined || typeof node === "boolean") return true;
    if (Array.isArray(node)) return node.every((child) => collect(child, into));
    if (!React.isValidElement<Option & { children?: React.ReactNode }>(node)) return false;
    const part = partOf(node);
    if (part === "item") {
        into.push(node.props);
        return true;
    }
    if (part === "words") return true;
    return (node.type === SelectPrimitive.Group || node.type === React.Fragment) && collect(node.props.children, into);
}

/** A `SelectValue` that hands its own element on needs Radix's. */
const slotted = (node: React.ReactNode): boolean => Array.isArray(node)
    ? node.some(slotted)
    : React.isValidElement<{ asChild?: boolean; children?: React.ReactNode }>(node) && (!!node.props.asChild || slotted(node.props.children));

function readable(children: React.ReactNode) {
    const parts = partsOf(children);
    if (!parts || slotted((parts.trigger.props as { children?: React.ReactNode }).children)) return false;
    const { position = "popper", forceMount, children: list } = parts.content.props as React.ComponentProps<typeof SelectContent> & { forceMount?: true };
    return position === "popper" && !forceMount && collect(list, []);
}

function RestingSelect({ children, value: valueProp, defaultValue, onValueChange, open: openProp, defaultOpen, onOpenChange, ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
    // Radix's root has an id of its own, and an ancestor with one changes every id below it. So has this.
    React.useId();
    const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
    const [own, setOwn] = React.useState(defaultValue);
    const value = valueProp ?? own;
    const [woken, setWoken] = React.useState(false);
    const built = woken || open;
    if (built && !woken) setWoken(true);
    const element = React.useRef<HTMLButtonElement>(null);
    const handlers = React.useRef<Handlers>(null);
    const [extra, setExtra] = React.useState<Record<string, string | undefined>>({});
    const wake = React.useCallback(() => setWoken(true), []);
    const tell = React.useCallback((next: Record<string, string | undefined>) => setExtra((now) => (Object.keys({ ...now, ...next }).every((key) => now[key] === next[key]) ? now : next)), []);
    const dir = useDirection(props.dir);

    const latest = React.useRef({ value, valueProp, onValueChange });
    latest.current = { value, valueProp, onValueChange };
    // A value the host holds is told at once; one kept here is told once it is drawn, as Radix tells it, so that
    // `onOpenChange` and `onValueChange` come in the order they always did.
    const untold = React.useRef<{ value: string } | null>(null);
    const set = React.useCallback((next: string) => {
        const now = latest.current;
        if (next === now.value || (next === "" && now.value === undefined)) return;
        now.value = next;
        if (now.valueProp !== undefined) return now.onValueChange?.(next);
        untold.current = { value: next };
        setOwn(next);
    }, []);
    React.useEffect(() => {
        const next = untold.current;
        if (!next) return;
        untold.current = null;
        latest.current.onValueChange?.(next.value);
    }, [own]);
    // A reset goes back to what the select began with, not to what it held when Radix was built: so it is done here,
    // and what Radix says in answer to the same reset is not listened to.
    const first = React.useRef(value);
    const resetting = React.useRef(false);
    React.useEffect(() => {
        const node = element.current;
        const form = props.form ? node?.ownerDocument.getElementById(props.form) : node?.closest("form");
        if (!form) return;
        const reset = () => {
            resetting.current = false;
            set(first.current as string);
            resetting.current = true;
            setTimeout(() => (resetting.current = false), 0);
        };
        form.addEventListener("reset", reset, true);
        return () => form.removeEventListener("reset", reset, true);
    }, [props.form, set]);
    const fromRadix = React.useCallback((next: string) => {
        if (!resetting.current) set(next);
    }, [set]);

    const options: Option[] = [];
    const parts = partsOf(children);
    if (parts) collect(parts.content.props.children, options);
    const chosen = options.find((option) => option.value === value);
    const label = React.useRef<React.ReactNode>(null);
    // (a list that stops being readable keeps the words last read)
    label.current = chosen ? chosen.children : options.length ? null : label.current;

    const rest: Rest = {
        value, label: label.current, open, disabled: props.disabled, required: props.required, dir, built, wake, element, handlers, extra, tell,
        root: { ...props, dir, value: value ?? "", onValueChange: fromRadix, open, onOpenChange: setOpen },
    };
    return (
        <RestContext.Provider value={rest}>
            <OpenContext.Provider value={open}>
                {children}
                {!built && <NativeSelect options={options} value={value} set={set} element={element} name={props.name} form={props.form} required={props.required} disabled={props.disabled} autoComplete={props.autoComplete} />}
            </OpenContext.Provider>
        </RestContext.Provider>
    );
}

function EagerSelect({ value, defaultValue, onValueChange, open: openProp, defaultOpen, onOpenChange, ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
    const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
    const [own, setOwn] = React.useState(defaultValue);
    const [reached, setReached] = React.useState(false);
    const chosen = value ?? own;
    const all = open || reached || props.name !== undefined || props.form !== undefined;
    return (
        <ReachContext.Provider value={setReached}>
        <OpenContext.Provider value={open}>
            <ShutContext.Provider value={all ? null : { value: chosen }}>
                <SelectPrimitive.Root
                    {...props}
                    value={value}
                    defaultValue={defaultValue}
                    open={open}
                    onOpenChange={setOpen}
                    onValueChange={(next) => {
                        setOwn(next);
                        onValueChange?.(next);
                    }}
                />
            </ShutContext.Provider>
        </OpenContext.Provider>
        </ReachContext.Provider>
    );
}
/** Says that every option may be needed now: the trigger has the focus, or stands in a form. */
const ReachContext = React.createContext<((reached: boolean) => void) | null>(null);
const OpenContext = React.createContext(false);
/** Set while only the chosen option is worth drawing. */
const ShutContext = React.createContext<{ value: string | undefined } | null>(null);

const UNKNOWN = Symbol("unknown");
/**
 * The same tree with the other options left out, each in its place so the chosen one is never remounted. `UNKNOWN` when
 * it holds anything but these parts: a host's own component may draw any option.
 */
function onlyChosen(node: React.ReactNode, value: string | undefined): React.ReactNode | typeof UNKNOWN {
    if (Array.isArray(node)) {
        const kept: React.ReactNode[] = [];
        for (const child of node) {
            const next = onlyChosen(child, value);
            if (next === UNKNOWN) return UNKNOWN;
            kept.push(next);
        }
        return kept;
    }
    if (!React.isValidElement<{ value?: string; children?: React.ReactNode }>(node)) return node;
    if (node.type === SelectItem) return node.props.value === value ? node : null;
    if (node.type === SelectLabel || node.type === SelectSeparator) return node;
    if (node.type !== SelectGroup && node.type !== React.Fragment) return UNKNOWN;
    const inside = onlyChosen(node.props.children, value);
    return inside === UNKNOWN ? UNKNOWN : React.cloneElement(node, undefined, inside as React.ReactNode);
}
/** Renders the selected value (or placeholder) inside the trigger. */
export const SelectValue = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Value>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Value>
>((props, ref) => {
    const rest = React.useContext(RestContext);
    if (!rest) return <SelectPrimitive.Value ref={ref} {...props} />;
    // as Radix's: its class and style are not taken
    const { children, placeholder = "", className: _class, style: _style, asChild: _slot, ...others } = props;
    const empty = rest.value === undefined || rest.value === "";
    return (
        <span {...others} ref={ref} style={{ pointerEvents: "none" }}>
            <React.Fragment key={empty ? "placeholder" : "value"}>{empty ? placeholder : children ?? rest.label}</React.Fragment>
        </span>
    );
});
SelectValue.displayName = SelectPrimitive.Value.displayName;
/** Groups related SelectItems together. */
export const SelectGroup = SelectPrimitive.Group;

/** Button that opens the select dropdown and shows the current value. */
export const SelectTrigger = Object.assign(React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> & {
        /** `md` (default) is the 36 px trigger; `sm` is a 28 px compact trigger for dense toolbars. */
        size?: "md" | "sm";
    }
>(({ className, children, size = "md", onFocus, onBlur, id, "aria-describedby": describedBy, ...props }, ref) => {
    const control = useFieldControl({ id, "aria-describedby": describedBy });
    const inField = control.field;
    const reach = React.useContext(ReachContext);
    const rest = React.useContext(RestContext);
    const own = React.useRef<HTMLButtonElement>(null);
    const node = rest?.element ?? own;
    // before paint: in a form the native select needs every option from the start
    useIsomorphicLayoutEffect(() => {
        if (node.current?.closest("form")) reach?.(true);
    }, [reach]);
    const shared = {
        ref: useKeptRef(node, ref),
        id: inField ? control.id : id,
        "aria-describedby": control.describedBy,
        ...(inField ? { "aria-labelledby": `${inField.labelId} ${control.id}`, "aria-invalid": inField.invalid || undefined, "aria-required": inField.required || undefined } : {}),
        onFocus: (event: React.FocusEvent<HTMLButtonElement>) => {
            onFocus?.(event);
            reach?.(true);
        },
        onBlur: (event: React.FocusEvent<HTMLButtonElement>) => {
            onBlur?.(event);
            if (!event.currentTarget.closest("form")) reach?.(false);
        },
        className: cn(
            // one line: a long value is cut with an ellipsis, never wrapped into a taller box; the chevron keeps its size
            fieldClass({ size }),
            "group/select flex items-center justify-between gap-2 whitespace-nowrap text-left [&>span]:min-w-0 [&>span]:truncate",
            className
        ),
        ...props,
        children: (
            <>
                {children}
                <ChevronDown aria-hidden className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard) group-data-[state=open]/select:rotate-180 motion-reduce:transition-none" />
            </>
        ),
    };
    return rest ? restingButton(rest, shared) : <SelectPrimitive.Trigger {...shared} />;
}), { yunuiSelect: "trigger" });
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

/** Portalled, animated dropdown panel holding the SelectItems. */
export const SelectContent = Object.assign(React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = "popper", ...props }, ref) => {
    const open = React.useContext(OpenContext);
    const rest = React.useContext(RestContext);
    const shut = React.useContext(ShutContext);
    const chosen = shut ? onlyChosen(children, shut.value) : UNKNOWN;
    const shown = chosen === UNKNOWN ? children : (chosen as React.ReactNode);
    if (rest && !rest.built) return null;
    const panel = (
    <>
    {open && <PageShield />}
    <SelectPrimitive.Portal>
        <SelectPrimitive.Content
            ref={ref}
            position={position}
            className={cn(
                panelClass,
                "relative min-w-32 motion-pop",
                position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
                className
            )}
            {...props}
        >
            <SelectPrimitive.Viewport
                className={cn(
                    "p-1",
                    position === "popper" && "h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width)"
                )}
            >
                {shown}
            </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
    </>
    );
    if (!rest) return panel;
    // the root stands here, beside the trigger it is given
    return (
        <SelectPrimitive.Root {...rest.root}>
            <SelectPrimitive.Trigger asChild>
                <StandIn rest={rest} />
            </SelectPrimitive.Trigger>
            {/* below the root the parts are Radix's own */}
            <RestContext.Provider value={null}>{panel}</RestContext.Provider>
        </SelectPrimitive.Root>
    );
}), { yunuiSelect: "content" });
SelectContent.displayName = SelectPrimitive.Content.displayName;

/** A selectable option in the dropdown. The line at its left marks the chosen one. */
export const SelectItem = Object.assign(React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Item>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
    <SelectPrimitive.Item
        ref={ref}
        className={cn(
            // Shares the LanguageSwitcher row look: the left accent bar (via
            // data-state=checked) marks the selection — no separate checkmark.
            "dropdown-item w-full cursor-pointer select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
            className
        )}
        {...props}
    >
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
)), { yunuiSelect: "item" });
SelectItem.displayName = SelectPrimitive.Item.displayName;

/** Non-selectable heading for a group of options. */
export const SelectLabel = Object.assign(React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Label>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
    <SelectPrimitive.Label
        ref={ref}
        className={cn(rowHeadingClass, className)}
        {...props}
    />
)), { yunuiSelect: "words" });
SelectLabel.displayName = SelectPrimitive.Label.displayName;

/** Divider between option groups. */
export const SelectSeparator = Object.assign(React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.Separator>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
    <SelectPrimitive.Separator
        ref={ref}
        className={cn("row-rule", className)}
        {...props}
    />
)), { yunuiSelect: "words" });
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

/**
 * Auto-scroll affordance shown at the top of a long, scrollable list.
 * @deprecated `SelectContent` scrolls by itself. It puts its children inside the scrolling viewport,
 * where this button does not work: it has no place to go. Do not use it.
 */
export const SelectScrollUpButton = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.ScrollUpButton>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
    <SelectPrimitive.ScrollUpButton
        ref={ref}
        className={cn("flex cursor-default items-center justify-center py-1", className)}
        {...props}
    >
        <ChevronUp className="h-4 w-4" />
    </SelectPrimitive.ScrollUpButton>
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;

/**
 * Auto-scroll affordance shown at the bottom of a long, scrollable list.
 * @deprecated `SelectContent` scrolls by itself. It puts its children inside the scrolling viewport,
 * where this button does not work: it has no place to go. Do not use it.
 */
export const SelectScrollDownButton = React.forwardRef<
    React.ComponentRef<typeof SelectPrimitive.ScrollDownButton>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
    <SelectPrimitive.ScrollDownButton
        ref={ref}
        className={cn("flex cursor-default items-center justify-center py-1", className)}
        {...props}
    >
        <ChevronDown className="h-4 w-4" />
    </SelectPrimitive.ScrollDownButton>
));
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;
