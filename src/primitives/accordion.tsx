"use client";

import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { cn } from "../lib/cn";
import { Chevron } from "./parts";

/**
 * Radix Accordion root — a vertically stacked set of collapsible sections.
 *
 * Set `type="single"` for one-at-a-time panels (optionally `collapsible` so the
 * open one can be closed) or `type="multiple"` to allow several open at once.
 * Full keyboard a11y (arrow keys, Home/End, Enter/Space) comes from Radix.
 */
export const Accordion = React.forwardRef<
    React.ComponentRef<typeof AccordionPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>
>(({ className, ...props }, ref) => (
    // One surface with hairlines, as `FAQ` and every other list of rows. The rows were separate cards once, so hosts
    // still pass `space-y-*`, which would now push the first line of each row down.
    <AccordionPrimitive.Root ref={ref} className={cn("divide-y divide-hairline overflow-hidden rounded-2xl border border-border bg-card *:mt-0!", className)} {...props} />
));
Accordion.displayName = AccordionPrimitive.Root.displayName;

/** A single collapsible section. Give each a unique `value`. */
export const AccordionItem = React.forwardRef<
    React.ComponentRef<typeof AccordionPrimitive.Item>,
    React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
    <AccordionPrimitive.Item
        ref={ref}
        className={className}
        {...props}
    />
));
AccordionItem.displayName = AccordionPrimitive.Item.displayName;

/** Clickable header that toggles its section; shows a chevron that rotates when open. */
export const AccordionTrigger = React.forwardRef<
    React.ComponentRef<typeof AccordionPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
    <AccordionPrimitive.Header className="flex">
        <AccordionPrimitive.Trigger
            ref={ref}
            className={cn(
                "flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-medium [&>*]:min-w-0",
                "[&>svg]:transition-[color,transform] hover:[&>svg]:text-foreground",
                "focus-ring-inset",
                "disabled:cursor-not-allowed disabled:opacity-50",
                "[&[data-state=open]>svg]:rotate-180",
                className
            )}
            {...props}
        >
            {children}
            <Chevron />
        </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

/**
 * Collapsible panel body. Animates its height open/closed with a keyframe on the
 * `grid-template-rows` `0fr` → `1fr` track (`.yunui-rows-motion`). It has to be a keyframe, not a
 * transition: Radix unmounts the closed content as soon as no animation is running.
 */
export const AccordionContent = React.forwardRef<
    React.ComponentRef<typeof AccordionPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
    <AccordionPrimitive.Content
        ref={ref}
        className={cn(
            "grid text-sm text-muted-foreground",
            "yunui-rows-motion",
            "data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]",
            className
        )}
        {...props}
    >
        <div className="overflow-hidden">
            <div className="px-4 pb-4 leading-relaxed">{children}</div>
        </div>
    </AccordionPrimitive.Content>
));
AccordionContent.displayName = AccordionPrimitive.Content.displayName;
