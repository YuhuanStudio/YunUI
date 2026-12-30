"use client";

import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { StateMessage, type StateMessageProps } from "./state-message";

interface EmptyStateProps extends Pick<StateMessageProps, "details" | "detailsLabels"> {
    /** Icon shown in a tile above the title. */
    icon?: ReactNode;
    /** Heading text. In the `inline` size this is the message itself. */
    title: ReactNode;
    /** Supporting text below the title. */
    description?: ReactNode;
    /** Action slot (e.g. a primary button) below the text. */
    action?: ReactNode;
    /**
     * `default` stands in for a section of a page; `compact` fits a small card, left aligned; `inline` is one
     * quiet message for a pane; `line` is one line of small words at the start edge, with no icon unless given.
     * @defaultValue "default"
     */
    size?: "default" | "compact" | "inline" | "line";
    className?: string;
}

/** `StateMessage` for "nothing here". */
export function EmptyState({ icon, title, description, action, size = "default", className, details, detailsLabels }: EmptyStateProps) {
    const compact = size === "compact";
    return (
        <StateMessage
            as={size === "inline" || size === "line" ? "p" : "h3"}
            size={size === "default" ? "section" : size === "line" ? "line" : "panel"}
            icon={icon}
            title={title}
            description={description}
            action={action}
            details={details}
            detailsLabels={detailsLabels}
            className={cn(compact && "mx-0 max-w-none items-start justify-start gap-2 p-0 text-left", size === "inline" && "[--state-width:28rem]", size === "line" && "min-h-7 justify-start px-0 py-1 text-start [--state-width:100%]", className)}
        />
    );
}
