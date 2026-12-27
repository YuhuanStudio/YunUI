"use client";

// A select nobody has touched is its button, the chosen words and, in a form, the browser's own select. Radix's root,
// its popper and every option are built the first time the trigger takes the focus or a press, or the host opens it;
// Radix is then handed the button that is already there (through `ElementProxy`), so keys, typing, the list's place
// and what a screen reader says are Radix's own. Not exported from the package.

import * as React from "react";
import { flushSync } from "react-dom";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { ElementProxy } from "../lib/lazy-overlay";

export type Handlers = Partial<Record<"onClick" | "onPointerDown" | "onKeyDown", (event: unknown) => void>>;

export interface Rest {
    value: string | undefined;
    /** What the chosen option shows. */
    label: React.ReactNode;
    open: boolean;
    disabled: boolean | undefined;
    required: boolean | undefined;
    dir: "ltr" | "rtl";
    /** Radix is wanted. */
    built: boolean;
    wake: () => void;
    element: React.RefObject<HTMLButtonElement | null>;
    handlers: React.RefObject<Handlers | null>;
    /** What Radix puts on its trigger that only it knows: the list's id and side. */
    extra: Record<string, string | undefined>;
    tell: (extra: Record<string, string | undefined>) => void;
    /** Everything Radix's root is given. */
    root: Record<string, unknown>;
}
export const RestContext = React.createContext<Rest | null>(null);

/** The words of an option, for the browser's own select. */
function textOf(node: React.ReactNode): string {
    if (typeof node === "string" || typeof node === "number") return String(node);
    if (Array.isArray(node)) return node.map(textOf).join("");
    return React.isValidElement<{ children?: React.ReactNode }>(node) ? textOf(node.props.children) : "";
}
export interface Option { value: string; children: React.ReactNode; disabled?: boolean }

const HIDDEN: React.CSSProperties = { position: "absolute", border: 0, width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", wordWrap: "normal" };

/** The browser's own select, as Radix writes it, for as long as Radix is not there to write it. */
export function NativeSelect({ options, value, set, element, ...props }: {
    options: Option[];
    value: string | undefined;
    set: (value: string) => void;
    element: React.RefObject<HTMLButtonElement | null>;
    name?: string;
    form?: string;
    required?: boolean;
    disabled?: boolean;
    autoComplete?: string;
}) {
    // on the server, and until the button is in the page, it may be in a form
    const [wanted, setWanted] = React.useState(true);
    const form = props.form;
    useIsomorphicLayoutEffect(() => setWanted(!!form || !!element.current?.closest("form")), [form, element]);
    const select = React.useRef<HTMLSelectElement>(null);
    const before = React.useRef(value);
    React.useEffect(() => {
        const node = select.current;
        if (before.current === value) return;
        before.current = value;
        if (!node) return;
        node.value = value ?? "";
        // the form hears of it as of any choice
        node.dispatchEvent(new Event("change", { bubbles: true }));
    }, [value]);
    if (!wanted) return null;
    const empty = value === undefined || value === "";
    return (
        <select ref={select} aria-hidden="true" tabIndex={-1} style={HIDDEN} {...props} defaultValue={value ?? ""} onChange={(event) => set(event.target.value)}>
            {empty && <option value="" />}
            {options.map((option) => <option key={option.value} value={option.value} disabled={option.disabled}>{textOf(option.children)}</option>)}
        </select>
    );
}

/** The trigger's own element: what Radix's trigger draws at rest, and its handlers once it is there. Not a component. */
export function restingButton(rest: Rest, { ref, disabled, onClick, onPointerDown, onKeyDown, onFocus, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { ref?: React.Ref<HTMLButtonElement> }) {
    const off = rest.disabled || disabled;
    /** To Radix, built on the spot if this is the first that reaches it. */
    const hand = (name: keyof Handlers, theirs: ((event: never) => void) | undefined) => (event: React.SyntheticEvent) => {
        (theirs as ((event: React.SyntheticEvent) => void) | undefined)?.(event);
        if (event.defaultPrevented || off) return;
        if (!rest.handlers.current) flushSync(rest.wake);
        rest.handlers.current?.[name]?.(event);
    };
    return (
        // design-ok: a select's trigger; its field class, with the focus ring, comes with the props
        <button
            type="button"
            role="combobox"
            aria-expanded={rest.open}
            aria-required={rest.required}
            aria-autocomplete="none"
            dir={rest.dir}
            data-state={rest.open ? "open" : "closed"}
            disabled={off}
            data-disabled={off ? "" : undefined}
            data-placeholder={rest.value === undefined || rest.value === "" ? "" : undefined}
            {...rest.extra}
            {...props}
            ref={ref}
            onClick={hand("onClick", onClick)}
            onPointerDown={hand("onPointerDown", onPointerDown)}
            onKeyDown={hand("onKeyDown", onKeyDown)}
            onFocus={(event) => {
                onFocus?.(event);
                rest.wake();
            }}
        >
            {children}
        </button>
    );
}

/** Where Radix's trigger lands: it takes the handlers meant for the button and says what it would have written on it. */
export function StandIn({ rest, ref, ...radix }: Handlers & { rest: Rest; ref?: React.Ref<HTMLElement> } & Record<string, unknown>) {
    useIsomorphicLayoutEffect(() => {
        rest.handlers.current = radix as Handlers;
        const extra: Record<string, string | undefined> = {};
        for (const name in radix) if (name === "aria-controls" || name.startsWith("data-radix")) extra[name] = radix[name] as string | undefined;
        rest.tell(extra);
    });
    React.useEffect(() => () => { rest.handlers.current = null; }, [rest.handlers]);
    return <ElementProxy element={rest.element} ref={ref} />;
}
