"use client";

import * as React from "react";
import { cn } from "../lib/cn";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Add a hover lift (border + shadow transition). */
    hover?: boolean;
}

/** Surface container rendering the canonical `.card` style. */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(
    ({ className, hover, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    // Renders the canonical `.card` class so <Card> matches the
                    // ~226 raw `className="card"` usages across the app (single look).
                    "card",
                    // `card-interactive` is the house hover (1px lift + one step
                    // up the shadow ramp). It used to invent its own recipe here
                    // — `hover:border-ring hover:shadow-lg` — which contradicted
                    // the `.card:hover` every raw `className="card"` gets.
                    hover && "card-interactive",
                    className
                )}
                {...props}
            />
        );
    }
);
Card.displayName = "Card";

/** Header region of a Card — title + description live here. */
export const CardHeader = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
));
CardHeader.displayName = "CardHeader";

/** Card title (renders an <h3>). */
export const CardTitle = React.forwardRef<
    HTMLHeadingElement,
    React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn("yunui-card-title text-lg font-semibold leading-none tracking-tight", className)} {...props} />
));
CardTitle.displayName = "CardTitle";

/** Muted supporting text under the title. */
export const CardDescription = React.forwardRef<
    HTMLParagraphElement,
    React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
    <p ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
));
CardDescription.displayName = "CardDescription";

/** Main content region of a Card. */
export const CardContent = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

/** Footer region of a Card (actions, meta). */
export const CardFooter = React.forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center p-6 pt-0", className)} {...props} />
));
CardFooter.displayName = "CardFooter";
