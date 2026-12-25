"use client";

// Own parts on the library's light Collapsible, with the markup, keys and focus of Radix's Accordion, which drew about
// thirty components a section. The types are still Radix's, so what hosts pass does not change.
import type * as AccordionPrimitive from "@radix-ui/react-accordion";
import { useDirection } from "@radix-ui/react-direction";
import * as React from "react";
import { cn } from "../lib/cn";
import { rovingIndex } from "../lib/roving";
import { Chevron } from "./parts";
import { Collapsible, CollapsibleBody, CollapsibleTrigger } from "./collapsible";
import { accordionAnswer, accordionAnswerInk, accordionBox, accordionHeading, accordionRow } from "./accordion-look";

type Group = {
    open: readonly string[];
    set: (value: string, open: boolean) => void;
    collapsible: boolean;
    disabled: boolean | undefined;
    orientation: "horizontal" | "vertical";
};
const GroupContext = React.createContext<Group | null>(null);
type Item = { open: boolean; disabled: boolean | undefined; triggerId: string; group: Group };
const ItemContext = React.createContext<Item | null>(null);
function useItem(part: string) {
    const item = React.useContext(ItemContext);
    if (!item) throw new Error(`\`${part}\` must be used within \`AccordionItem\``);
    return item;
}

/**
 * A vertically stacked set of collapsible sections.
 *
 * Set `type="single"` for one-at-a-time panels (optionally `collapsible` so the
 * open one can be closed) or `type="multiple"` to allow several open at once.
 * Arrow keys, Home and End move between the headers.
 */
export const Accordion = React.forwardRef<
    React.ComponentRef<typeof AccordionPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>
>(function Accordion(all, ref) {
    const { type, value: valueProp, defaultValue, onValueChange, collapsible = false, disabled, dir, orientation = "vertical", className, onKeyDown, asChild: _asChild, ...props } = all as React.HTMLAttributes<HTMLDivElement> & {
        type: "single" | "multiple"; value?: string | string[]; defaultValue?: string | string[]; onValueChange?: (value: never) => void;
        collapsible?: boolean; disabled?: boolean; dir?: "ltr" | "rtl"; orientation?: "horizontal" | "vertical"; asChild?: boolean;
    };
    const direction = useDirection(dir);
    const [own, setOwn] = React.useState(defaultValue ?? (type === "multiple" ? [] : ""));
    const value = valueProp ?? own;
    const latest = React.useRef(value);
    latest.current = value;
    const many = type === "multiple";
    const set = (item: string, open: boolean) => {
        const was = latest.current;
        let next: string | string[];
        if (many) next = open ? [...(was as string[]), item] : (was as string[]).filter((v) => v !== item);
        else if (open) next = item;
        else if (collapsible) next = "";
        else return;
        if (!many && next === was) return;
        if (valueProp === undefined) {
            latest.current = next;
            setOwn(next);
        }
        onValueChange?.(next as never);
    };
    const group: Group = { open: many ? (value as string[]) : value ? [value as string] : [], set, collapsible: many || collapsible, disabled, orientation };
    return (
        <GroupContext.Provider value={group}>
            {/* One surface with hairlines, as `FAQ` and every other list of rows. The rows were separate cards once, so
                hosts still pass `space-y-*`, which would now push the first line of each row down. */}
            <div
                ref={ref}
                data-accordion=""
                data-orientation={orientation}
                className={cn(accordionBox, className)}
                {...props}
                onKeyDown={disabled ? undefined : (event) => {
                    onKeyDown?.(event);
                    if (event.defaultPrevented) return;
                    let { key } = event;
                    if (direction === "rtl") key = key === "ArrowLeft" ? "ArrowRight" : key === "ArrowRight" ? "ArrowLeft" : key;
                    if (key !== "Home" && key !== "End" && !key.startsWith("Arrow")) return;
                    const root = event.currentTarget;
                    const triggers = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-accordion-trigger]:not(:disabled)")).filter((el) => el.closest("[data-accordion]") === root);
                    const at = triggers.indexOf(event.target as HTMLButtonElement);
                    if (at < 0) return;
                    event.preventDefault();
                    const to = rovingIndex(key, at, triggers.length, orientation);
                    if (to !== null) triggers[to]?.focus();
                }}
            />
        </GroupContext.Provider>
    );
});
Accordion.displayName = "Accordion";

/** A single collapsible section. Give each a unique `value`. */
export const AccordionItem = React.forwardRef<
    React.ComponentRef<typeof AccordionPrimitive.Item>,
    React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(function AccordionItem({ value, disabled: off, ...props }, ref) {
    const group = React.useContext(GroupContext);
    if (!group) throw new Error("`AccordionItem` must be used within `Accordion`");
    const triggerId = `radix-${React.useId()}`;
    const open = !!value && group.open.includes(value);
    const disabled = group.disabled || off;
    return (
        <ItemContext.Provider value={{ open, disabled, triggerId, group }}>
            <Collapsible
                ref={ref}
                data-orientation={group.orientation}
                {...props}
                disabled={disabled}
                open={open}
                onOpenChange={(next) => group.set(value, next)}
            />
        </ItemContext.Provider>
    );
});
AccordionItem.displayName = "AccordionItem";

/** Clickable header that toggles its section; shows a chevron that rotates when open. */
export const AccordionTrigger = React.forwardRef<
    React.ComponentRef<typeof AccordionPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(function AccordionTrigger({ className, children, ...props }, ref) {
    const { open, disabled, triggerId, group } = useItem("AccordionTrigger");
    return (
        <h3 data-orientation={group.orientation} data-state={open ? "open" : "closed"} data-disabled={disabled ? "" : undefined} className={accordionHeading}>
            <CollapsibleTrigger
                ref={ref}
                aria-disabled={(open && !group.collapsible) || undefined}
                data-orientation={group.orientation}
                data-accordion-trigger=""
                id={triggerId}
                className={cn(accordionRow, className)}
                {...props}
            >
                {children}
                <Chevron />
            </CollapsibleTrigger>
        </h3>
    );
});
AccordionTrigger.displayName = "AccordionTrigger";

/** The closed body of a `keepMounted` section: in the page, out of reach of Tab and of a screen reader. */
const InertWhenClosed = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { "data-state"?: string }>(
    (props, ref) => <div ref={ref} {...props} inert={props["data-state"] === "closed"} />
);
InertWhenClosed.displayName = "InertWhenClosed";

/**
 * Collapsible panel body. Animates its height open/closed with a keyframe on the
 * `grid-template-rows` `0fr` → `1fr` track (`.yunui-rows-motion`). It has to be a keyframe, not a
 * transition: the closed content is unmounted as soon as no animation is running.
 */
export const AccordionContent = React.forwardRef<
    React.ComponentRef<typeof AccordionPrimitive.Content>,
    Omit<React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>, "forceMount" | "asChild"> & {
        /** Closed content stays in the page (server-rendered, found by crawlers), inert. */
        keepMounted?: boolean;
    }
>(({ className, children, keepMounted = false, style, ...props }, ref) => {
    const { triggerId, group } = useItem("AccordionContent");
    const body = (
        <div className="overflow-hidden">
            <div className={accordionAnswer}>{children}</div>
        </div>
    );
    return (
        <CollapsibleBody
            ref={ref}
            role="region"
            aria-labelledby={triggerId}
            data-orientation={group.orientation}
            style={{
                "--radix-accordion-content-height": "var(--radix-collapsible-content-height)",
                "--radix-accordion-content-width": "var(--radix-collapsible-content-width)",
                ...style,
            } as React.CSSProperties}
            className={cn(
                "grid",
                accordionAnswerInk,
                "yunui-rows-motion",
                "data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]",
                // Kept in the page there is no unmount to clip it: hold the closed track shut and unseen.
                keepMounted && "data-[state=closed]:opacity-0",
                className
            )}
            {...(keepMounted ? { forceMount: true as const, asChild: true } : null)}
            {...props}
        >
            {keepMounted ? <InertWhenClosed>{body}</InertWhenClosed> : body}
        </CollapsibleBody>
    );
});
AccordionContent.displayName = "AccordionContent";
