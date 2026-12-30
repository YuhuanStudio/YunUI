"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "../lib/cn";
import { Button } from "./button";
import { ErrorDetails, type ErrorDetailsLabels } from "./error-details";
import { Spinner, SpinnerGlyph } from "./spinner";

export interface StateMessageProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    /** Why there is no content: nothing here, on its way, or it failed. @defaultValue "empty" */
    status?: "empty" | "loading" | "error";
    /** What happened, in a few words. */
    title?: ReactNode;
    description?: ReactNode;
    /** Glyph for the tile. `loading` shows the spinner and `error` a warning mark without one. */
    icon?: ReactNode;
    /** A button under the text. */
    action?: ReactNode;
    /** Adds a retry button. */
    onRetry?: () => void;
    /** @defaultValue "Retry" */
    retryLabel?: ReactNode;
    /** Whether the retry is running: its button is disabled. */
    retrying?: boolean;
    /**
     * The room it stands in: one `line` in a table or a field, a `panel` or card, a `section` of a page,
     * or the whole `screen`. @defaultValue "section"
     */
    size?: "line" | "panel" | "section" | "screen";
    /** The raw error, under the message behind "Details". A string is set in mono, selectable, with a copy button. */
    details?: string | ReactNode;
    /** Words of the details and their copy button. */
    detailsLabels?: ErrorDetailsLabels;
    /** Element for the title. @defaultValue "div" */
    as?: "div" | "p" | "h1" | "h2" | "h3";
}

const ROOM = {
    line: "min-h-9 flex-row gap-2 px-3 py-2",
    panel: "flex-col px-4 py-5",
    section: "flex-col px-4 py-12",
    screen: "min-h-dvh w-full flex-col px-4",
} as const;

/**
 * What stands where content would be: empty, loading or failed, from one table line to the whole screen. Every
 * such place in the library is this component, so the three states share one mark, one text size and one spacing.
 */
export function StateMessage({
    status = "empty",
    title,
    description,
    icon,
    action,
    onRetry,
    retryLabel = "Retry",
    retrying,
    size = "section",
    details,
    detailsLabels,
    as: Title = "div",
    className,
    children,
    ...props
}: StateMessageProps) {
    const line = size === "line";
    const said = title != null || description != null;
    const mark = status === "loading"
        // with words beside it the mark is silent: the message itself is the status that is read
        ? (said ? <SpinnerGlyph className={cn("shrink-0 text-muted-foreground", line ? "size-4" : "size-6")} /> : <Spinner size={line ? "sm" : "md"} />)
        : line
            ? (icon ?? (status === "error" ? <AlertCircle size={14} aria-hidden /> : null))
            : (icon != null || status === "error") && (
                <span aria-hidden="true" className={cn("flex shrink-0 text-muted-foreground [&_svg]:size-4", size !== "panel" && "[&_svg]:size-5", status === "error" && "text-error")}>
                    {icon ?? <AlertCircle />}
                </span>
            );
    return (
        <div
            data-yunui="state-message"
            data-status={status}
            data-size={size}
            role={status === "error" ? "alert" : status === "loading" && said ? "status" : undefined}
            aria-busy={status === "loading" || undefined}
            className={cn("mx-auto flex w-full items-center justify-center text-center", ROOM[size], line && !!details && "flex-wrap", !line && "max-w-(--state-width,24rem) gap-2", size === "screen" && "max-w-none", className)}
            {...props}
        >
            {mark}
            {(title != null || description != null) && (
                <div className={cn("min-w-0 max-w-(--state-width,24rem)", line && "flex flex-wrap items-baseline gap-x-2")}>
                    {title != null && (
                        <Title className={cn("m-0 break-words", !line && "text-balance", line || status === "loading" ? "text-ui text-muted-foreground" : size === "panel" ? "text-ui font-medium text-foreground" : "text-sm font-medium text-foreground", line && status === "error" && "text-error")}>{title}</Title>
                    )}
                    {description != null && <p className={cn("m-0 text-muted-foreground", size === "panel" || line ? "text-xs" : "text-ui", !line && "text-balance", !line && title != null && "mt-0.5")}>{description}</p>}
                </div>
            )}
            {/* in one line they take a line of their own under it */}
            <ErrorDetails details={details} labels={detailsLabels} className={line ? "basis-full text-center" : "max-w-(--state-width,24rem) text-center"} />
            {children}
            {(action != null || onRetry) && (
                <div className={cn("flex items-center gap-2", !line && "mt-1")}>
                    {onRetry && <Button type="button" variant="outline" size="sm" onClick={onRetry} disabled={retrying}>{retryLabel}</Button>}
                    {action}
                </div>
            )}
        </div>
    );
}
